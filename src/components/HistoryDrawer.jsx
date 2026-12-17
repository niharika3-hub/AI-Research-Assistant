import React from 'react';
import { History, X, Trash2, ArrowRight, BookOpen } from 'lucide-react';

export default function HistoryDrawer({ isOpen, history = [], onSelectHistory, onDeleteHistory, onClose }) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      right: 0,
      bottom: 0,
      width: '360px',
      maxWidth: '100%',
      background: 'rgba(18, 24, 38, 0.98)',
      backdropFilter: 'blur(20px)',
      borderLeft: '1px solid rgba(255, 255, 255, 0.12)',
      boxShadow: '-10px 0 30px rgba(0,0,0,0.5)',
      zIndex: 9999,
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column'
    }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <h3 style={{ fontSize: '1.1rem', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <History size={20} color="#3b82f6" /> Saved Research History
        </h3>
        <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
          <X size={20} />
        </button>
      </div>

      {/* History Items List */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {history.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '3rem', fontSize: '0.9rem' }}>
            No saved research sessions found.
          </div>
        ) : (
          history.map((item, idx) => (
            <div
              key={idx}
              style={{
                background: 'rgba(10, 13, 20, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '10px',
                padding: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ cursor: 'pointer', flex: 1 }} onClick={() => onSelectHistory(item)}>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#ffffff' }}>
                  {item.target_topic}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                  {item.sources?.length || 0} Sources • {item.vector_chunk_count || 0} Chunks
                </div>
              </div>

              <button
                onClick={() => onDeleteHistory(idx)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#f43f5e',
                  cursor: 'pointer',
                  padding: '0.3rem'
                }}
                title="Delete Report"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
