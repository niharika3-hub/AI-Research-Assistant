import React, { useState } from 'react';
import { FileText, Network, Table, Database, MessageSquare, Download, Share2, Sparkles, Check } from 'lucide-react';
import CitationTooltip from './CitationTooltip';
import KnowledgeGraph from './KnowledgeGraph';
import SourceMatrix from './SourceMatrix';
import VectorChunkViewer from './VectorChunkViewer';
import QAChat from './QAChat';

export default function ReportViewer({ reportData, onOpenExport }) {
  const [activeTab, setActiveTab] = useState('report');
  const [selectedCitationTag, setSelectedCitationTag] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!reportData) return null;

  const {
    target_topic,
    report_markdown,
    sources = [],
    knowledge_graph,
    source_matrix,
    vector_chunk_count,
    sample_vector_chunks = [],
    fuzzy_info
  } = reportData;

  const handleCitationClick = (tag) => {
    setSelectedCitationTag(tag);
  };

  const getSourceForCitationTag = (tag) => {
    // Find matching source by citation tag e.g. "[1]" or index 1
    const cleanTag = tag.replace(/[^0-9]/g, '');
    const idx = parseInt(cleanTag, 10);
    return sources.find((s, i) => (i + 1) === idx || s.citation_tag === tag || s.citationTag === tag) || sources[0];
  };

  const handleCopyMD = () => {
    navigator.clipboard.writeText(report_markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper to parse markdown text and replace citation markers like [1], [2] with interactive citation buttons
  const renderInteractiveMarkdown = (markdownText) => {
    if (!markdownText) return null;

    // Split text into lines
    const lines = markdownText.split('\n');

    return lines.map((line, lIdx) => {
      if (line.startsWith('# ')) {
        return <h1 key={lIdx} style={{ fontSize: '2rem', color: '#ffffff', marginBottom: '0.75rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>{line.replace('# ', '')}</h1>;
      }
      if (line.startsWith('## ')) {
        return <h2 key={lIdx} style={{ fontSize: '1.4rem', color: '#60a5fa', marginTop: '1.75rem', marginBottom: '0.75rem' }}>{line.replace('## ', '')}</h2>;
      }
      if (line.startsWith('### ')) {
        return <h3 key={lIdx} style={{ fontSize: '1.15rem', color: '#93c5fd', marginTop: '1.25rem', marginBottom: '0.5rem' }}>{line.replace('### ', '')}</h3>;
      }
      if (line.startsWith('---')) {
        return <hr key={lIdx} style={{ borderColor: 'rgba(255,255,255,0.1)', margin: '1.5rem 0' }} />;
      }
      if (line.trim().length === 0) {
        return <div key={lIdx} style={{ height: '0.75rem' }} />;
      }

      // Process in-text citation tags [1], [2] in paragraph text
      const parts = line.split(/(\[\d+\])/g);

      return (
        <p key={lIdx} style={{ marginBottom: '1rem', lineHeight: 1.75, color: '#e5e7eb' }}>
          {parts.map((part, pIdx) => {
            const isCitation = /^\[\d+\]$/.test(part);
            if (isCitation) {
              return (
                <span
                  key={pIdx}
                  className="citation-link"
                  onClick={() => handleCitationClick(part)}
                  title={`Click to view Citation ${part}`}
                >
                  {part}
                </span>
              );
            }

            // Bold text formatting **text**
            const boldParts = part.split(/(\*\*.*?\*\*)/g);
            return boldParts.map((bPart, bIdx) => {
              if (bPart.startsWith('**') && bPart.endsWith('**')) {
                return <strong key={bIdx} style={{ color: '#ffffff' }}>{bPart.slice(2, -2)}</strong>;
              }
              if (bPart.startsWith('*') && bPart.endsWith('*')) {
                return <em key={bIdx} style={{ color: '#9ca3af' }}>{bPart.slice(1, -1)}</em>;
              }
              return bPart;
            });
          })}
        </p>
      );
    });
  };

  return (
    <div style={{ margin: '1rem' }}>
      
      {/* Top Controls & Navigation Tabs Bar */}
      <div className="glass-panel no-print" style={{ padding: '0.85rem 1.25rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          
          <button
            className="btn-secondary"
            onClick={() => setActiveTab('report')}
            style={{
              background: activeTab === 'report' ? '#3b82f6' : 'transparent',
              borderColor: activeTab === 'report' ? '#3b82f6' : 'rgba(255,255,255,0.12)',
              color: activeTab === 'report' ? '#ffffff' : 'var(--text-muted)'
            }}
          >
            <FileText size={16} /> Structured Report
          </button>

          <button
            className="btn-secondary"
            onClick={() => setActiveTab('graph')}
            style={{
              background: activeTab === 'graph' ? '#8b5cf6' : 'transparent',
              borderColor: activeTab === 'graph' ? '#8b5cf6' : 'rgba(255,255,255,0.12)',
              color: activeTab === 'graph' ? '#ffffff' : 'var(--text-muted)'
            }}
          >
            <Network size={16} /> Knowledge Graph
          </button>

          <button
            className="btn-secondary"
            onClick={() => setActiveTab('matrix')}
            style={{
              background: activeTab === 'matrix' ? '#10b981' : 'transparent',
              borderColor: activeTab === 'matrix' ? '#10b981' : 'rgba(255,255,255,0.12)',
              color: activeTab === 'matrix' ? '#ffffff' : 'var(--text-muted)'
            }}
          >
            <Table size={16} /> Source Matrix ({sources.length})
          </button>

          <button
            className="btn-secondary"
            onClick={() => setActiveTab('vector')}
            style={{
              background: activeTab === 'vector' ? '#a78bfa' : 'transparent',
              borderColor: activeTab === 'vector' ? '#a78bfa' : 'rgba(255,255,255,0.12)',
              color: activeTab === 'vector' ? '#ffffff' : 'var(--text-muted)'
            }}
          >
            <Database size={16} /> RAG Vector Chunks ({vector_chunk_count || sample_vector_chunks.length})
          </button>

          <button
            className="btn-secondary"
            onClick={() => setActiveTab('qa')}
            style={{
              background: activeTab === 'qa' ? '#38bdf8' : 'transparent',
              borderColor: activeTab === 'qa' ? '#38bdf8' : 'rgba(255,255,255,0.12)',
              color: activeTab === 'qa' ? '#ffffff' : 'var(--text-muted)'
            }}
          >
            <MessageSquare size={16} /> Grounded Q&A
          </button>

        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <button className="btn-secondary" onClick={handleCopyMD} title="Copy Markdown">
            {copied ? <Check size={16} color="#34d399" /> : <Share2 size={16} />}
            <span style={{ fontSize: '0.85rem' }}>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button className="btn-primary" onClick={onOpenExport}>
            <Download size={16} /> Export
          </button>
        </div>

      </div>

      {/* Main Tab Content Display */}
      {activeTab === 'report' && (
        <div className="glass-panel" style={{ padding: '2.5rem' }}>
          
          {/* Fuzzy Correction Header Alert if corrected */}
          {fuzzy_info?.is_corrected && (
            <div style={{
              background: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              borderRadius: '10px',
              padding: '0.75rem 1rem',
              marginBottom: '1.5rem',
              fontSize: '0.85rem',
              color: '#93c5fd',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <Sparkles size={16} color="#3b82f6" />
              <span>
                Report synthesized for auto-corrected query <strong style={{ color: '#ffffff' }}>"{target_topic}"</strong> (corrected from "{fuzzy_info.original_query}").
              </span>
            </div>
          )}

          {/* Rendered Interactive Markdown */}
          <div className="markdown-body">
            {renderInteractiveMarkdown(report_markdown)}
          </div>
        </div>
      )}

      {activeTab === 'graph' && (
        <KnowledgeGraph graphData={knowledge_graph} />
      )}

      {activeTab === 'matrix' && (
        <SourceMatrix sources={sources} />
      )}

      {activeTab === 'vector' && (
        <VectorChunkViewer chunks={sample_vector_chunks} totalChunks={vector_chunk_count} />
      )}

      {activeTab === 'qa' && (
        <QAChat sources={sources} reportContext={report_markdown} />
      )}

      {/* Interactive Citation Tooltip Popover */}
      {selectedCitationTag && (
        <CitationTooltip
          citation={selectedCitationTag}
          source={getSourceForCitationTag(selectedCitationTag)}
          onClose={() => setSelectedCitationTag(null)}
        />
      )}

    </div>
  );
}
