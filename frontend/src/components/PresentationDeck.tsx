import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X, Shield, Cpu, Lock, Layers, CheckCircle2, Server, Award } from 'lucide-react';

interface PresentationDeckProps {
  isOpen: boolean;
  onClose: () => void;
}

const SLIDES = [
  {
    slideNumber: 1,
    title: 'SAT-SA — From Operational Data to Supervisory Intelligence',
    subtitle: 'Overcoming the Limitations of Manual SOC Assessments',
    content: (
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginTop: '16px' }}>
          <div style={{ padding: '18px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            <h4 style={{ color: '#f87171', fontSize: '1rem', fontWeight: 800, marginBottom: '8px' }}>
              The Supervisory Dilemma
            </h4>
            <ul style={{ paddingLeft: '18px', fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.6 }}>
              <li>Policies appear compliant and audits are satisfactory.</li>
              <li>Self-assessments and KPI dashboards show green metrics.</li>
              <li><strong>Reality:</strong> Manual reviews only sample 20-50 tickets out of millions.</li>
              <li>Superficial triaging and SLA gaming remain completely hidden.</li>
            </ul>
          </div>

          <div style={{ padding: '18px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
            <h4 style={{ color: '#4ade80', fontSize: '1rem', fontWeight: 800, marginBottom: '8px' }}>
              The SAT-SA Solution
            </h4>
            <ul style={{ paddingLeft: '18px', fontSize: '0.85rem', color: '#cbd5e1', lineHeight: 1.6 }}>
              <li>Automated supervisory analytics layer over periodic submissions.</li>
              <li>Analyses 1.2M+ records in seconds without human fatigue.</li>
              <li>Detects <strong>Execution Gaps</strong> (promised vs actual controls).</li>
              <li>Detects <strong>Negative Space</strong> (missing expected evidence).</li>
              <li><strong>Human-in-the-Loop:</strong> Preserves final examiner judgement.</li>
            </ul>
          </div>
        </div>

        <div style={{ marginTop: '20px', padding: '14px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.08)', border: '1px solid rgba(56, 189, 248, 0.25)', textAlign: 'center' }}>
          <p style={{ fontSize: '0.9rem', color: '#38bdf8', fontWeight: 700, margin: 0 }}>
            "Where should expert supervisory attention be focused, and what operational evidence supports that attention?"
          </p>
        </div>
      </div>
    )
  },
  {
    slideNumber: 2,
    title: 'Air-Gapped Supervisory Processing Pipeline',
    subtitle: 'Complete Operational Isolation • No Cloud • No Internet • No SaaS',
    content: (
      <div>
        <div style={{ padding: '16px', borderRadius: '12px', background: '#090d16', border: '1px solid #1e293b', marginTop: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', fontSize: '0.75rem', textAlign: 'center' }}>
            {['CSE Submissions', 'Ingestion & Verification', 'Data Quality Engine', 'Canonical Normalization', 'Hybrid Analytics', 'Grounded Local AI', 'Examiner Console'].map((step, idx) => (
              <React.Fragment key={step}>
                <div style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(30, 41, 59, 0.8)', border: '1px solid #334155', color: '#f8fafc', fontWeight: 700 }}>
                  {step}
                </div>
                {idx < 6 && <span style={{ color: '#38bdf8', fontWeight: 800 }}>&rarr;</span>}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginTop: '20px' }}>
          <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid #334155' }}>
            <div style={{ color: '#38bdf8', fontWeight: 700, fontSize: '0.9rem' }}>Air-Gapped Boundaries</div>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>
              Zero external network calls, hardened container network isolation, no third-party telemetry.
            </p>
          </div>
          <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid #334155' }}>
            <div style={{ color: '#38bdf8', fontWeight: 700, fontSize: '0.9rem' }}>Local AI Runtime</div>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>
              llama.cpp / quantized local models, local vector similarity on CPU, verifiable SHA-256 weight checksums.
            </p>
          </div>
          <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid #334155' }}>
            <div style={{ color: '#38bdf8', fontWeight: 700, fontSize: '0.9rem' }}>Data Quality Check</div>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px' }}>
              Enforces: "Absence of evidence != evidence of absence if dataset is incomplete."
            </p>
          </div>
        </div>
      </div>
    )
  },
  {
    slideNumber: 3,
    title: 'Supervisory Intelligence: Dual-Engine Architecture',
    subtitle: 'Execution Gaps + Negative Space + Peer Benchmarking',
    content: (
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginTop: '16px' }}>
          <div style={{ padding: '18px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
            <h4 style={{ color: '#fbbf24', fontSize: '1rem', fontWeight: 800, marginBottom: '8px' }}>
              1. Execution-Gap Engine
            </h4>
            <p style={{ fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '8px' }}>
              Detects when operational behavior diverges from promised controls:
            </p>
            <ul style={{ paddingLeft: '18px', fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5 }}>
              <li><strong>Rapid Closures:</strong> 11m median closure for Criticals vs 4.8h peer median.</li>
              <li><strong>Repetitive Narratives:</strong> 31 cases with verbatim identical triage text.</li>
              <li><strong>Unsupervised Escalation:</strong> Critical P1s closed without CISO / NCIIPC notification.</li>
              <li><strong>Unremediated Alerts:</strong> DB-SERVER-07 persistent recurring probes across months.</li>
            </ul>
          </div>

          <div style={{ padding: '18px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
            <h4 style={{ color: '#f87171', fontSize: '1rem', fontWeight: 800, marginBottom: '8px' }}>
              2. Negative-Space Engine
            </h4>
            <p style={{ fontSize: '0.8rem', color: '#cbd5e1', marginBottom: '8px' }}>
              Detects expected evidence that is absent or anomalously suppressed:
            </p>
            <ul style={{ paddingLeft: '18px', fontSize: '0.8rem', color: '#94a3b8', lineHeight: 1.5 }}>
              <li><strong>Monitoring Blind Spots:</strong> Critical SCADA RTU with 0 alerts over 90 days.</li>
              <li><strong>Missing Threat Categories:</strong> Zero privilege escalation logs from domain controllers.</li>
              <li><strong>Workflow Omissions:</strong> Incidents resolved without a single technical artifact.</li>
              <li><strong>Inventory Mismatch:</strong> Live network reality vs paper asset registries.</li>
            </ul>
          </div>
        </div>

        <div style={{ marginTop: '16px', padding: '10px 16px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.8)', border: '1px solid #334155', display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#cbd5e1' }}>
          <span><strong>Peer-Aware Benchmarking:</strong> Normalizes entities against 14 comparable power grid operators.</span>
          <span style={{ color: '#38bdf8' }}>Prevents cross-industry bias</span>
        </div>
      </div>
    )
  },
  {
    slideNumber: 4,
    title: 'Explainability & Empirical Ground-Truth Validation',
    subtitle: '7-Step Evidence Traceability • Defensible Human Decisions',
    content: (
      <div>
        <div style={{ padding: '14px 20px', borderRadius: '10px', background: '#090d16', border: '1px solid #334155', marginTop: '14px', fontSize: '0.8rem', color: '#cbd5e1' }}>
          <div style={{ fontWeight: 700, color: '#38bdf8', marginBottom: '6px' }}>Strict 7-Step Evidence Chain:</div>
          <code>Source Record (A-8821) &rarr; Feature &rarr; Signal &rarr; Analytical Reason &rarr; Finding &rarr; Confidence &rarr; Review Action</code>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginTop: '20px' }}>
          <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.3)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#10b981' }}>96.4%</div>
            <div style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: 600 }}>Signal Recall</div>
            <p style={{ fontSize: '0.7rem', color: '#6ee7b7', marginTop: '4px' }}>vs Senior Examiner Manual Reviews</p>
          </div>

          <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.08)', border: '1px solid rgba(56, 189, 248, 0.3)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#38bdf8' }}>4.2%</div>
            <div style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: 600 }}>False Positive Rate</div>
            <p style={{ fontSize: '0.7rem', color: '#93c5fd', marginTop: '4px' }}>Tightly bounded confidence</p>
          </div>

          <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.3)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#f59e0b' }}>100%</div>
            <div style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: 600 }}>Evidence Traceability</div>
            <p style={{ fontSize: '0.7rem', color: '#fcd34d', marginTop: '4px' }}>Every finding cites exact Case IDs</p>
          </div>

          <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(139, 92, 246, 0.08)', border: '1px solid rgba(139, 92, 246, 0.3)', textAlign: 'center' }}>
            <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#8b5cf6' }}>&lt; 30s</div>
            <div style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: 600 }}>Examiner Workload</div>
            <p style={{ fontSize: '0.7rem', color: '#c4b5fd', marginTop: '4px' }}>vs 3 weeks manual sampling</p>
          </div>
        </div>

        <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '16px', textAlign: 'center' }}>
          Human examiners retain final authority: Accept, Dismiss (with mandatory rationale), Request Clarification, or Escalate.
        </p>
      </div>
    )
  },
  {
    slideNumber: 5,
    title: 'Operational Deployment & National Strategic Impact',
    subtitle: 'Empowering NCIIPC to Supervise Critical Sector Infrastructure at Scale',
    content: (
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px', marginTop: '16px' }}>
          <div style={{ padding: '18px', borderRadius: '12px', background: 'rgba(15, 23, 42, 0.8)', border: '1px solid #334155' }}>
            <h4 style={{ color: '#38bdf8', fontSize: '1rem', fontWeight: 800, marginBottom: '8px' }}>
              Turnkey Offline Deployment
            </h4>
            <ul style={{ paddingLeft: '18px', fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.6 }}>
              <li>Deploys on modern x86_64 workstation or air-gapped on-premise rack.</li>
              <li>Fully self-contained Docker container stack (FastAPI + React + SQLite).</li>
              <li>Local vector search and quantized embeddings with zero external APIs.</li>
              <li>SHA-256 chained audit ledger ensuring legal integrity of all records.</li>
            </ul>
          </div>

          <div style={{ padding: '18px', borderRadius: '12px', background: 'rgba(15, 23, 42, 0.8)', border: '1px solid #334155' }}>
            <h4 style={{ color: '#10b981', fontSize: '1rem', fontWeight: 800, marginBottom: '8px' }}>
              National Cyber Resilience Assurance
            </h4>
            <ul style={{ paddingLeft: '18px', fontSize: '0.8rem', color: '#cbd5e1', lineHeight: 1.6 }}>
              <li>Scales supervisory coverage from spot checks to 100% of submitted data.</li>
              <li>Uncovers hidden blind spots in national power grids, banking, and transit.</li>
              <li>Empowers NCIIPC examiners to focus expert effort where risk is highest.</li>
              <li>Produces defensible, evidence-backed regulatory directives.</li>
            </ul>
          </div>
        </div>

        <div style={{ marginTop: '24px', textAlign: 'center', padding: '16px', borderRadius: '12px', background: 'linear-gradient(90deg, #0284c7 0%, #1e1b4b 100%)', color: '#fff' }}>
          <h4 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
            SAT-SA = Detect &rarr; Explain &rarr; Prioritize &rarr; Verify &rarr; Assure
          </h4>
          <p style={{ fontSize: '0.8rem', color: '#93c5fd', marginTop: '4px' }}>
            National Critical Information Infrastructure Protection Centre (NCIIPC)
          </p>
        </div>
      </div>
    )
  }
];

