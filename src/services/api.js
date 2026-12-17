/**
 * API Service Client connecting React Frontend to Python FastAPI RAG Backend
 */

const API_BASE_URL = 'http://127.0.0.1:8000/api';

export async function checkBackendHealth() {
  try {
    const res = await fetch(`${API_BASE_URL}/health`);
    if (res.ok) {
      return await res.json();
    }
    return { status: "offline" };
  } catch (err) {
    return { status: "offline", error: err.message };
  }
}

export async function checkFuzzyQuery(query) {
  try {
    const res = await fetch(`${API_BASE_URL}/fuzzy-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    if (res.ok) {
      return await res.json();
    }
    return { is_corrected: false, original_query: query, corrected_query: query };
  } catch (err) {
    console.warn("Fuzzy check network fallback:", err);
    return { is_corrected: false, original_query: query, corrected_query: query };
  }
}

export async function executeResearchPipeline(payload) {
  try {
    const res = await fetch(`${API_BASE_URL}/research`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.detail || "Research backend returned error.");
    }
    
    return await res.json();
  } catch (err) {
    console.error("Execute research failed:", err);
    throw err;
  }
}

export async function askGroundedQA(question, sources, reportContext = "") {
  try {
    const res = await fetch(`${API_BASE_URL}/qa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, sources, report_context: reportContext })
    });
    if (!res.ok) {
      throw new Error("Q&A request failed.");
    }
    return await res.json();
  } catch (err) {
    console.error("Q&A error:", err);
    throw err;
  }
}
