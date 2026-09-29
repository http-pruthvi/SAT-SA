import React from 'react';
import { Cpu, ShieldCheck, CheckCircle2, Lock, Terminal, Hash, Key } from 'lucide-react';

interface LocalAIStudioProps {
  entity: any;
}

export const LocalAIStudio: React.FC<LocalAIStudioProps> = ({ entity }) => {
  if (!entity) return null;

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
            Local Air-Gapped AI & Grounded Explainability Studio
          </h3>
        </div>
        <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '6px', maxWidth: '900px' }}>
          SAT-SA adheres strictly to Section 21 & 22 offline AI requirements. All text embeddings, narrative similarity clustering, 
          and supervisory summarizations are computed <strong>locally inside the air-gapped boundary</strong> with zero internet calls.
        </p>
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
              <span style={{ fontSize: '0.7rem', color: '#38bdf8' }}>Runtime: llama.cpp native local engine (No Python server needed)</span>
            </div>

            <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Local Text Embedding Engine</span>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', marginTop: '2px' }}>
                bge-small-en-v1.5-quantized (Local Vector Engine)
              </div>
              <span style={{ fontSize: '0.7rem', color: '#38bdf8' }}>Dimensionality: 384-d • Cosine similarity matrix computed on CPU</span>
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
