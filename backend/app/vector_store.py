"""
vector_store.py
===============
All interactions with ChromaDB (the vector database storing policy documents).
"""

import chromadb
from chromadb.utils import embedding_functions
from app.config import CHROMA_DB_FOLDER, COLLECTION_NAME, EMBEDDING_MODEL, TOP_K


def get_collection():
    client = chromadb.PersistentClient(path=str(CHROMA_DB_FOLDER))
    embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(
        model_name=EMBEDDING_MODEL
    )
    return client.get_collection(COLLECTION_NAME, embedding_function=embedding_fn)


def get_relevant_context(question: str, top_k: int = TOP_K):
    collection = get_collection()
    results = collection.query(query_texts=[question], n_results=top_k)
    docs = results["documents"][0]
    sources = [meta["source"] for meta in results["metadatas"][0]]
    return docs, sources