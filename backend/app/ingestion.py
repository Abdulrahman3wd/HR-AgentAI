"""
ingestion.py
============
Reads company documents (txt / docx / pdf), splits them into chunks,
and stores them in the vector database. Used both by the admin upload
endpoint and can be run standalone for bulk indexing.
"""

import chromadb
from chromadb.utils import embedding_functions
from pathlib import Path

from app.config import (
    DOCS_FOLDER,
    CHROMA_DB_FOLDER,
    COLLECTION_NAME,
    EMBEDDING_MODEL,
    CHUNK_SIZE,
    CHUNK_OVERLAP,
)


def read_txt(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="ignore")


def read_docx(path: Path) -> str:
    from docx import Document
    doc = Document(str(path))
    return "\n".join(p.text for p in doc.paragraphs if p.text.strip())


def read_pdf(path: Path) -> str:
    from pypdf import PdfReader
    reader = PdfReader(str(path))
    return "\n".join(page.extract_text() or "" for page in reader.pages)


def load_document(path: Path) -> str:
    ext = path.suffix.lower()
    if ext == ".txt":
        return read_txt(path)
    elif ext == ".docx":
        return read_docx(path)
    elif ext == ".pdf":
        return read_pdf(path)
    else:
        print(f"[SKIPPED] Unsupported file type: {path.name}")
        return ""


def chunk_text(text: str, chunk_size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP):
    chunks = []
    start = 0
    while start < len(text):
        end = start + chunk_size
        chunk = text[start:end].strip()
        if chunk:
            chunks.append(chunk)
        start += chunk_size - overlap
    return chunks


def rebuild_index() -> dict:
    """
    Rebuilds the entire vector index from all files currently in DOCS_FOLDER.
    Returns a summary dict with total chunks and processed file names.
    """
    docs_path = Path(DOCS_FOLDER)
    docs_path.mkdir(parents=True, exist_ok=True)

    client = chromadb.PersistentClient(path=str(CHROMA_DB_FOLDER))
    embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(
        model_name=EMBEDDING_MODEL
    )

    try:
        client.delete_collection(COLLECTION_NAME)
    except Exception:
        pass

    collection = client.create_collection(
        name=COLLECTION_NAME,
        embedding_function=embedding_fn,
    )

    total_chunks = 0
    processed_files = []

    for file_path in docs_path.iterdir():
        if not file_path.is_file():
            continue

        text = load_document(file_path)
        if not text.strip():
            continue

        chunks = chunk_text(text)
        ids = [f"{file_path.stem}_{i}" for i in range(len(chunks))]
        metadatas = [{"source": file_path.name, "chunk_index": i} for i in range(len(chunks))]

        collection.add(documents=chunks, ids=ids, metadatas=metadatas)
        total_chunks += len(chunks)
        processed_files.append(file_path.name)

    return {"total_chunks": total_chunks, "processed_files": processed_files}


if __name__ == "__main__":
    # Allows running: python -m app.ingestion  (for manual bulk re-indexing)
    result = rebuild_index()
    print(f"[DONE] Total {result['total_chunks']} chunk(s) from {len(result['processed_files'])} file(s).")