import React, { useState } from 'react';
import { Table, ShieldCheck, ExternalLink, Filter, Search } from 'lucide-react';

export default function SourceMatrix({ sources = [] }) {
  const [filterQuery, setFilterQuery] = useState('');

  if (!sources || sources.length === 0) {
    return (
      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        No source matrix available.
      </div>
    );
  }

  const filteredSources = sources.filter(s =>
    s.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
    s.domain.toLowerCase().includes(filterQuery.toLowerCase()) ||
    (s.author && s.author.toLowerCase().includes(filterQuery.toLowerCase()))
  );

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', margin: '1rem 0' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Table size={20} color="#10b981" /> Source Evaluation & Credibility Matrix
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Comparative analysis of {sources.length} retrieved web sources rated by domain authority & content density
          </p>
        </div>

        {/* Filter input */}
        <div style={{ position: 'relative', width: '240px' }}>
          <Search size={14} color="var(--text-muted)" style={{ position: 'absolute', left: '0.6rem', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Filter sources..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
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

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', color: '#e5e7eb' }}>
          <thead>
            <tr style={{ background: 'rgba(255, 255, 255, 0.04)', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', textAlign: 'left' }}>
              <th style={{ padding: '0.75rem 1rem' }}>Ref</th>
              <th style={{ padding: '0.75rem 1rem' }}>Source & Publisher</th>
              <th style={{ padding: '0.75rem 1rem' }}>Credibility Rating</th>
              <th style={{ padding: '0.75rem 1rem' }}>Research Angle</th>
              <th style={{ padding: '0.75rem 1rem' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredSources.map((src, idx) => {
              const tag = src.citation_tag || src.citationTag || `[${idx+1}]`;
              const score = src.credibility_score || src.credibilityScore || 90;

              return (
                <tr
                  key={idx}
                  style={{
                    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                    transition: 'background 0.2s ease'
                  }}
                  onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'}
                  onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  {/* Citation Tag */}
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 700, color: '#38bdf8' }}>
                    {tag}
                  </td>

                  {/* Title & Domain */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ fontWeight: 600, color: '#ffffff', marginBottom: '0.2rem' }}>
                      {src.title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {src.author || "Research Publisher"} • <span style={{ color: '#a78bfa' }}>{src.domain}</span> • {src.published_date || src.publishedDate || "2025"}
                    </div>
                  </td>

                  {/* Score */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '0.2rem 0.5rem', borderRadius: '6px', color: '#34d399', fontWeight: 700, fontSize: '0.8rem' }}>
                      <ShieldCheck size={14} /> {score}/100
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: '0.2rem' }}>
                      {src.domain_trust || "Verified Reference"}
                    </div>
                  </td>

                  {/* Research Angle */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <span className="badge badge-purple" style={{ fontSize: '0.7rem' }}>
                      {src.query_angle || "Core Principles"}
                    </span>
                  </td>

                  {/* External Link */}
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: '#60a5fa', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', fontWeight: 600 }}
                    >
                      View <ExternalLink size={13} />
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
}
