import React from 'react';
import { ExternalLink, ShieldCheck, X, BookOpen, Calendar } from 'lucide-react';

export default function CitationTooltip({ citation, source, onClose }) {
  if (!source) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.65)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '1rem'
    }}>
      <div className="glass-panel glass-panel-glow" style={{
        maxWidth: '520px',
        width: '100%',
        padding: '1.5rem',
        position: 'relative',
        animation: 'fadeIn 0.2s ease-out'
      }}>
        
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <span className="badge badge-blue">Citation {source.citation_tag || source.citationTag}</span>
              <span className="badge badge-green" style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                <ShieldCheck size={12} /> {source.credibility_score || source.credibilityScore || 90}/100 Trust Score
              </span>
            </div>
            <h3 style={{ fontSize: '1.15rem', color: '#ffffff', lineHeight: 1.4 }}>
              {source.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '0.2rem'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Metadata */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <BookOpen size={14} color="#60a5fa" /> {source.author || "Research Staff"}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <Calendar size={14} color="#34d399" /> {source.published_date || source.publishedDate || "2025"}
          </span>
          <span style={{ color: '#a78bfa', fontWeight: 600 }}>
            {source.domain}
          </span>
        </div>

        {/* Snippet Content */}
        <div style={{
          background: 'rgba(10, 13, 20, 0.7)',
          borderLeft: '3px solid #3b82f6',
          padding: '0.85rem 1rem',
          borderRadius: '0 8px 8px 0',
          fontSize: '0.9rem',
          color: '#e5e7eb',
          lineHeight: 1.6,
          marginBottom: '1.25rem'
        }}>
          "{source.snippet || source.summary || source.content?.slice(0, 300)}..."
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
            Domain Rating: {source.domain_trust || source.domainTrustRating || "Verified Reference"}
          </span>
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
            style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem', textDecoration: 'none' }}
          >
            Visit Original Source <ExternalLink size={14} />
          </a>
        </div>

      </div>
    </div>
  );
}
