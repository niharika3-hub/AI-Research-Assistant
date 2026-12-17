import sys
import os
from pathlib import Path

# Add project root directory to sys.path
root_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root_dir))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict, Any

from backend.app.fuzzy_corrector import correct_fuzzy_query
from backend.app.web_retriever import generate_sub_queries, fetch_live_web_sources
from backend.app.rag_engine import run_rag_pipeline, answer_rag_question

app = FastAPI(
    title="AI Research Assistant Agent API",
    description="Python FastAPI + RAG (Retrieval-Augmented Generation) Research Engine",
    version="1.0.0"
)

# Enable CORS for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class FuzzyCheckRequest(BaseModel):
    query: str

class ResearchRequest(BaseModel):
    topic: str
    depth: Optional[str] = "Standard" # Quick, Standard, Deep Dive
    tone: Optional[str] = "Academic" # Academic, Executive, Comprehensive
    source_limit: Optional[int] = 5
    api_key: Optional[str] = None

class QARequest(BaseModel):
    question: str
    sources: List[Dict[str, Any]]
    report_context: Optional[str] = ""

@app.get("/api/health")
def health_check():
    return {
        "status": "online",
        "engine": "Python FastAPI + RAG (Retrieval-Augmented Generation)",
        "version": "1.0.0"
    }

@app.post("/api/fuzzy-check")
def api_fuzzy_check(req: FuzzyCheckRequest):
    result = correct_fuzzy_query(req.query)
    return result

@app.post("/api/research")
def api_research(req: ResearchRequest):
    if not req.topic or not req.topic.strip():
        raise HTTPException(status_code=400, detail="Topic is required.")

    # Step 1: Fuzzy Spell Correction
    fuzzy_info = correct_fuzzy_query(req.topic)
    target_topic = fuzzy_info["corrected_query"] if fuzzy_info["is_corrected"] else req.topic.strip()

    # Step 2: Autonomous Sub-Query Generation
    sub_queries = generate_sub_queries(target_topic)

    # Step 3: Multi-Source Web Retrieval & Scraping
    sources = fetch_live_web_sources(target_topic, sub_queries, source_limit=req.source_limit or 5)

    # Step 4: Execute RAG Vector Pipeline & Report Synthesis
    rag_results = run_rag_pipeline(
        topic=target_topic,
        sources=sources,
        tone=req.tone or "Academic",
        depth=req.depth or "Standard"
    )

    return {
        "status": "success",
        "fuzzy_info": fuzzy_info,
        "target_topic": target_topic,
        "sub_queries": sub_queries,
        "sources": sources,
        "report_markdown": rag_results["report_markdown"],
        "knowledge_graph": rag_results["knowledge_graph"],
        "source_matrix": rag_results["source_matrix"],
        "vector_chunk_count": rag_results["vector_chunk_count"],
        "sample_vector_chunks": rag_results["vector_chunks"]
    }

@app.post("/api/qa")
def api_qa(req: QARequest):
    if not req.question or not req.question.strip():
        raise HTTPException(status_code=400, detail="Question is required.")
    
    qa_result = answer_rag_question(
        question=req.question,
        sources=req.sources,
        report_context=req.report_context or ""
    )
    return qa_result

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)
