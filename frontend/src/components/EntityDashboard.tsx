import React, { useState } from 'react';
import { SupervisoryAttentionIndicator, DataQualityReport, SupervisoryFinding } from '../types';
import { Shield, AlertCircle, FileCheck, CheckCircle2, ChevronRight, Activity, ArrowUpRight, Search } from 'lucide-react';

interface EntityDashboardProps {
  entity: any;
  onNavigateTab: (tabId: string) => void;
  onOpenFinding: (finding: SupervisoryFinding) => void;
}

export const EntityDashboard: React.FC<EntityDashboardProps> = ({
  entity,
  onNavigateTab,
  onOpenFinding
}) => {
  const [selectedDimension, setSelectedDimension] = useState<string | null>(null);

  if (!entity) return null;

  const att: SupervisoryAttentionIndicator = entity.attention_indicator;
  const dq: DataQualityReport = entity.data_quality;
  const findings: SupervisoryFinding[] = entity.findings || [];

  const dimensions = [
    { key: 'detection', name: 'Detection & Coverage', score: att.detection_score, max: 25, color: '#ef4444', tab: 'negative_space' },
    { key: 'investigation', name: 'Investigation Depth', score: att.investigation_score, max: 25, color: '#f59e0b', tab: 'execution_gap' },
    { key: 'escalation', name: 'Escalation & Governance', score: att.escalation_score, max: 20, color: '#8b5cf6', tab: 'execution_gap' },
    { key: 'incident_response', name: 'Incident Response & Remediation', score: att.incident_response_score, max: 15, color: '#ec4899', tab: 'execution_gap' },
    { key: 'security_operations', name: 'SecOps Consistency', score: att.security_operations_score, max: 10, color: '#06b6d4', tab: 'negative_space' },
    { key: 'governance', name: 'Supervisory Governance', score: att.governance_score, max: 5, color: '#3b82f6', tab: 'execution_gap' },
  ];

  return (
    <div style={{ padding: '0 24px 32px 24px' }}>
      
      {/* Entity Profile Header Banner */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="mono" style={{ padding: '3px 8px', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', fontWeight: 700, fontSize: '0.85rem' }}>
                {entity.cse_id}
              </span>
              <span className="badge badge-med">{entity.sector}</span>
              <span className="badge badge-success">Period: {entity.submission_period}</span>
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginTop: '8px', color: '#f8fafc' }}>
              {entity.name}
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px' }}>
              Peer Benchmark Cohort: <strong style={{ color: '#cbd5e1' }}>{entity.peer_cohort}</strong> • Simulated Operational Footprint: <strong>{(entity.simulated_scale.total_alerts / 1000000).toFixed(1)}M Alerts</strong> / <strong>{entity.simulated_scale.total_cases.toLocaleString()} Cases</strong>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button 
              id="btn-nav-peer-benchmark"
              className="btn-secondary"
              onClick={() => onNavigateTab('peer_benchmark')}
              style={{ fontSize: '0.85rem' }}
            >
              <span>Peer Cohort Comparison</span>
              <ArrowUpRight size={15} />
            </button>
            <button 
              id="btn-nav-review-queue"
              className="btn-primary"
              onClick={() => onNavigateTab('review_queue')}
              style={{ fontSize: '0.85rem' }}
            >
              <span>Examine Review Queue ({entity.review_queue?.length || 0})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Attention Indicator (Left) & Data Quality (Right) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px', marginBottom: '28px' }}>
        
        {/* Decomposable Supervisory Attention Indicator Card */}
        <div className="glass-panel" style={{ padding: '24px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#f8fafc', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Supervisory Attention Indicator
              </h3>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Decomposable multidimensional supervisory risk index
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.9rem', fontWeight: 900, color: att.total_score >= 60 ? '#ef4444' : '#38bdf8' }}>
                {att.total_score} <span style={{ fontSize: '0.9rem', color: '#64748b' }}>/ 100</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: 600 }}>
                Evidence Confidence: {att.evidence_confidence}%
              </div>
            </div>
          </div>

          {/* Interactive Dimensions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '16px' }}>
            {dimensions.map((dim) => {
              const pct = (dim.score / dim.max) * 100;
              const isSelected = selectedDimension === dim.key;
              const drillInfo = att.dimension_drilldowns?.[dim.key];

              return (
                <div 
                  key={dim.key}
                  id={`dim-card-${dim.key}`}
                  onClick={() => setSelectedDimension(isSelected ? null : dim.key)}
                  style={{
                    padding: '12px 14px',
                    borderRadius: '10px',
                    background: isSelected ? 'rgba(30, 41, 59, 0.9)' : 'rgba(15, 23, 42, 0.6)',
                    border: isSelected ? `1px solid ${dim.color}` : '1px solid rgba(51, 65, 85, 0.4)',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f1f5f9' }}>
                      {dim.name}
                    </span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: dim.color }}>
                      {dim.score} <span style={{ fontSize: '0.75rem', color: '#64748b' }}>/ {dim.max}</span>
                    </span>
                  </div>

                  <div style={{ width: '100%', height: '6px', borderRadius: '3px', background: '#1e293b', overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: dim.color, borderRadius: '3px' }} />
                  </div>

                  {/* Dimension drilldown details */}
                  {isSelected && drillInfo && (
                    <div style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed #334155', animation: 'modal-appear 0.2s' }}>
                      <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '6px', fontWeight: 600 }}>
                        Key Drivers Flagged in Operational Telemetry:
                      </p>
                      <ul style={{ paddingLeft: '18px', fontSize: '0.75rem', color: '#cbd5e1' }}>
                        {drillInfo.reasons.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                      <button 
                        className="btn-secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigateTab(dim.tab);
                        }}
                        style={{ marginTop: '10px', fontSize: '0.75rem', padding: '4px 10px' }}
                      >
                        <span>Inspect in {dim.tab === 'execution_gap' ? 'Execution Gaps' : 'Negative Space'}</span>
                        <ChevronRight size={13} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <p style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '16px', textAlign: 'center' }}>
            Click any dimension above to inspect supporting signals and records
          </p>
        </div>

        {/* Data Quality & Validation Engine Card */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#f8fafc', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Data Quality Evaluation
              </h3>
              <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Validating dataset integrity prior to supervisory inference
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '1.9rem', fontWeight: 900, color: dq.overall_quality_score >= 90 ? '#10b981' : '#f59e0b' }}>
                {dq.overall_quality_score}%
              </div>
              <span className="badge badge-success">Sufficient for Audit</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginTop: '18px' }}>
            <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Completeness</span>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc', marginTop: '4px' }}>
                {dq.completeness_score}%
              </div>
              <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Mandatory fields verified</span>
            </div>

            <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Schema Validity</span>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc', marginTop: '4px' }}>
                {dq.schema_validity_score}%
              </div>
              <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Canonical schema conform</span>
            </div>

            <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Duplicate Record Rate</span>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc', marginTop: '4px' }}>
                {dq.duplicate_rate}%
              </div>
              <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Within 5% threshold</span>
            </div>

            <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Timestamp Integrity</span>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc', marginTop: '4px' }}>
                {dq.timestamp_integrity}%
              </div>
              <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Strict chronological order</span>
            </div>
          </div>

          {/* Validation Rule Alert */}
          <div style={{ marginTop: '18px', padding: '12px', borderRadius: '8px', background: 'rgba(56, 189, 248, 0.08)', border: '1px solid rgba(56, 189, 248, 0.25)' }}>
            <p style={{ fontSize: '0.75rem', color: '#38bdf8', margin: 0, lineHeight: 1.5 }}>
              <strong>Supervisory Safeguard Enforced:</strong> <em>"Absence of evidence must not automatically be interpreted as evidence of absence when the underlying dataset itself is incomplete."</em>
            </p>
          </div>
        </div>

      </div>

      {/* Generated Findings List for this Entity */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#f8fafc' }}>
              Supervisory Findings & Evidence-Backed Signals ({findings.length})
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
              Click any finding to inspect the 7-step evidence traceability chain
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {findings.map((f) => {
            const isCritical = f.severity === 'Critical';
            return (
              <div
                key={f.finding_id}
                id={`finding-card-${f.finding_id}`}
                onClick={() => onOpenFinding(f)}
                style={{
                  padding: '16px 20px',
                  borderRadius: '10px',
                  background: 'rgba(15, 23, 42, 0.8)',
                  border: isCritical ? '1px solid rgba(239, 68, 68, 0.3)' : '1px solid #1e293b',
                  cursor: 'pointer',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'all 0.2s'
                }}
                className="glass-panel-hover"
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                    <span className="mono" style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 700 }}>
                      {f.finding_id}
                    </span>
                    <span className={isCritical ? 'badge badge-critical' : 'badge badge-high'}>
                      {f.category}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>• {f.subcategory}</span>
                    <span className="badge badge-med">Score: {f.priority_score}</span>
                  </div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc' }}>
                    {f.signal_title}
                  </h4>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px', maxWidth: '850px' }}>
                    {f.observed_evidence}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4ade80' }}>
                      {f.confidence}% Conf.
                    </div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      {f.status}
                    </span>
                  </div>
                  <ChevronRight size={18} color="#64748b" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
