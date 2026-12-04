import os
import hashlib
from typing import List, Dict, Any, Optional
import psycopg2
from psycopg2.extras import execute_values
from dotenv import load_dotenv

# Load .env from workspace root
load_dotenv()

# Database connection URL
# Prioritize POLREGIO_DATABASE_URL or default to localhost:5555/polregio_kb
DEFAULT_DB_URL = os.getenv("POLREGIO_DATABASE_URL", "postgresql://aiwn:aiwn3454lax@127.0.0.1:5555/polregio_kb")

def get_connection():
    """Returns a new psycopg2 connection to polregio_kb database."""
    try:
        return psycopg2.connect(DEFAULT_DB_URL)
    except Exception as e:
        # Fallback to postgres superuser on localhost if aiwn password changed
        fallback_url = "postgresql://postgres@127.0.0.1:5555/polregio_kb"
        return psycopg2.connect(fallback_url)

def init_db():
    """Initializes schema and tables if they do not exist."""
    with get_connection() as conn:
        with conn.cursor() as cur:
            # Enable vector extension
            cur.execute("CREATE EXTENSION IF NOT EXISTS vector;")
            
            # Ensure documents table exists
            cur.execute("""
                CREATE TABLE IF NOT EXISTS public.documents (
                    id SERIAL PRIMARY KEY,
                    url TEXT NOT NULL,
                    chunk_index INTEGER NOT NULL,
                    content TEXT NOT NULL,
                    embedding vector(3072),
                    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    enabled BOOLEAN NOT NULL DEFAULT true,
                    CONSTRAINT documents_url_chunk_index_key UNIQUE (url, chunk_index)
                );
            """)
            
            # Ensure indexes on documents table
            cur.execute("CREATE INDEX IF NOT EXISTS documents_url_idx ON public.documents(url);")
            
            # Tracking table for indexed files
            cur.execute("""
                CREATE TABLE IF NOT EXISTS public.indexed_files (
                    id SERIAL PRIMARY KEY,
                    filename VARCHAR(512) UNIQUE NOT NULL,
                    file_path TEXT NOT NULL,
                    file_md5 VARCHAR(64) NOT NULL,
                    file_size_bytes BIGINT NOT NULL,
                    page_count INTEGER NOT NULL,
                    chunk_count INTEGER NOT NULL DEFAULT 0,
                    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
                    error_message TEXT,
                    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
                );
            """)
            
            # Grant access to aiwn user if present
            try:
                cur.execute("GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO aiwn;")
                cur.execute("GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO aiwn;")
            except Exception:
                pass
                
        conn.commit()

def calculate_file_md5(file_path: str) -> str:
    """Calculates MD5 hash of a given file."""
    hasher = hashlib.md5()
    with open(file_path, "rb") as f:
        while chunk := f.read(65536):
            hasher.update(chunk)
    return hasher.hexdigest()

def is_file_indexed(filename: str, file_md5: str) -> bool:
    """Checks if a file is already indexed with the identical MD5 hash."""
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT chunk_count, status FROM public.indexed_files WHERE filename = %s AND file_md5 = %s;",
                (filename, file_md5)
            )
            row = cur.fetchone()
            if row and row[1] == "INDEXED" and row[0] > 0:
                # Also verify chunks exist in documents table
                cur.execute("SELECT COUNT(*) FROM public.documents WHERE url = %s;", (filename,))
                cnt = cur.fetchone()[0]
                return cnt > 0
            return False

def record_indexing_status(filename: str, file_path: str, file_md5: str, file_size: int, page_count: int, chunk_count: int, status: str, error_message: Optional[str] = None):
    """Upserts a record into the indexed_files table."""
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                INSERT INTO public.indexed_files (
                    filename, file_path, file_md5, file_size_bytes, page_count, chunk_count, status, error_message, updated_at
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, CURRENT_TIMESTAMP)
                ON CONFLICT (filename) DO UPDATE SET
                    file_md5 = EXCLUDED.file_md5,
                    file_size_bytes = EXCLUDED.file_size_bytes,
                    page_count = EXCLUDED.page_count,
                    chunk_count = EXCLUDED.chunk_count,
                    status = EXCLUDED.status,
                    error_message = EXCLUDED.error_message,
                    updated_at = CURRENT_TIMESTAMP;
            """, (filename, file_path, file_md5, file_size, page_count, chunk_count, status, error_message))
        conn.commit()

def store_document_chunks(filename: str, chunks: List[str], embeddings: List[List[float]]):
    """
    Atomically saves chunks and vector embeddings for a given document.
    Removes existing chunks for this url before inserting new ones.
    """
    if len(chunks) != len(embeddings):
        raise ValueError(f"Number of chunks ({len(chunks)}) does not match embeddings ({len(embeddings)})")

    with get_connection() as conn:
        with conn.cursor() as cur:
            # Delete any existing chunks for this document
            cur.execute("DELETE FROM public.documents WHERE url = %s;", (filename,))
            
            # Prepare rows for batch insert
            rows = []
            for idx, (content, vec) in enumerate(zip(chunks, embeddings)):
                # Convert float list to vector string format: '[0.1,0.2,...]'
                vec_str = "[" + ",".join(str(float(x)) for x in vec) + "]"
                rows.append((filename, idx, content, vec_str))
            
            # Batch insert using execute_values
            query = """
                INSERT INTO public.documents (url, chunk_index, content, embedding)
                VALUES %s;
            """
            execute_values(
                cur,
                query,
                rows,
                template="(%s, %s, %s, %s::vector)"
            )
            
        conn.commit()

def get_status_summary() -> List[Dict[str, Any]]:
    """Returns status summary of all indexed files and document counts."""
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT 
                    f.filename,
                    f.status,
                    f.page_count,
                    f.chunk_count,
                    COUNT(d.id) AS active_db_chunks,
                    f.updated_at
                FROM public.indexed_files f
                LEFT JOIN public.documents d ON f.filename = d.url
                GROUP BY f.id, f.filename, f.status, f.page_count, f.chunk_count, f.updated_at
                ORDER BY f.filename ASC;
            """)
            rows = cur.fetchall()
            return [
                {
                    "filename": r[0],
                    "status": r[1],
                    "page_count": r[2],
                    "chunk_count": r[3],
                    "active_db_chunks": r[4],
                    "updated_at": r[5].isoformat() if r[5] else None
                }
                for r in rows
            ]
