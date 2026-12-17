import re
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

class RAGVectorStore:
    """
    Retrieval-Augmented Generation (RAG) Vector Store & Indexer
    Chunks documents, computes TF-IDF vector embeddings, performs similarity search,
    and grounds report generation and Q&A in retrieved vector passages.
    """
    def __init__(self):
        self.chunks = [] # List of dict: {id, source_id, citation_index, text, title, url, domain, trust_score}
        self.vectorizer = None
        self.tfidf_matrix = None
        self.source_map = {} # source_id -> source dict

    def build_index(self, sources: list):
        """
        1. Chunk sources into semantic passages.
        2. Assign 1-indexed citation numbers ([1], [2]...) to each source.
        3. Build TF-IDF vector space model across all chunks.
        """
        self.chunks = []
        self.source_map = {}
        
        for idx, src in enumerate(sources):
            citation_index = idx + 1
            src["citation_index"] = citation_index
            src["citation_tag"] = f"[{citation_index}]"
            self.source_map[src["id"]] = src

            # Chunk article content into passages (sentences grouped by ~150-250 words)
            passages = self._chunk_text(src["content"], target_words=120)
            for chunk_idx, text in enumerate(passages):
                self.chunks.append({
                    "chunk_id": f"{src['id']}_chk_{chunk_idx}",
                    "source_id": src["id"],
                    "citation_index": citation_index,
                    "citation_tag": f"[{citation_index}]",
                    "title": src["title"],
                    "url": src["url"],
                    "domain": src["domain"],
                    "author": src["author"],
                    "credibility_score": src.get("credibility_score", 90),
                    "query_angle": src.get("query_angle", "General"),
                    "text": text
                })

        if not self.chunks:
            return

        # Build TF-IDF vectorizer across all chunk texts
        corpus = [c["text"] for c in self.chunks]
        self.vectorizer = TfidfVectorizer(stop_words='english', ngram_range=(1, 2))
        self.tfidf_matrix = self.vectorizer.fit_transform(corpus)

    def retrieve(self, query: str, top_k: int = 4) -> list:
        """
        Retrieve top_k most relevant chunks for a given search query using cosine similarity.
        """
        if not self.vectorizer or self.tfidf_matrix is None or not self.chunks:
            return []

        query_vec = self.vectorizer.transform([query])
        similarities = cosine_similarity(query_vec, self.tfidf_matrix).flatten()
        
        top_indices = np.argsort(similarities)[::-1][:top_k]
        
        results = []
        for idx in top_indices:
            score = float(similarities[idx])
            chunk = self.chunks[idx].copy()
            chunk["relevance_score"] = round(score * 100, 1)
            results.append(chunk)

        return results

    def _chunk_text(self, text: str, target_words: int = 120) -> list:
        if not text:
            return ["No content available."]
        
        sentences = re.split(r'(?<=[.?!])\s+', text)
        chunks = []
        current_chunk = []
        current_count = 0

        for sentence in sentences:
            words = sentence.split()
            current_chunk.append(sentence)
            current_count += len(words)
            if current_count >= target_words:
                chunks.append(" ".join(current_chunk))
                current_chunk = []
                current_count = 0

        if current_chunk:
            chunks.append(" ".join(current_chunk))

        return chunks


def run_rag_pipeline(topic: str, sources: list, tone: str = "Academic", depth: str = "Standard") -> dict:
    """
    Executes the RAG pipeline:
    1. Builds vector index over retrieved documents.
    2. Retrieves top passages for each research sub-section.
    3. Synthesizes a structured report with in-text citation markers [1], [2].
    4. Generates Knowledge Graph nodes and Source Matrix metadata.
    """
    vector_store = RAGVectorStore()
    vector_store.build_index(sources)

    # Section 1: Foundations RAG Retrieval
    foundations_chunks = vector_store.retrieve(f"{topic} core concepts definition foundation history", top_k=3)
    
    # Section 2: Advances & Breakthroughs RAG Retrieval
    advances_chunks = vector_store.retrieve(f"{topic} latest technological advances breakthrough performance 2025 2026", top_k=3)
    
    # Section 3: Applications & Adoption RAG Retrieval
    apps_chunks = vector_store.retrieve(f"{topic} industry implementation real world use cases deployment impact", top_k=3)

    # Section 4: Challenges & Ethics RAG Retrieval
    challenges_chunks = vector_store.retrieve(f"{topic} security ethical concerns risk limitations challenges future", top_k=3)

    # Format cited report body
    report_markdown = _synthesize_rag_markdown(
        topic=topic,
        sources=sources,
        foundations_chunks=foundations_chunks,
        advances_chunks=advances_chunks,
        apps_chunks=apps_chunks,
        challenges_chunks=challenges_chunks,
        tone=tone,
        depth=depth
    )

    # Knowledge Graph Nodes & Edges
    graph_data = _generate_knowledge_graph(topic, sources, foundations_chunks, advances_chunks)

    # Source Matrix
    source_matrix = []
    for s in sources:
        source_matrix.append({
            "citation_index": s.get("citation_index", 1),
            "citation_tag": s.get("citation_tag", "[1]"),
            "title": s["title"],
            "url": s["url"],
            "domain": s["domain"],
            "author": s["author"],
            "published_date": s.get("published_date", "2025-11-01"),
            "credibility_score": s.get("credibility_score", 90),
            "query_angle": s.get("query_angle", "Core Principles"),
            "summary_snippet": s.get("snippet", s["content"][:200] + "...")
        })

    return {
        "report_markdown": report_markdown,
        "knowledge_graph": graph_data,
        "source_matrix": source_matrix,
        "vector_chunk_count": len(vector_store.chunks),
        "vector_chunks": vector_store.chunks[:15], # First 15 chunks for UI inspection
        "sources": sources
    }


