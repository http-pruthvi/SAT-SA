import React, { useState } from 'react';
import { SupervisoryFinding } from '../types';
import { Clock, Copy, AlertOctagon, Repeat, ExternalLink, ShieldAlert, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';

interface ExecutionGapViewProps {
  entity: any;
  onOpenFinding: (finding: SupervisoryFinding) => void;
}

export const ExecutionGapView: React.FC<ExecutionGapViewProps> = ({
  entity,
  onOpenFinding
}) => {
  const [expandedSection, setExpandedSection] = useState<string | null>('rapid');

  if (!entity) return null;

  const gaps = entity.execution_gap_details || {};
  const findings: SupervisoryFinding[] = entity.findings || [];

  const rapidFinding = findings.find(f => f.finding_id === 'SAT-EXE-00421');
  const repFinding = findings.find(f => f.finding_id === 'SAT-EXE-00422');
  const escFinding = findings.find(f => f.finding_id === 'SAT-EXE-00423');
  const remFinding = findings.find(f => f.finding_id === 'SAT-EXE-00424');

  return (
    <div style={{ padding: '0 24px 32px 24px' }}>
      
      {/* Intro Banner */}
      <div className="glass-panel" style={{ padding: '20px 24px', marginBottom: '24px', borderLeft: '4px solid #f59e0b' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc' }}>
          Execution-Gap Intelligence Engine
        </h3>
        <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '4px', maxWidth: '900px' }}>
          Execution gaps occur when documented controls, KPI metrics, or audit certifications appear adequate, 
          yet underlying operational records reveal superficial triaging, boilerplate compliance, or bypassed governance.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Gap 1: Rapid Closure Anomaly */}
        <div className="glass-panel" style={{ padding: '24px', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}>
                <Clock size={24} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="mono" style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 700 }}>SAT-EXE-00421</span>
                  <span className="badge badge-critical">Critical Execution Gap</span>
                </div>
                <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '4px', color: '#f8fafc' }}>
                  Critical Incident Rapid Closure Anomaly (SLA Gaming)
                </h4>
                <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px', maxWidth: '750px' }}>
                  {gaps.rapid_closure?.critical_cases_count || 47} Critical / P1 cases closed with median duration of{' '}
                  <strong style={{ color: '#ef4444' }}>{gaps.rapid_closure?.median_closure_minutes || 11} minutes</strong> (Peer benchmark median:{' '}
                  <strong style={{ color: '#4ade80' }}>{gaps.rapid_closure?.peer_median_hours || 4.8} hours</strong>).
                </p>
              </div>
            </div>

            {rapidFinding && (
              <button 
                id="btn-inspect-rapid-closure"
                className="btn-danger" 
                onClick={() => onOpenFinding(rapidFinding)}
                style={{ fontSize: '0.85rem' }}
              >
                <span>Drill Down Finding</span>
                <ExternalLink size={15} />
              </button>
            )}
          </div>

          {/* Metric Comparison Visual */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginTop: '18px' }}>
            <div style={{ padding: '14px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.25)' }}>
              <span style={{ fontSize: '0.75rem', color: '#fca5a5', textTransform: 'uppercase', fontWeight: 700 }}>Observed CSE-017 Median</span>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#ef4444', marginTop: '4px' }}>
                11.0 <span style={{ fontSize: '0.9rem' }}>Minutes</span>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#fca5a5' }}>47 Critical Cases</span>
            </div>

            <div style={{ padding: '14px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
              <span style={{ fontSize: '0.75rem', color: '#6ee7b7', textTransform: 'uppercase', fontWeight: 700 }}>Comparable Peer Median</span>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#10b981', marginTop: '4px' }}>
                4.8 <span style={{ fontSize: '0.9rem' }}>Hours (288m)</span>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#6ee7b7' }}>Power Grid Cohort A</span>
            </div>

            <div style={{ padding: '14px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Deviation Factor</span>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: '#f59e0b', marginTop: '4px' }}>
                26.1x <span style={{ fontSize: '0.9rem' }}>Faster</span>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Forensically unviable</span>
            </div>
          </div>
        </div>

        {/* Gap 2: Repetitive Investigation Narratives */}
        <div className="glass-panel" style={{ padding: '24px', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
                <Copy size={24} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="mono" style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 700 }}>SAT-EXE-00422</span>
                  <span className="badge badge-high">Checklist Compliance</span>
                </div>
                <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '4px', color: '#f8fafc' }}>
                  Repetitive Boilerplate Investigation Narratives
                </h4>
                <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px', maxWidth: '750px' }}>
                  Text similarity clustering identified that <strong>31 of 47 critical cases</strong> contain verbatim 
                  identical triage notes across different analyst shifts and alert categories.
                </p>
              </div>
            </div>

            {repFinding && (
              <button 
                id="btn-inspect-repetitive-narratives"
                className="btn-secondary" 
                onClick={() => onOpenFinding(repFinding)}
                style={{ fontSize: '0.85rem' }}
              >
                <span>Drill Down Finding</span>
                <ExternalLink size={15} />
              </button>
            )}
          </div>

          {/* Boilerplate text exemplar */}
          <div style={{ marginTop: '16px', padding: '14px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.8)', border: '1px dashed #475569' }}>
            <span style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: 700, textTransform: 'uppercase' }}>
              Detected Template Cluster Exemplar (Cosine Similarity &ge; 0.95):
            </span>
            <p className="mono" style={{ fontSize: '0.85rem', color: '#f8fafc', marginTop: '6px', fontStyle: 'italic' }}>
              "Alert investigated and found no malicious activity."
            </p>
            <div style={{ display: 'flex', gap: '10px', marginTop: '8px', fontSize: '0.75rem', color: '#94a3b8' }}>
              <span>Present in cases: C-1021, C-1044, C-1088, C-1117, C-1125...</span>
              <span>• Investigators: Analyst_A, Analyst_B</span>
            </div>
          </div>
        </div>

        {/* Gap 3: Critical Alerts Closed Without Escalation */}
        <div className="glass-panel" style={{ padding: '24px', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(139, 92, 246, 0.15)', color: '#8b5cf6' }}>
                <AlertOctagon size={24} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="mono" style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 700 }}>SAT-EXE-00423</span>
                  <span className="badge badge-critical">Governance Deficit</span>
                </div>
                <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '4px', color: '#f8fafc' }}>
                  Critical Alerts Closed Without Expected Escalation
                </h4>
                <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px', maxWidth: '750px' }}>
                  High-severity incidents handled in operational isolation without required regulatory or executive notifications:
                  <strong> Severity = Critical + Escalation Expected = Yes + Escalation Record = Missing</strong>.
                </p>
              </div>
            </div>

            {escFinding && (
              <button 
                id="btn-inspect-unsupervised-escalation"
                className="btn-danger" 
                onClick={() => onOpenFinding(escFinding)}
                style={{ fontSize: '0.85rem' }}
              >
                <span>Drill Down Finding</span>
                <ExternalLink size={15} />
              </button>
            )}
          </div>

          <div style={{ marginTop: '16px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['C-1021', 'C-1044', 'C-1088', 'C-1117'].map((cid) => (
              <div key={cid} style={{ padding: '6px 12px', borderRadius: '6px', background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.3)', fontSize: '0.8rem', color: '#c4b5fd' }}>
                <strong>{cid}</strong>: P1 Critical • Zero Escalation Logs
              </div>
            ))}
          </div>
        </div>

        {/* Gap 4: Repeated Alerts Without Remediation */}
        <div className="glass-panel" style={{ padding: '24px', border: '1px solid rgba(236, 72, 153, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(236, 72, 153, 0.15)', color: '#ec4899' }}>
                <Repeat size={24} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="mono" style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 700 }}>SAT-EXE-00424</span>
                  <span className="badge badge-high">Unresolved Threat</span>
                </div>
                <h4 style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '4px', color: '#f8fafc' }}>
                  Chronic Recurring Alerts Without Root-Cause Remediation
                </h4>
                <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px', maxWidth: '750px' }}>
                  <strong>DB-SERVER-07 (Core Grid Telemetry Store)</strong> produced 114 security alerts across 4 months 
                  without documented root-cause isolation or patch execution.
                </p>
              </div>
            </div>

            {remFinding && (
              <button 
                id="btn-inspect-unremediated-alerts"
                className="btn-secondary" 
                onClick={() => onOpenFinding(remFinding)}
                style={{ fontSize: '0.85rem' }}
              >
                <span>Drill Down Finding</span>
                <ExternalLink size={15} />
              </button>
            )}
          </div>

          <div style={{ marginTop: '16px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {[
              { month: 'January', count: 21 },
              { month: 'February', count: 28 },
              { month: 'March', count: 34 },
              { month: 'April', count: 31 },
            ].map(m => (
              <div key={m.month} style={{ padding: '10px 16px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #334155' }}>
                <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{m.month}</span>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f472b6', marginTop: '2px' }}>
                  {m.count} Alerts
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
