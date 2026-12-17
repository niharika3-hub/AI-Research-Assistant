import React from 'react';
import { CheckCircle2, Loader2, SpellCheck, Compass, Globe, Database, FileText } from 'lucide-react';

export default function PipelineTracker({ activeStep = 0, logs = [] }) {
  const steps = [
    { id: 1, name: "Fuzzy Spell Correction", icon: SpellCheck, desc: "Checking query typos & dictionary match" },
    { id: 2, name: "Multi-Vector Query Expansion", icon: Compass, desc: "Generating 4 sub-query angles" },
    { id: 3, name: "Live Web Retrieval & Scraping", icon: Globe, desc: "Fetching Wikipedia REST & DuckDuckGo API" },
    { id: 4, name: "Passage Chunking & Vector Indexing", icon: Database, desc: "Building TF-IDF vector embeddings" },
    { id: 5, name: "RAG Semantic Retrieval & Synthesis", icon: FileText, desc: "Generating cited report & bibliography" }
  ];

  return (
    <div className="glass-panel" style={{ margin: '1rem', padding: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '1rem', color: '#60a5fa', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Loader2 size={18} className="animate-spin" /> Autonomous RAG Pipeline Execution
        </h3>
        <span className="badge badge-blue">
          Step {Math.min(activeStep + 1, 5)} of 5
        </span>
      </div>

      {/* Progress Steps Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
        {steps.map((step, idx) => {
          const Icon = step.icon;
          const isDone = idx < activeStep;
          const isCurrent = idx === activeStep;

          return (
            <div
              key={step.id}
              style={{
                background: isCurrent 
                  ? 'rgba(59, 130, 246, 0.15)' 
                  : isDone 
                  ? 'rgba(16, 185, 129, 0.08)' 
                  : 'rgba(255, 255, 255, 0.03)',
                border: isCurrent 
                  ? '1.5px solid #3b82f6' 
                  : isDone 
                  ? '1px solid rgba(16, 185, 129, 0.3)' 
                  : '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: '12px',
                padding: '0.85rem',
                transition: 'all 0.3s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <Icon size={18} color={isCurrent ? '#3b82f6' : isDone ? '#34d399' : 'var(--text-dim)'} />
                {isDone && <CheckCircle2 size={16} color="#34d399" />}
                {isCurrent && <Loader2 size={16} color="#3b82f6" className="animate-spin" />}
              </div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: isCurrent ? '#ffffff' : isDone ? '#e5e7eb' : 'var(--text-dim)' }}>
                {step.name}
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                {step.desc}
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Log Stream */}
      {logs.length > 0 && (
        <div style={{
          marginTop: '1rem',
          background: 'rgba(10, 13, 20, 0.8)',
          borderRadius: '8px',
          padding: '0.6rem 0.8rem',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.75rem',
          color: '#34d399',
          maxHeight: '70px',
          overflowY: 'auto'
        }}>
          {logs.map((log, i) => (
            <div key={i}>&gt; {log}</div>
          ))}
        </div>
      )}

    </div>
  );
}
