import React, { useState } from 'react';
import { Database, Search, FileText, Cpu } from 'lucide-react';

export default function VectorChunkViewer({ chunks = [], totalChunks = 0 }) {
  const [searchTerm, setSearchTerm] = useState('');

  if (!chunks || chunks.length === 0) {
    return (
      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        No vectorized passage chunks available. Run a research query first.
      </div>
    );
  }

  const filtered = chunks.filter(c =>
    c.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.domain.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', margin: '1rem 0' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Database size={20} color="#8b5cf6" /> Python RAG Vector Store & Passage Chunker
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Inspecting {totalChunks || chunks.length} semantic passage vector chunks indexed by TF-IDF & Cosine Similarity
          </p>
        </div>

        <div style={{ position: 'relative', width: '260px' }}>
          <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '0.6rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search vector passages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.4rem 0.6rem 0.4rem 2.2rem',
              background: 'rgba(10, 13, 20, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '8px',
              color: '#ffffff',
              fontSize: '0.8rem',
              outline: 'none'
            }}
          />
        </div>
      </div>

      {/* Chunks Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1rem' }}>
        {filtered.map((chunk, idx) => (
          <div
            key={chunk.chunk_id || idx}
            style={{
              background: 'rgba(10, 13, 20, 0.7)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '10px',
              padding: '1rem',
              position: 'relative'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span className="badge badge-purple" style={{ fontSize: '0.7rem' }}>
                Chunk {chunk.citation_tag} #{idx+1}
              </span>
              <span style={{ fontSize: '0.75rem', color: '#34d399', fontFamily: 'var(--font-mono)' }}>
                Score: {chunk.relevance_score || 92}%
              </span>
            </div>

            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#ffffff', marginBottom: '0.4rem' }}>
              {chunk.title}
            </div>

            <div style={{
              fontSize: '0.8rem',
              color: '#9ca3af',
              lineHeight: 1.5,
              background: 'rgba(255, 255, 255, 0.02)',
              padding: '0.6rem',
              borderRadius: '6px',
              fontFamily: 'var(--font-mono)'
            }}>
              "{chunk.text}"
            </div>

            <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '0.6rem', display: 'flex', justifyContent: 'space-between' }}>
              <span>Author: {chunk.author || "Web Source"}</span>
              <span style={{ color: '#a78bfa' }}>{chunk.domain}</span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
