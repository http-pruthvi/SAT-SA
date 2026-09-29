import React from 'react';
import { Shield, Printer, Download, CheckCircle, AlertTriangle, FileText, Lock, X } from 'lucide-react';

interface SupervisoryReportViewProps {
  entity: any;
  isOpen: boolean;
  onClose: () => void;
}

export const SupervisoryReportView: React.FC<SupervisoryReportViewProps> = ({
  entity,
  isOpen,
  onClose
}) => {
  if (!isOpen || !entity) return null;

  const findings = entity.findings || [];
  const att = entity.attention_indicator;
  const dq = entity.data_quality;
  const pb = entity.peer_benchmark;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        onClick={(e) => e.stopPropagation()} 
        style={{ maxWidth: '960px', padding: '36px', background: '#090d16', border: '1px solid #475569' }}
      >
        
        {/* Printable Action Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid #334155', paddingBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileText size={20} color="#38bdf8" />
            <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f8fafc' }}>
              NCIIPC Official Supervisory Dossier
            </span>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              id="btn-print-dossier"
              className="btn-primary" 
              onClick={handlePrint}
              style={{ fontSize: '0.8rem', padding: '6px 14px' }}
            >
              <Printer size={15} />
              <span>Print / Export PDF</span>
            </button>
            <button 
              onClick={onClose}
              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Official Report Header */}
        <div style={{ textAlign: 'center', paddingBottom: '20px', borderBottom: '2px solid #38bdf8', marginBottom: '24px' }}>
          <div style={{ display: 'inline-flex', padding: '8px', borderRadius: '50%', background: 'rgba(56, 189, 248, 0.1)', marginBottom: '8px' }}>
            <Shield size={32} color="#38bdf8" />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 900, color: '#f8fafc', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            National Critical Information Infrastructure Protection Centre
          </h2>
          <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#38bdf8', marginTop: '4px' }}>
            Supervisory Assessment Report (SAT-SA Operational Evaluation)
          </h3>
          <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '4px' }}>
            Classification: RESTRICTED / SUPERVISORY WORK-PRODUCT • Air-Gapped Verification Engine
          </p>
        </div>

        {/* Section 1: Executive Profile */}
        <div style={{ marginBottom: '24px' }}>
          <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#f8fafc', marginBottom: '10px', textTransform: 'uppercase', borderBottom: '1px solid #1e293b', paddingBottom: '4px' }}>
            1. Entity Identification & Submission Scope
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', fontSize: '0.85rem' }}>
            <div><span style={{ color: '#94a3b8' }}>Critical Sector Entity:</span> <strong style={{ color: '#fff' }}>{entity.name}</strong></div>
            <div><span style={{ color: '#94a3b8' }}>Entity Identifier:</span> <strong className="mono" style={{ color: '#38bdf8' }}>{entity.cse_id}</strong></div>
            <div><span style={{ color: '#94a3b8' }}>Critical Sector:</span> <strong style={{ color: '#fff' }}>{entity.sector}</strong></div>
            <div><span style={{ color: '#94a3b8' }}>Evaluation Period:</span> <strong style={{ color: '#fff' }}>{entity.submission_period}</strong></div>
            <div><span style={{ color: '#94a3b8' }}>Simulated Data Volume:</span> <strong style={{ color: '#fff' }}>{(entity.simulated_scale.total_alerts / 1000000).toFixed(1)}M Alerts / {entity.simulated_scale.total_cases.toLocaleString()} Cases</strong></div>
            <div><span style={{ color: '#94a3b8' }}>Comparable Peer Cohort:</span> <strong style={{ color: '#38bdf8' }}>{entity.peer_cohort}</strong></div>
          </div>
        </div>

        {/* Section 2: Executive Summary & Indicators */}
        <div style={{ marginBottom: '24px' }}>
          <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#f8fafc', marginBottom: '10px', textTransform: 'uppercase', borderBottom: '1px solid #1e293b', paddingBottom: '4px' }}>
            2. Supervisory Attention Indicators & Data Quality
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '14px' }}>
            <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid #334155' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Composite Attention Indicator</span>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#ef4444', marginTop: '2px' }}>
                {att.total_score} <span style={{ fontSize: '0.85rem', color: '#64748b' }}>/ 100</span>
              </div>
              <span style={{ fontSize: '0.7rem', color: '#fca5a5' }}>Substantial Scrutiny Required</span>
            </div>
            <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid #334155' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Evidence Confidence</span>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#10b981', marginTop: '2px' }}>
                {att.evidence_confidence}%
              </div>
              <span style={{ fontSize: '0.7rem', color: '#6ee7b7' }}>High Record Traceability</span>
            </div>
            <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid #334155' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Data Quality Index</span>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#38bdf8', marginTop: '2px' }}>
                {dq.overall_quality_score}%
              </div>
              <span style={{ fontSize: '0.7rem', color: '#93c5fd' }}>Completeness: {dq.completeness_score}%</span>
            </div>
          </div>
        </div>

        {/* Section 3: Key Operational Findings */}
        <div style={{ marginBottom: '24px' }}>
          <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#f8fafc', marginBottom: '10px', textTransform: 'uppercase', borderBottom: '1px solid #1e293b', paddingBottom: '4px' }}>
            3. Detailed Supervisory Findings & Citations
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {findings.map((f: any) => (
              <div key={f.finding_id} style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #334155' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="mono" style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 800 }}>
                    {f.finding_id} • {f.category} ({f.severity})
                  </span>
                  <span className="badge badge-med">Score: {f.priority_score}</span>
                </div>
                <h5 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', marginTop: '4px' }}>
                  {f.signal_title}
                </h5>
                <p style={{ fontSize: '0.8rem', color: '#cbd5e1', marginTop: '4px' }}>
                  {f.observed_evidence}
                </p>
                <div style={{ marginTop: '6px', fontSize: '0.75rem', color: '#94a3b8' }}>
                  <strong>Citations:</strong> Cases: {f.supporting_cases.slice(0, 5).join(', ') || 'N/A'} • Affected Assets: {f.supporting_assets.join(', ') || 'General'}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Examiner Signature Block */}
        <div style={{ marginTop: '30px', paddingTop: '20px', borderTop: '2px dashed #475569', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              SAT-SA Supervisory System Hash: <code style={{ color: '#38bdf8' }}>e3b0c44298fc1c149afbf4c8996fb924</code>
            </p>
            <p style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Document Generated: {new Date().toISOString()} • NCIIPC Air-Gapped Workstation
            </p>
          </div>
          <div style={{ textAlign: 'center', width: '220px', borderTop: '1px solid #94a3b8', paddingTop: '6px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f8fafc' }}>NCIIPC Lead Examiner</span>
            <p style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Supervisory Assessment Directorate</p>
          </div>
        </div>

      </div>
    </div>
  );
};
