import os
import time
from typing import List
from google import genai
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
if not API_KEY:
    raise RuntimeError("GEMINI_API_KEY is not defined in environment or .env file")

client = genai.Client(api_key=API_KEY)
EMBEDDING_MODEL = "gemini-embedding-001"
EXPECTED_DIM = 3072

def get_embedding(text: str, max_retries: int = 5) -> List[float]:
    """
    Generates a 3072-dimensional vector embedding for a single text chunk
    using the modern google.genai SDK.
    Includes exponential backoff for rate limits.
    """
    clean_text = text.strip()
    if not clean_text:
        return [0.0] * EXPECTED_DIM

    for attempt in range(max_retries):
        try:
            res = client.models.embed_content(
                model=EMBEDDING_MODEL,
                contents=clean_text
            )
            vec = res.embeddings[0].values
            if len(vec) != EXPECTED_DIM:
                print(f"[Warning] Embedding returned dimension {len(vec)} instead of {EXPECTED_DIM}")
            return list(vec)
        except Exception as e:
            err_msg = str(e)
            if "429" in err_msg or "ResourceExhausted" in err_msg:
                wait_time = (2 ** attempt) + 1.0
                print(f"[RateLimit] 429 hit. Backing off for {wait_time:.1f}s (attempt {attempt+1}/{max_retries})...")
                time.sleep(wait_time)
            elif attempt < max_retries - 1:
                wait_time = 1.5 * (attempt + 1)
                print(f"[Retry] Error: {e}. Retrying in {wait_time:.1f}s...")
                time.sleep(wait_time)
            else:
                raise e

def get_embeddings_batch(
    texts: List[str],
    batch_size: int = 20,
    delay_between_batches: float = 0.1,
    max_retries: int = 5
) -> List[List[float]]:
    """
    Generates embeddings for a list of texts in batches using client.models.embed_content.
    Native batching in google.genai significantly speeds up indexing.
    """
    embeddings: List[List[float]] = []
    total = len(texts)

    for i in range(0, total, batch_size):
        batch = [t.strip() or " " for t in texts[i:i + batch_size]]
        for attempt in range(max_retries):
            try:
                res = client.models.embed_content(
                    model=EMBEDDING_MODEL,
                    contents=batch
                )
                for emb in res.embeddings:
                    embeddings.append(list(emb.values))
                print(f"  -> Generated embeddings: {min(i + batch_size, total)}/{total} chunks")
                break
            except Exception as e:
                err_msg = str(e)
                if "429" in err_msg or "ResourceExhausted" in err_msg:
                    wait_time = (2 ** attempt) + 2.0
                    print(f"[RateLimit] 429 hit. Backing off for {wait_time:.1f}s (attempt {attempt+1}/{max_retries})...")
                    time.sleep(wait_time)
                elif attempt < max_retries - 1:
                    wait_time = 2.0 * (attempt + 1)
                    print(f"[Retry] Error during batch: {e}. Retrying in {wait_time:.1f}s...")
                    time.sleep(wait_time)
                else:
                    raise e

        if delay_between_batches > 0:
            time.sleep(delay_between_batches)

    return embeddings