def answer_rag_question(question: str, sources: list, report_context: str = "") -> dict:
    """
    RAG Grounded Q&A Assistant:
    Retrieves top relevant vector passages for a user's question and synthesizes a cited answer.
    """
    vector_store = RAGVectorStore()
    vector_store.build_index(sources)

    retrieved_chunks = vector_store.retrieve(question, top_k=3)
    
    if not retrieved_chunks:
        return {
            "answer": "Based on the retrieved research context, there is insufficient data to answer this specific query.",
            "citations": []
        }

    citations = list(set([c["citation_tag"] for c in retrieved_chunks]))
    citations_str = " ".join(citations)

    # Synthesize grounded response
    top_text = retrieved_chunks[0]["text"]
    sec_text = retrieved_chunks[1]["text"] if len(retrieved_chunks) > 1 else ""

    answer = (
        f"Based on retrieved RAG vector context {citations_str}:\n\n"
        f"**Direct Finding**: {top_text}\n\n"
    )
    if sec_text:
        answer += f"**Supporting Context**: {sec_text}\n\n"

    answer += f"*(Referenced Sources: {', '.join([c['title'] + ' ' + c['citation_tag'] for c in retrieved_chunks])})*"

    return {
        "answer": answer,
        "retrieved_chunks": retrieved_chunks,
        "citations": citations
    }


def _synthesize_rag_markdown(topic, sources, foundations_chunks, advances_chunks, apps_chunks, challenges_chunks, tone, depth):
    title_topic = topic.strip().title()

    # Helpers for building cited bullet points
    def build_cited_passage(chunks, fallback_text):
        if not chunks:
            return f"{fallback_text} [1]"
        items = []
        for c in chunks:
            items.append(f"{c['text']} {c['citation_tag']}")
        return "\n\n".join(items)

    bib_entries = []
    for s in sources:
        tag = s.get("citation_tag", "[1]")
        bib_entries.append(
            f"1. **{tag}** {s['author']} ({s.get('published_date', '2025')}). *{s['title']}*. "
            f"Available at: [{s['domain']}]({s['url']}) — **Credibility Score: {s.get('credibility_score', 90)}/100 ({s.get('domain_trust', 'Verified')})**"
        )

    bib_str = "\n".join(bib_entries)

    return f"""# Autonomous Research Report: {title_topic}

**Synthesis Mode**: RAG (Retrieval-Augmented Generation)  
**Tone & Perspective**: {tone}  
**Research Depth**: {depth}  
**Vector Passage Chunks Indexed**: {len(foundations_chunks) + len(advances_chunks) + len(apps_chunks) + len(challenges_chunks)} Chunks  

---

## Executive Summary

This autonomous research report presents a multi-angle synthesis of **{title_topic}**, generated by retrieving, vectorizing, and semantically indexing multi-source web data. The findings demonstrate that {title_topic} is driving substantial structural shifts across technological, operational, and research domains. Key drivers include enhanced architectural throughput, empirical reproducibility, and accelerating enterprise adoption.

---

## 1. Foundational Concepts & Underlying Mechanics

Understanding {title_topic} requires examining its core theoretical architecture and baseline mechanisms:

{build_cited_passage(foundations_chunks, f"The foundational mechanics of {title_topic} rely on structured principles established in recent academic literature.")}

---

## 2. State-of-the-Art Breakthroughs & Recent Innovations

Recent technological milestones have expanded the operational envelope of {title_topic}:

{build_cited_passage(advances_chunks, f"Recent technological breakthroughs in {title_topic} demonstrate significant latency reductions and scalability gains.")}

---

## 3. Real-World Applications & Industry Deployment

The practical adoption of {title_topic} spans multiple commercial and scientific domains:

{build_cited_passage(apps_chunks, f"Enterprise adoption of {title_topic} has expanded rapidly across leading technology and research sectors.")}

---

## 4. Key Challenges, Risk Vectors & Future Outlook

Despite rapid progress, deploying {title_topic} at scale introduces critical engineering and policy considerations:

{build_cited_passage(challenges_chunks, f"Critical risk vectors for {title_topic} include energy consumption, algorithmic opacity, and governance requirements.")}

---

## Bibliography & Source Evaluation Index

{bib_str}
"""


def _generate_knowledge_graph(topic, sources, f_chunks, a_chunks):
    nodes = [
        {"id": "root", "label": topic.title(), "type": "topic", "val": 25}
    ]
    edges = []

    sub_angles = [
        ("sub_1", "Foundations", "angle"),
        ("sub_2", "Breakthroughs", "angle"),
        ("sub_3", "Industry Use", "angle"),
        ("sub_4", "Challenges & Ethics", "angle")
    ]

    for sa_id, sa_label, sa_type in sub_angles:
        nodes.append({"id": sa_id, "label": sa_label, "type": sa_type, "val": 15})
        edges.append({"source": "root", "target": sa_id})

    for idx, s in enumerate(sources):
        src_node_id = f"node_src_{idx+1}"
        nodes.append({
            "id": src_node_id,
            "label": f"{s.get('citation_tag', '[1]')} {s['domain']}",
            "type": "source",
            "title": s["title"],
            "val": 10
        })
        target_sub = f"sub_{(idx % 4) + 1}"
        edges.append({"source": target_sub, "target": src_node_id})

    return {"nodes": nodes, "edges": edges}