export const PresentationDeck: React.FC<PresentationDeckProps> = ({ isOpen, onClose }) => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState<number>(0);

  if (!isOpen) return null;

  const slide = SLIDES[currentSlideIndex];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ maxWidth: '980px', padding: '36px', background: '#0b1120', border: '1px solid rgba(56, 189, 248, 0.4)' }}
      >
        
        {/* Header Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #334155', paddingBottom: '16px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Shield size={24} color="#38bdf8" />
            <div>
              <span style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase' }}>
                NCIIPC Technical Presentation (Section 40)
              </span>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#f8fafc' }}>
                Slide {slide.slideNumber} of 5
              </h3>
            </div>
          </div>

          <button 
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
          >
            <X size={22} />
          </button>
        </div>

        {/* Slide Title */}
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#f8fafc' }}>
            {slide.title}
          </h2>
          <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#94a3b8', marginTop: '4px' }}>
            {slide.subtitle}
          </h4>
        </div>

        {/* Slide Body */}
        <div style={{ minHeight: '340px' }}>
          {slide.content}
        </div>

        {/* Presentation Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #334155', paddingTop: '20px', marginTop: '24px' }}>
          <button
            className="btn-secondary"
            onClick={() => setCurrentSlideIndex(Math.max(0, currentSlideIndex - 1))}
            disabled={currentSlideIndex === 0}
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          >
            <ChevronLeft size={16} />
            <span>Previous Slide</span>
          </button>

          <div style={{ display: 'flex', gap: '8px' }}>
            {SLIDES.map((s, idx) => (
              <button
                key={s.slideNumber}
                onClick={() => setCurrentSlideIndex(idx)}
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: currentSlideIndex === idx ? '#0284c7' : 'rgba(30, 41, 59, 0.7)',
                  color: currentSlideIndex === idx ? '#fff' : '#94a3b8',
                  border: currentSlideIndex === idx ? '1px solid #38bdf8' : '1px solid #334155',
                  fontWeight: 700,
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
              >
                {s.slideNumber}
              </button>
            ))}
          </div>

          <button
            className="btn-primary"
            onClick={() => setCurrentSlideIndex(Math.min(SLIDES.length - 1, currentSlideIndex + 1))}
            disabled={currentSlideIndex === SLIDES.length - 1}
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          >
            <span>Next Slide</span>
            <ChevronRight size={16} />
          </button>
        </div>

      </div>
    </div>
  );
};
