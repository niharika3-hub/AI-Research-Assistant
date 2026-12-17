import React, { useState } from 'react';
import { Network, Info, ZoomIn, ZoomOut } from 'lucide-react';

export default function KnowledgeGraph({ graphData }) {
  const [selectedNode, setSelectedNode] = useState(null);
  const [zoom, setZoom] = useState(1);

  if (!graphData || !graphData.nodes) {
    return (
      <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        No knowledge graph available yet. Generate a research report first.
      </div>
    );
  }

  const { nodes, edges } = graphData;

  // Calculate coordinates in SVG space
  const width = 800;
  const height = 450;
  const centerX = width / 2;
  const centerY = height / 2;

  // Position sub-angle nodes in an inner circle, source nodes in an outer ring
  const angleNodes = nodes.filter(n => n.type === 'angle');
  const sourceNodes = nodes.filter(n => n.type === 'source');

  const nodePositions = {
    'root': { x: centerX, y: centerY }
  };

  // Position angle nodes
  angleNodes.forEach((node, i) => {
    const angle = (i / angleNodes.length) * 2 * Math.PI - Math.PI / 2;
    const radius = 130;
    nodePositions[node.id] = {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle)
    };
  });

  // Position source nodes
  sourceNodes.forEach((node, i) => {
    const angle = (i / sourceNodes.length) * 2 * Math.PI - Math.PI / 2;
    const radius = 240;
    nodePositions[node.id] = {
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle)
    };
  });

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', margin: '1rem 0' }}>
      
      {/* Header Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.1rem', color: '#ffffff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Network size={20} color="#3b82f6" /> Research Concept & Source Knowledge Graph
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Interactive node network visualizing topic decomposition & cited source relationships
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button className="btn-secondary" style={{ padding: '0.35rem 0.6rem' }} onClick={() => setZoom(Math.min(zoom + 0.15, 1.5))}>
            <ZoomIn size={16} />
          </button>
          <button className="btn-secondary" style={{ padding: '0.35rem 0.6rem' }} onClick={() => setZoom(Math.max(zoom - 0.15, 0.7))}>
            <ZoomOut size={16} />
          </button>
        </div>
      </div>

      {/* SVG Container */}
      <div style={{
        background: 'rgba(10, 13, 20, 0.8)',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '450px'
      }}>
        
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: '100%', height: '450px', transform: `scale(${zoom})`, transition: 'transform 0.2s ease' }}
        >
          {/* Grid lines */}
          <defs>
            <linearGradient id="edgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.6" />
            </linearGradient>
          </defs>

          {/* Render Edges */}
          {edges.map((edge, i) => {
            const start = nodePositions[edge.source] || { x: centerX, y: centerY };
            const end = nodePositions[edge.target] || { x: centerX, y: centerY };
            return (
              <line
                key={i}
                x1={start.x}
                y1={start.y}
                x2={end.x}
                y2={end.y}
                stroke="url(#edgeGrad)"
                strokeWidth="1.5"
                strokeDasharray={edge.source === 'root' ? 'none' : '4 3'}
              />
            );
          })}

          {/* Render Nodes */}
          {nodes.map((node) => {
            const pos = nodePositions[node.id] || { x: centerX, y: centerY };
            const isRoot = node.type === 'topic';
            const isAngle = node.type === 'angle';
            const isSelected = selectedNode?.id === node.id;

            let fillColor = '#3b82f6';
            let radius = 24;
            if (isRoot) {
              fillColor = '#8b5cf6';
              radius = 32;
            } else if (isAngle) {
              fillColor = '#10b981';
              radius = 22;
            } else {
              fillColor = '#38bdf8';
              radius = 16;
            }

            return (
              <g
                key={node.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                onClick={() => setSelectedNode(node)}
                style={{ cursor: 'pointer' }}
              >
                {/* Glow ring if selected */}
                {isSelected && (
                  <circle r={radius + 8} fill="none" stroke="#fbbf24" strokeWidth="2.5" />
                )}

                <circle
                  r={radius}
                  fill={fillColor}
                  fillOpacity="0.85"
                  stroke="#ffffff"
                  strokeWidth={isSelected ? "3" : "1.5"}
                  style={{ transition: 'all 0.2s ease' }}
                />

                <text
                  textAnchor="middle"
                  dy=".3em"
                  fill="#ffffff"
                  fontSize={isRoot ? "11px" : "9px"}
                  fontWeight="700"
                  style={{ pointerEvents: 'none' }}
                >
                  {node.label.length > 18 ? node.label.slice(0, 16) + '..' : node.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Selected Node Details Card */}
        {selectedNode && (
          <div style={{
            position: 'absolute',
            bottom: '1rem',
            right: '1rem',
            background: 'rgba(18, 24, 38, 0.95)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            padding: '0.85rem 1rem',
            borderRadius: '10px',
            maxWidth: '280px',
            fontSize: '0.8rem',
            boxShadow: '0 4px 20px rgba(0,0,0,0.5)'
          }}>
            <div style={{ fontWeight: 700, color: '#60a5fa', marginBottom: '0.2rem' }}>
              {selectedNode.label}
            </div>
            <div style={{ color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
              Type: <strong style={{ color: '#ffffff' }}>{selectedNode.type}</strong>
            </div>
            {selectedNode.title && (
              <div style={{ color: '#e5e7eb', fontStyle: 'italic' }}>
                "{selectedNode.title}"
              </div>
            )}
            <button
              onClick={() => setSelectedNode(null)}
              style={{
                marginTop: '0.5rem',
                background: 'transparent',
                border: 'none',
                color: '#f43f5e',
                fontSize: '0.7rem',
                cursor: 'pointer'
              }}
            >
              Close Info
            </button>
          </div>
        )}

      </div>

      <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '1.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#8b5cf6' }}></span> Topic Root
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981' }}></span> Sub-Research Angles
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#38bdf8' }}></span> Cited Sources
        </span>
      </div>

    </div>
  );
}
