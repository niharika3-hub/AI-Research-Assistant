import React from 'react';
import { Download, FileText, Printer, Code, X } from 'lucide-react';

export default function ExportModal({ reportData, onClose }) {
  if (!reportData) return null;

  const handleDownloadMD = () => {
    const blob = new Blob([reportData.report_markdown], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${reportData.target_topic.replace(/\s+/g, '_')}_Research_Report.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadJSON = () => {
    const jsonStr = JSON.stringify(reportData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${reportData.target_topic.replace(/\s+/g, '_')}_Research_Bundle.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.7)',
      backdropFilter: 'blur(5px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '1rem'
    }}>
      <div className="glass-panel" style={{ maxWidth: '480px', width: '100%', padding: '1.5rem', position: 'relative' }}>
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <h3 style={{ fontSize: '1.2rem', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Download size={20} color="#3b82f6" /> Export Research Deliverables
          </h3>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          
          <button
            onClick={handleDownloadMD}
            className="btn-secondary"
            style={{ width: '100%', padding: '0.85rem 1rem', justifyContent: 'flex-start', fontSize: '0.95rem' }}
          >
            <FileText size={20} color="#60a5fa" />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 600 }}>Download Markdown Report (.md)</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Structured report with in-text citations & bibliography</div>
            </div>
          </button>

          <button
            onClick={handlePrintPDF}
            className="btn-secondary"
            style={{ width: '100%', padding: '0.85rem 1rem', justifyContent: 'flex-start', fontSize: '0.95rem' }}
          >
            <Printer size={20} color="#34d399" />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 600 }}>Export as PDF / Print Document</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Opens browser print window with styled CSS print theme</div>
            </div>
          </button>

          <button
            onClick={handleDownloadJSON}
            className="btn-secondary"
            style={{ width: '100%', padding: '0.85rem 1rem', justifyContent: 'flex-start', fontSize: '0.95rem' }}
          >
            <Code size={20} color="#a78bfa" />
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 600 }}>Download JSON Dataset (.json)</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Includes raw RAG vector chunks, source matrix & knowledge graph</div>
            </div>
          </button>

        </div>

      </div>
    </div>
  );
}
