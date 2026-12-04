#!/usr/bin/env python3
import os
import sys
import argparse
import time
from typing import List

# Ensure current folder is in python path
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from db import (
    init_db,
    calculate_file_md5,
    is_file_indexed,
    record_indexing_status,
    store_document_chunks,
    get_status_summary
)
from parser import parse_pdf_to_chunks, extract_pages_text
from embeddings import get_embeddings_batch

DEFAULT_PDF_DIR = os.path.join(os.path.dirname(CURRENT_DIR), "polregio_kb_pdf")

def print_status_table():
    """Prints a formatted table of all indexed files."""
    init_db()
    summary = get_status_summary()
    if not summary:
        print("\nNo documents have been indexed yet in polregio_kb database.")
        return

    print("\n======================= POLREGIO KB INDEX STATUS =======================")
    print(f"{'Filename':<55} | {'Status':<8} | {'Pages':<5} | {'Chunks':<6} | {'DB Chunks':<9}")
    print("-" * 94)
    total_chunks = 0
    for s in summary:
        fname = s['filename']
        if len(fname) > 52:
            fname = fname[:49] + "..."
        active = s['active_db_chunks'] or 0
        total_chunks += active
        print(f"{fname:<55} | {s['status']:<8} | {s['page_count']:<5} | {s['chunk_count']:<6} | {active:<9}")
    print("-" * 94)
    print(f"Total active indexed chunks in DB: {total_chunks}")
    print("========================================================================\n")

def index_file(file_path: str, force: bool = False, dry_run: bool = False) -> bool:
    """
    Indexes a single PDF file into polregio_kb.
    Returns True if successfully processed or skipped, False on failure.
    """
    filename = os.path.basename(file_path)
    if not os.path.exists(file_path):
        print(f"[Error] File not found: {file_path}")
        return False

    file_size = os.path.getsize(file_path)
    file_md5 = calculate_file_md5(file_path)

    # Check if already indexed
    if not force and not dry_run and is_file_indexed(filename, file_md5):
        print(f"[SKIPPED] '{filename}' is already indexed (MD5 matches). Use --force to re-index.")
        return True

    print(f"\n[Processing] '{filename}' ({file_size / (1024*1024):.2f} MB)...")
    start_time = time.time()

    try:
        pages_data = extract_pages_text(file_path)
        page_count = len(pages_data)
        
        # Check if PDF contains readable text
        total_extracted_chars = sum(len(p[1]) for p in pages_data)
        if total_extracted_chars < 50:
            print(f"[Warning] '{filename}' appears to contain no extractable text (scanned image or poster). Skipping.")
            if not dry_run:
                record_indexing_status(
                    filename=filename,
                    file_path=file_path,
                    file_md5=file_md5,
                    file_size=file_size,
                    page_count=page_count,
                    chunk_count=0,
                    status="SKIPPED_NO_TEXT",
                    error_message="Document contains no extractable text (image/poster)"
                )
            return True

        chunks = parse_pdf_to_chunks(file_path)
        chunk_count = len(chunks)
        print(f"  -> Extracted {page_count} pages, generated {chunk_count} structured legal chunks.")

        if dry_run:
            print(f"  [Dry-Run] Sample Chunk 1:")
            if chunks:
                print("  " + "\n  ".join(chunks[0].split("\n")[:8]))
            print(f"  [Dry-Run] Completed without writing to database or generating embeddings.")
            return True

        # Generate embeddings
        print(f"  -> Generating 3072-dim embeddings via Gemini API...")
        embeddings = get_embeddings_batch(chunks)

        # Store in PostgreSQL polregio_kb
        print(f"  -> Storing chunks and vectors in database 'polregio_kb'...")
        store_document_chunks(filename, chunks, embeddings)

        # Record tracking status
        record_indexing_status(
            filename=filename,
            file_path=file_path,
            file_md5=file_md5,
            file_size=file_size,
            page_count=page_count,
            chunk_count=chunk_count,
            status="INDEXED",
            error_message=None
        )

        elapsed = time.time() - start_time
        print(f"[SUCCESS] '{filename}' indexed in {elapsed:.1f}s ({chunk_count} chunks stored).")
        return True

    except Exception as e:
        print(f"[FAILED] Error indexing '{filename}': {e}")
        if not dry_run:
            record_indexing_status(
                filename=filename,
                file_path=file_path,
                file_md5=file_md5,
                file_size=file_size,
                page_count=0,
                chunk_count=0,
                status="FAILED",
                error_message=str(e)
            )
        return False

def main():
    parser = argparse.ArgumentParser(
        description="POLREGIO Legal KB CLI Indexer: parse, embed (3072-dim) and store into polregio_kb pgvector database."
    )
    parser.add_argument(
        "target",
        nargs="?",
        default=None,
        help="PDF filename to index (e.g. 'Regulamin-mPOLREGIO-obowiązujący-od-01-02-2026-r-.pdf') or 'all' to index all PDFs."
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Force re-indexing even if file is already recorded with identical MD5 hash."
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Parse and structure chunks without calling Gemini API or writing to DB."
    )
    parser.add_argument(
        "--status",
        action="store_true",
        help="Display the indexing status table of all documents in the database."
    )
    parser.add_argument(
        "--pdf-dir",
        default=DEFAULT_PDF_DIR,
        help=f"Directory containing PDF files (default: {DEFAULT_PDF_DIR})"
    )

    args = parser.parse_args()

    if args.status:
        print_status_table()
        return

    if not args.target:
        parser.print_help()
        sys.exit(1)

    init_db()

    pdf_dir = os.path.abspath(args.pdf_dir)
    if not os.path.isdir(pdf_dir):
        print(f"[Error] PDF directory not found: {pdf_dir}")
        sys.exit(1)

    if args.target.lower() == "all":
        pdf_files = sorted([f for f in os.listdir(pdf_dir) if f.lower().endswith(".pdf")])
        print(f"Found {len(pdf_files)} PDF files in {pdf_dir}")
        success_count = 0
        for f in pdf_files:
            full_path = os.path.join(pdf_dir, f)
            ok = index_file(full_path, force=args.force, dry_run=args.dry_run)
            if ok:
                success_count += 1
        print(f"\nDone: {success_count}/{len(pdf_files)} files processed successfully.")
        print_status_table()
    else:
        # Single file target
        # Check if direct path or relative to pdf_dir
        if os.path.exists(args.target):
            full_path = os.path.abspath(args.target)
        else:
            full_path = os.path.join(pdf_dir, args.target)

        if not os.path.exists(full_path):
            print(f"[Error] Specified file does not exist: {full_path}")
            sys.exit(1)

        ok = index_file(full_path, force=args.force, dry_run=args.dry_run)
        if not ok:
            sys.exit(1)
        print_status_table()

if __name__ == "__main__":
    main()
