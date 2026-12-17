import React, { useState, useEffect } from 'react';
import { Search, SpellCheck, Sliders, Sparkles, Layers, BookOpen, Check } from 'lucide-react';
import { checkFuzzyQuery } from '../services/api';

export default function ResearchForm({ onSubmit, initialTopic = '', isLoading = false }) {
  const [topic, setTopic] = useState(initialTopic);
  const [depth, setDepth] = useState('Standard');
  const [tone, setTone] = useState('Academic');
  const [sourceLimit, setSourceLimit] = useState(5);
  const [fuzzyInfo, setFuzzyInfo] = useState(null);
  const [overrideCorrection, setOverrideCorrection] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    setTopic(initialTopic);
    if (initialTopic) {
      performFuzzyCheck(initialTopic);
    }
  }, [initialTopic]);

  const performFuzzyCheck = async (text) => {
    if (!text || text.trim().length < 3) {
      setFuzzyInfo(null);
      return;
    }
    const info = await checkFuzzyQuery(text);
    setFuzzyInfo(info);
    setOverrideCorrection(false);
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setTopic(val);
    if (val.trim().length >= 4) {
      performFuzzyCheck(val);
    } else {
      setFuzzyInfo(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!topic.trim() || isLoading) return;

    const finalTopic = (fuzzyInfo?.is_corrected && !overrideCorrection) 
      ? fuzzyInfo.corrected_query 
      : topic.trim();

    onSubmit({
      topic: finalTopic,
      originalTopic: topic.trim(),
      depth,
      tone,
      sourceLimit,
      fuzzyInfo: overrideCorrection ? null : fuzzyInfo
    });
  };

  return (
    <div className="glass-panel" style={{ margin: '1rem', padding: '1.5rem' }}>
      <form onSubmit={handleSubmit}>
        
        {/* Main Search Input */}
        <div style={{ position: 'relative', marginBottom: '1rem' }}>
          <div style={{
            position: 'absolute',
            left: '1.25rem',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--accent-primary)',
            display: 'flex',
            alignItems: 'center'
          }}>
            <Search size={22} />
          </div>

          <input
            type="text"
            value={topic}
            onChange={handleInputChange}
            placeholder="Enter any research topic or question (e.g. 'quantuum computng', 'crispr gene editting')..."
            style={{
              width: '100%',
              padding: '1.1rem 1rem 1.1rem 3.4rem',
              background: 'rgba(10, 13, 20, 0.6)',
              border: '1.5px solid rgba(255, 255, 255, 0.12)',
              borderRadius: '14px',
              color: '#ffffff',
              fontSize: '1.1rem',
              outline: 'none',
              transition: 'all 0.25 ease'
            }}
            onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
            onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.12)'}
          />

          <button
            type="submit"
            disabled={isLoading || !topic.trim()}
            className="btn-primary"
            style={{
              position: 'absolute',
              right: '0.5rem',
              top: '50%',
              transform: 'translateY(-50%)',
              padding: '0.75rem 1.5rem',
              fontSize: '0.95rem'
            }}
          >
            {isLoading ? (
              <>
                <Sparkles size={18} className="animate-spin" /> Researching...
              </>
            ) : (
              <>
                <Sparkles size={18} /> Generate Report
              </>
            )}
          </button>
        </div>

        {/* Real-Time Fuzzy Typo Auto-Correction Badge Alert */}
        {fuzzyInfo?.is_corrected && (
          <div style={{
            background: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid rgba(245, 158, 11, 0.3)',
            borderRadius: '12px',
            padding: '0.75rem 1rem',
            marginBottom: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <SpellCheck size={20} color="#f59e0b" />
              <div>
                <span style={{ fontSize: '0.85rem', color: '#fbbf24', fontWeight: 600 }}>
                  Fuzzy Typo Corrected ({fuzzyInfo.confidence}% confidence):
                </span>
                <div style={{ fontSize: '0.9rem', color: '#ffffff', marginTop: '0.1rem' }}>
                  Auto-corrected <span style={{ textDecoration: 'line-through', color: '#9ca3af' }}>"{fuzzyInfo.original_query}"</span> → <strong style={{ color: '#34d399' }}>"{fuzzyInfo.corrected_query}"</strong>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOverrideCorrection(!overrideCorrection)}
              style={{
                background: overrideCorrection ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                color: '#ffffff',
                fontSize: '0.75rem',
                padding: '0.35rem 0.65rem',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              {overrideCorrection ? "Using Exact Typo Input" : "Use Original Query"}
            </button>
          </div>
        )}

        {/* Configuration Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            
            {/* Research Depth Selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Layers size={15} color="var(--text-muted)" />
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Depth:</span>
              <div style={{ display: 'flex', gap: '0.25rem', background: 'rgba(255, 255, 255, 0.04)', padding: '0.2rem', borderRadius: '8px' }}>
                {['Quick', 'Standard', 'Deep Dive'].map((d) => (
                  <button
                    type="button"
                    key={d}
                    onClick={() => setDepth(d)}
                    style={{
                      background: depth === d ? '#3b82f6' : 'transparent',
                      color: depth === d ? '#ffffff' : 'var(--text-muted)',
                      border: 'none',
                      padding: '0.25rem 0.6rem',
                      borderRadius: '6px',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Tone Selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <BookOpen size={15} color="var(--text-muted)" />
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Tone:</span>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                style={{
                  background: 'rgba(10, 13, 20, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#ffffff',
                  fontSize: '0.8rem',
                  padding: '0.3rem 0.6rem',
                  borderRadius: '8px',
                  outline: 'none'
                }}
              >
                <option value="Academic">Academic Paper</option>
                <option value="Executive">Executive Briefing</option>
                <option value="Comprehensive">Comprehensive Guide</option>
              </select>
            </div>

          </div>

          {/* Sources Count & Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Target Sources: <strong style={{ color: '#38bdf8' }}>{sourceLimit}</strong>
            </span>
            <input
              type="range"
              min="3"
              max="8"
              value={sourceLimit}
              onChange={(e) => setSourceLimit(Number(e.target.value))}
              style={{ width: '80px', accentColor: '#3b82f6' }}
            />
          </div>

        </div>

      </form>
    </div>
  );
}
