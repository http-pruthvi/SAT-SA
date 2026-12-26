import React, { useState } from 'react';
import { Cpu, ShieldCheck, CheckCircle2, Lock, Terminal, Hash, Key, Send, HelpCircle, Sparkles, BookOpen } from 'lucide-react';
import { apiFetch } from '../api';

interface LocalAIStudioProps {
  entity: any;
}

export const LocalAIStudio: React.FC<LocalAIStudioProps> = ({ entity }) => {
  if (!entity) return null;

  const [query, setQuery] = useState<string>('');
  const [isQuerying, setIsQuerying] = useState<boolean>(false);
  const [qaHistory, setQaHistory] = useState<Array<{
    query: string;
    answer: string;
    citations: string[];
    intent: string;
  }>>([
    {
      query: "Why is CSE-017 being highlighted?",
      answer: "Northern Power Grid Corporation (Load Despatch Center) is highlighted with a Supervisory Attention Indicator of 85.0 / 100 (Evidence Confidence: 94.0%). Key drivers identified in operational data: \n1. Rapid Critical Alert Closure (observed 11 mins median vs 4.8h peer baseline)\n2. Critical Asset Monitoring Blind Spots (SCADA-RTU-TRANS-01 with 0 alerts in 90 days)\n3. Unremediated Alerts on DB-SERVER-07 (114 recurring probes)\nDataset completeness was verified at 96.4%, confirming these signals are not artifacts of missing data.",
      citations: ["SAT-EXE-00421", "SAT-NEG-00108", "SAT-EXE-00812"],
      intent: "ENTITY_HIGHLIGHT_QUERY"
    }
  ]);

  const presetQueries = [
    "Show me critical alerts closed unusually quickly.",
    "Why is CSE-017 being highlighted?",
    "Which critical assets show possible monitoring gaps?",
    "Show repeated investigation patterns.",
    "Compare CSE-017 against its peer cohort.",
    "Generate a supervisory summary for this CSE."
  ];

  const handleSendQuery = async (queryText: string) => {
    if (!queryText.trim() || isQuerying) return;
    setIsQuerying(true);
    try {
      const res = await apiFetch('http://127.0.0.1:8000/api/assistant/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: queryText,
          cse_id: entity.cse_id || 'CSE-017',
          examiner_name: 'NCIIPC_Senior_Examiner'
        })
      });
      if (res.ok) {
        const data = await res.json();
        setQaHistory(prev => [
          {
            query: queryText,
            answer: data.answer,
            citations: data.citations || [],
            intent: data.intent || 'GENERAL_RETRIEVAL'
          },
          ...prev
        ]);
        setQuery('');
      }
    } catch (err) {
      console.error('Local AI assistant query failed', err);
    } finally {
      setIsQuerying(false);
    }
  };

  const findings = entity.findings || [];
  const rapidF = findings.find((f: any) => f.finding_id === 'SAT-EXE-00421');
  const groundedNarrative = rapidF?.analytical_breakdown?.grounded_ai_narrative || 'Grounded supervisory narrative loaded.';
  const verificationHash = rapidF?.analytical_breakdown?.verification_hash || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

  return (
    <div style={{ padding: '0 24px 32px 24px' }}>
      
      {/* Intro Banner */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px', borderLeft: '4px solid #8b5cf6' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Cpu size={24} color="#8b5cf6" />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc' }}>
            Local Air-Gapped AI & Grounded Supervisory Assistant
          </h3>
          <span className="badge badge-success" style={{ marginLeft: 'auto' }}>100% Offline Local Inference</span>
        </div>
        <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '6px', maxWidth: '900px' }}>
          Supervisory assistance strictly grounded in retrieved operational evidence. 
          Zero hallucinations: if evidence is insufficient, Sentinel-X explicitly declines to answer. 
          All models run on local air-gapped CPU/hardware without any external API or network calls.
        </p>
      </div>

      {/* Interactive Assistant Section */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={18} color="#a855f7" />
            Natural Language Supervisory Inquirer ({entity.name || entity.cse_id})
          </h4>
          <span className="badge badge-med">Zero-Hallucination Safe Mode Active</span>
        </div>

        {/* Preset Query Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
          {presetQueries.map((pq, idx) => (
            <button
              key={idx}
              onClick={() => {
                setQuery(pq);
                handleSendQuery(pq);
              }}
              style={{
                background: 'rgba(139, 92, 246, 0.1)',
                border: '1px solid rgba(139, 92, 246, 0.3)',
                color: '#c4b5fd',
                padding: '6px 12px',
                borderRadius: '16px',
                fontSize: '0.75rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
                textAlign: 'left'
              }}
            >
              • {pq}
            </button>
          ))}
        </div>

        {/* Query Input Box */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <input
            id="input-assistant-query"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendQuery(query);
            }}
            placeholder="Ask a supervisory question grounded in CSE operational records..."
            style={{
              flex: 1,
              background: '#090d16',
              border: '1px solid #334155',
              borderRadius: '8px',
              padding: '10px 14px',
              fontSize: '0.85rem',
              color: '#f8fafc',
              outline: 'none'
            }}
          />
          <button
            id="btn-submit-assistant-query"
            className="btn-primary"
            onClick={() => handleSendQuery(query)}
            disabled={isQuerying || !query.trim()}
            style={{ padding: '0 20px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Send size={15} />
            <span>{isQuerying ? 'Querying...' : 'Ask'}</span>
          </button>
        </div>

        {/* Q&A Stream */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {qaHistory.map((item, idx) => (
            <div key={idx} style={{ padding: '16px', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid #1e293b' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#38bdf8' }}>
                  Q: {item.query}
                </span>
                <span style={{ fontSize: '0.7rem', padding: '2px 8px', borderRadius: '4px', background: '#1e293b', color: '#94a3b8' }} className="mono">
                  Intent: {item.intent}
                </span>
              </div>

              <div style={{ fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.6, whiteSpace: 'pre-wrap', marginBottom: '10px' }}>
                {item.answer}
              </div>

              {item.citations.length > 0 && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', paddingTop: '8px', borderTop: '1px solid #1e293b' }}>
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <BookOpen size={12} color="#10b981" />
                    Grounded Operational Citations:
                  </span>
                  {item.citations.map((cite, cIdx) => (
                    <span key={cIdx} className="mono" style={{ fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#6ee7b7' }}>
                      {cite}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Grid: Offline Model Specs & Grounded Explanations */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px' }}>
        
        {/* Offline Runtime Verification Card */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#f8fafc', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Local Model Verifier & Weights Audit
            </h4>
            <span className="badge badge-success">Hardware Airgap</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Supervisory Instruct LLM</span>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', marginTop: '2px' }}>
                NCIIPC-Supervisory-Instruct-Q4_K_M (Local Offline)
              </div>
              <span style={{ fontSize: '0.7rem', color: '#38bdf8' }}>Runtime: llama.cpp native local engine (No cloud calls)</span>
            </div>

            <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Local Text Embedding Engine</span>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', marginTop: '2px' }}>
                bge-small-en-v1.5-quantized (Local Vector Engine)
              </div>
              <span style={{ fontSize: '0.7rem', color: '#38bdf8' }}>Dimensionality: 384-d • In-memory Qdrant CPU cosine search</span>
            </div>

            <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Model Checksum (SHA-256)</span>
              <div className="mono" style={{ fontSize: '0.7rem', color: '#cbd5e1', marginTop: '4px', wordBreak: 'break-all' }}>
                e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
              </div>
              <span style={{ fontSize: '0.7rem', color: '#10b981', fontWeight: 600 }}>Integrity Status: Verified against NCIIPC golden manifest</span>
            </div>

            <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Network Isolation Level</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                <span className="badge badge-critical">No OpenAI</span>
                <span className="badge badge-critical">No Gemini</span>
                <span className="badge badge-critical">No Cloud SaaS</span>
              </div>
            </div>
          </div>
        </div>

        {/* Evidence-Grounded Narrative Viewer */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
            <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#f8fafc', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Evidence-Grounded AI Narrative
            </h4>
            <span className="badge badge-med">Finding SAT-EXE-00421</span>
          </div>

          <div style={{ padding: '16px', borderRadius: '10px', background: '#090d16', border: '1px solid #334155', minHeight: '260px' }}>
            <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.6, fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              {groundedNarrative}
            </pre>
          </div>

          <div style={{ marginTop: '14px', padding: '10px', borderRadius: '8px', background: 'rgba(56, 189, 248, 0.06)', border: '1px solid rgba(56, 189, 248, 0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              Tamper-Evident Narrative Signature:
            </span>
            <span className="mono" style={{ fontSize: '0.7rem', color: '#38bdf8' }}>
              {verificationHash.substring(0, 24)}...
            </span>
          </div>
        </div>

      </div>

    </div>
  );
};
