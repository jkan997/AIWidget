#!/usr/bin/env python3
import os
import sys
import argparse
from typing import List, Dict, Any

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
if CURRENT_DIR not in sys.path:
    sys.path.insert(0, CURRENT_DIR)

from db import get_connection
from embeddings import get_embedding

def search_kb(query: str, top_k: int = 5, region_filter: str = None) -> List[Dict[str, Any]]:
    """
    Performs cosine similarity KNN search in polregio_kb using query embedding.
    """
    print(f"[Search] Query: \"{query}\"")
    vec = get_embedding(query)
    vec_str = "[" + ",".join(str(float(x)) for x in vec) + "]"

    query_sql = """
        SELECT 
            id,
            url,
            chunk_index,
            content,
            1 - (embedding <=> %s::vector) AS similarity
        FROM public.documents
        WHERE enabled = true
    """
    params = [vec_str]

    if region_filter:
        query_sql += " AND content ILIKE %s"
        params.append(f"%{region_filter}%")

    query_sql += " ORDER BY embedding <=> %s::vector ASC LIMIT %s;"
    params.extend([vec_str, top_k])

    results = []
    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(query_sql, params)
            rows = cur.fetchall()
            for r in rows:
                results.append({
                    "id": r[0],
                    "url": r[1],
                    "chunk_index": r[2],
                    "content": r[3],
                    "similarity": float(r[4])
                })
    return results

def main():
    parser = argparse.ArgumentParser(description="Test RAG search on polregio_kb vector database.")
    parser.add_argument("query", help="Question or search query (e.g. 'jak przewieźć rower w pociągu?')")
    parser.add_argument("--top-k", type=int, default=4, help="Number of results (default: 4)")
    parser.add_argument("--region", default=None, help="Optional text filter (e.g. 'Wielkopolska')")
    args = parser.parse_args()

    results = search_kb(args.query, top_k=args.top_k, region_filter=args.region)
    if not results:
        print("\nNo matching chunks found in database.")
        return

    print(f"\nFound {len(results)} relevant sections:\n" + "=" * 80)
    for i, res in enumerate(results):
        print(f"\n--- Result #{i+1} [Similarity: {res['similarity']:.4f}] Document: {res['url']} (Chunk {res['chunk_index']}) ---")
        lines = res["content"].strip().split("\n")
        print("\n".join(lines[:12]))
        if len(lines) > 12:
            print("  ... [truncated] ...")
    print("\n" + "=" * 80)

if __name__ == "__main__":
    main()
