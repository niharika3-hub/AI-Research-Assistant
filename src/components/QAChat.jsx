import React, { useState } from 'react';
import { MessageSquare, Send, Bot, User, Sparkles, Loader2 } from 'lucide-react';
import { askGroundedQA } from '../services/api';

export default function QAChat({ sources = [], reportContext = "" }) {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: 'Ask any follow-up question regarding this research report! I will retrieve vector passages and ground my answer in cited sources.'
    }
  ]);
  const [input, setInput] = useState('');
  const [isAsking, setIsAsking] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isAsking) return;

    const userQ = input.trim();
    setInput('');
    setMessages(prev => [...prev, { sender: 'user', text: userQ }]);
    setIsAsking(true);

    try {
      const res = await askGroundedQA(userQ, sources, reportContext);
      setMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: res.answer,
          citations: res.citations || []
        }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: "Sorry, an error occurred while processing your follow-up query against the RAG vector index."
        }
      ]);
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', margin: '1rem 0' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
        <MessageSquare size={20} color="#38bdf8" />
        <div>
          <h3 style={{ fontSize: '1.1rem', color: '#ffffff' }}>
            Grounded RAG Follow-up Assistant
          </h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Ask questions directly over the vectorized research context and cited web sources
          </p>
        </div>
      </div>

      {/* Messages Feed */}
      <div style={{
        background: 'rgba(10, 13, 20, 0.8)',
        borderRadius: '12px',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        padding: '1rem',
        minHeight: '260px',
        maxHeight: '380px',
        overflowY: 'auto',
        marginBottom: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem'
      }}>
        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              gap: '0.75rem',
              alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%'
            }}
          >
            {msg.sender === 'bot' && (
              <div style={{ background: '#3b82f6', padding: '0.4rem', borderRadius: '8px', height: 'fit-content' }}>
                <Bot size={16} color="#ffffff" />
              </div>
            )}

            <div style={{
              background: msg.sender === 'user' ? 'rgba(59, 130, 246, 0.25)' : 'rgba(255, 255, 255, 0.04)',
              border: msg.sender === 'user' ? '1px solid rgba(59, 130, 246, 0.4)' : '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '12px',
              padding: '0.75rem 1rem',
              color: '#ffffff',
              fontSize: '0.9rem',
              lineHeight: 1.6,
              whiteSpace: 'pre-wrap'
            }}>
              {msg.text}
            </div>

            {msg.sender === 'user' && (
              <div style={{ background: '#8b5cf6', padding: '0.4rem', borderRadius: '8px', height: 'fit-content' }}>
                <User size={16} color="#ffffff" />
              </div>
            )}
          </div>
        ))}

        {isAsking && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#60a5fa', fontSize: '0.85rem' }}>
            <Loader2 size={16} className="animate-spin" /> Retrieving vector passages & generating grounded response...
          </div>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} style={{ display: 'flex', gap: '0.75rem' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a follow-up question on this report..."
          style={{
            flex: 1,
            padding: '0.75rem 1rem',
            background: 'rgba(10, 13, 20, 0.8)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '10px',
            color: '#ffffff',
            fontSize: '0.9rem',
            outline: 'none'
          }}
        />
        <button
          type="submit"
          disabled={isAsking || !input.trim()}
          className="btn-primary"
          style={{ padding: '0.75rem 1.25rem' }}
        >
          <Send size={16} /> Ask
        </button>
      </form>

    </div>
  );
}
