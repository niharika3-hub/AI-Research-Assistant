import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import Header from './components/Header';
import ResearchForm from './components/ResearchForm';
import PipelineTracker from './components/PipelineTracker';
import ReportViewer from './components/ReportViewer';
import ExportModal from './components/ExportModal';
import HistoryDrawer from './components/HistoryDrawer';
import { checkBackendHealth, executeResearchPipeline } from './services/api';

export default function App() {
  const [backendStatus, setBackendStatus] = useState('checking');
  const [isLoading, setIsLoading] = useState(false);
  const [pipelineStep, setPipelineStep] = useState(0);
  const [pipelineLogs, setPipelineLogs] = useState([]);
  const [currentReport, setCurrentReport] = useState(null);
  const [presetTopic, setPresetTopic] = useState('');
  
  const [showExportModal, setShowExportModal] = useState(false);
  const [showHistoryDrawer, setShowHistoryDrawer] = useState(false);
  const [history, setHistory] = useState([]);

  // Check Python backend health on mount & load history from localStorage
  useEffect(() => {
    async function init() {
      const health = await checkBackendHealth();
      setBackendStatus(health.status === 'online' ? 'online' : 'offline');

      // Load saved research history
      try {
        const saved = localStorage.getItem('research_agent_history');
        if (saved) {
          setHistory(JSON.parse(saved));
        }
      } catch (err) {
        console.warn("Failed to load history:", err);
      }
    }
    init();

    // Periodic health recheck
    const interval = setInterval(async () => {
      const health = await checkBackendHealth();
      setBackendStatus(health.status === 'online' ? 'online' : 'offline');
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleStartResearch = async (params) => {
    setIsLoading(true);
    setPipelineStep(0);
    setPipelineLogs(["Initializing Python RAG agent session..."]);
    setCurrentReport(null);

    // Animated step progress tracker
    const stepTimers = [
      setTimeout(() => {
        setPipelineStep(1);
        setPipelineLogs(prev => [...prev, `Fuzzy check complete. Corrected query: "${params.topic}"`]);
      }, 700),
      setTimeout(() => {
        setPipelineStep(2);
        setPipelineLogs(prev => [...prev, `Expanding sub-queries across 4 research vectors...`]);
      }, 1500),
      setTimeout(() => {
        setPipelineStep(3);
        setPipelineLogs(prev => [...prev, `Fetching live web data from Wikipedia REST & DuckDuckGo API...`]);
      }, 2500),
      setTimeout(() => {
        setPipelineStep(4);
        setPipelineLogs(prev => [...prev, `Building TF-IDF vector embeddings & indexing semantic passage chunks...`]);
      }, 3500)
    ];

    try {
      // Execute Python RAG research backend API call
      const data = await executeResearchPipeline({
        topic: params.topic,
        depth: params.depth,
        tone: params.tone,
        source_limit: params.sourceLimit
      });

      // Clear timers
      stepTimers.forEach(t => clearTimeout(t));
      setPipelineStep(5);
      setPipelineLogs(prev => [...prev, `RAG synthesis complete! Generated structured report with in-text citations.`]);

      setCurrentReport(data);

      // Save to localStorage history
      const updatedHistory = [data, ...history.filter(h => h.target_topic !== data.target_topic)].slice(0, 15);
      setHistory(updatedHistory);
      try {
        localStorage.setItem('research_agent_history', JSON.stringify(updatedHistory));
      } catch (e) {}

      // Trigger celebratory confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

    } catch (err) {
      console.error("Research failed:", err);
      setPipelineLogs(prev => [...prev, `Error: ${err.message || 'Failed to complete research pipeline.'}`]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPreset = (topic) => {
    setPresetTopic(topic);
  };

  const handleDeleteHistory = (index) => {
    const updated = history.filter((_, i) => i !== index);
    setHistory(updated);
    try {
      localStorage.setItem('research_agent_history', JSON.stringify(updated));
    } catch (e) {}
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '3rem' }}>
      
      {/* Top Header Navbar */}
      <Header
        backendStatus={backendStatus}
        onSelectPreset={handleSelectPreset}
        onToggleHistory={() => setShowHistoryDrawer(!showHistoryDrawer)}
        onToggleSettings={() => alert("Python RAG Agent configured on http://127.0.0.1:8000. All services active!")}
      />

      {/* Main Container */}
      <main style={{ maxWidth: '1200px', margin: '0 auto' }}>
        
        {/* Search Input Form */}
        <ResearchForm
          onSubmit={handleStartResearch}
          initialTopic={presetTopic}
          isLoading={isLoading}
        />

        {/* Live Pipeline Tracker */}
        {isLoading && (
          <PipelineTracker activeStep={pipelineStep} logs={pipelineLogs} />
        )}

        {/* Report & Visualization Deliverable View */}
        {currentReport && !isLoading && (
          <ReportViewer
            reportData={currentReport}
            onOpenExport={() => setShowExportModal(true)}
          />
        )}

        {/* Welcome Empty State */}
        {!currentReport && !isLoading && (
          <div className="glass-panel" style={{ margin: '1rem', padding: '3.5rem 2rem', textAlign: 'center' }}>
            <div style={{
              width: '70px',
              height: '70px',
              margin: '0 auto 1.25rem auto',
              background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%)',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(255, 255, 255, 0.12)'
            }}>
              <span style={{ fontSize: '2rem' }}>🔬</span>
            </div>
            <h2 style={{ fontSize: '1.6rem', color: '#ffffff', marginBottom: '0.5rem' }}>
              Autonomous AI Research Assistant Agent
            </h2>
            <p style={{ maxWidth: '600px', margin: '0 auto 1.5rem auto', color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Enter any research topic or technical question above. The agent will auto-correct typos using fuzzy matching, decompose your query into 4 research vectors, retrieve live web sources, build a vector passage index, and synthesize a cited report with bibliography.
            </p>
          </div>
        )}

      </main>

      {/* Modals & Drawers */}
      {showExportModal && (
        <ExportModal
          reportData={currentReport}
          onClose={() => setShowExportModal(false)}
        />
      )}

      <HistoryDrawer
        isOpen={showHistoryDrawer}
        history={history}
        onSelectHistory={(item) => {
          setCurrentReport(item);
          setShowHistoryDrawer(false);
        }}
        onDeleteHistory={handleDeleteHistory}
        onClose={() => setShowHistoryDrawer(false)}
      />

    </div>
  );
}
