import React from 'react';
import { Bot, Cpu, Sparkles, History, Settings, CheckCircle2, AlertCircle } from 'lucide-react';

export default function Header({ backendStatus, onSelectPreset, onToggleHistory, onToggleSettings }) {
  const presetTopics = [
    "Quantuum Computng", // Intentional typo to demonstrate fuzzy spell correction!
    "Artificil Inteligence",
    "CRISPR Gene Editting",
    "Nuclear Fusion Energy",
    "Relatvity Theory"
  ];

  return (
    <header className="glass-panel no-print" style={{ margin: '1rem', padding: '1rem 1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        
        {/* Logo & Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)',
            padding: '0.6rem',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 15px rgba(59, 130, 246, 0.5)'
          }}>
            <Bot size={26} color="#ffffff" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <h1 style={{ fontSize: '1.35rem', fontWeight: 700 }}>AI Research Assistant</h1>
              <span className="badge badge-purple" style={{ fontSize: '0.65rem' }}>
                <Cpu size={12} /> Python RAG Engine
              </span>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Autonomous Multi-Vector Search, Fuzzy Typo Correction & Grounded Cited Synthesis
            </p>
          </div>
        </div>

        {/* Backend Status & Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          
          {/* Status Badge */}
          <div className={`badge ${backendStatus === 'online' ? 'badge-green' : 'badge-amber'}`} style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}>
            {backendStatus === 'online' ? (
              <>
                <CheckCircle2 size={13} /> Python Backend Online
              </>
            ) : (
              <>
                <AlertCircle size={13} /> Connecting to Python Server...
              </>
            )}
          </div>

          <button className="btn-secondary" onClick={onToggleHistory} title="View Saved Reports">
            <History size={16} />
            <span style={{ fontSize: '0.85rem' }}>History</span>
          </button>

          <button className="btn-secondary" onClick={onToggleSettings} title="Settings">
            <Settings size={16} />
          </button>
        </div>

      </div>

      {/* Preset Topic Chips */}
      <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--bg-card-border)', display: 'flex', alignItems: 'center', gap: '0.5rem', overflowX: 'auto' }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <Sparkles size={12} color="#f59e0b" /> Try Misspelled Demos:
        </span>
        {presetTopics.map((topic, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPreset(topic)}
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              color: 'var(--text-muted)',
              fontSize: '0.75rem',
              padding: '0.25rem 0.6rem',
              borderRadius: '20px',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s ease'
            }}
            onMouseOver={(e) => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.color = '#ffffff'; }}
            onMouseOut={(e) => { e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'; e.currentTarget.style.color = 'var(--text-muted)'; }}
          >
            "{topic}"
          </button>
        ))}
      </div>

    </header>
  );
}
