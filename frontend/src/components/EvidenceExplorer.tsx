import React, { useState } from 'react';
import { SupervisoryFinding } from '../types';
import { GitCommit, Layers, Database, Shield, FileText, CheckCircle, ArrowRight, Activity, Network } from 'lucide-react';

interface EvidenceExplorerProps {
  entity: any;
  selectedFinding?: SupervisoryFinding | null;
  onOpenFinding: (finding: SupervisoryFinding) => void;
  onOpenDispositionModal: (finding: SupervisoryFinding) => void;
}

export const EvidenceExplorer: React.FC<EvidenceExplorerProps> = ({
  entity,
  selectedFinding: initialFinding,
  onOpenFinding,
  onOpenDispositionModal
}) => {
  if (!entity) return null;

  const findings: SupervisoryFinding[] = entity.findings || [];
  const [activeFinding, setActiveFinding] = useState<SupervisoryFinding>(
    initialFinding || findings[0] || null
  );
  const [viewMode, setViewMode] = useState<'chain' | 'graph'>('chain');

  if (!activeFinding) return <div>No findings available</div>;

  const chain = activeFinding.evidence_chain || [];

  return (
    <div style={{ padding: '0 24px 32px 24px' }}>
      
      {/* Top Selector Bar */}
      <div className="glass-panel" style={{ padding: '16px 20px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600 }}>Active Finding:</span>
          <select
            id="select-active-finding"
            value={activeFinding.finding_id}
            onChange={(e) => {
              const f = findings.find(x => x.finding_id === e.target.value);
              if (f) setActiveFinding(f);
            }}
            style={{
              background: '#0f172a',
              color: '#f8fafc',
              border: '1px solid #334155',
              borderRadius: '8px',
              padding: '6px 14px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            {findings.map(f => (
              <option key={f.finding_id} value={f.finding_id}>
                [{f.finding_id}] {f.signal_title} ({f.severity})
              </option>
            ))}
          </select>
        </div>

        {/* View Toggle */}
        <div style={{ display: 'flex', gap: '6px', background: '#0f172a', padding: '4px', borderRadius: '8px', border: '1px solid #1e293b' }}>
          <button
            id="btn-view-chain"
            className={viewMode === 'chain' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setViewMode('chain')}
            style={{ padding: '4px 12px', fontSize: '0.8rem' }}
          >
            <GitCommit size={14} />
            <span>7-Step Traceability Chain</span>
          </button>
          <button
            id="btn-view-graph"
            className={viewMode === 'graph' ? 'btn-primary' : 'btn-secondary'}
            onClick={() => setViewMode('graph')}
            style={{ padding: '4px 12px', fontSize: '0.8rem' }}
          >
            <Network size={14} />
            <span>Graph Analytics Topology</span>
          </button>
        </div>
      </div>

      {/* Main Finding Overview Card */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px', borderLeft: '4px solid #38bdf8' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="mono" style={{ fontSize: '0.85rem', color: '#38bdf8', fontWeight: 800 }}>
                {activeFinding.finding_id}
              </span>
              <span className={activeFinding.severity === 'Critical' ? 'badge badge-critical' : 'badge badge-high'}>
                {activeFinding.category} • {activeFinding.subcategory}
              </span>
              <span className="badge badge-med">Confidence: {activeFinding.confidence}%</span>
              <span className="badge badge-success">Review Score: {activeFinding.priority_score} / 100</span>
            </div>

            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: '8px', color: '#f8fafc' }}>
              {activeFinding.signal_title}
            </h3>

            <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '6px', maxWidth: '850px', lineHeight: 1.5 }}>
              {activeFinding.observed_evidence}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
            <button
              id="btn-take-disposition"
              className="btn-danger"
              onClick={() => onOpenDispositionModal(activeFinding)}
              style={{ fontSize: '0.85rem' }}
            >
              <span>Record Examiner Disposition</span>
              <ArrowRight size={15} />
            </button>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              Status: <strong style={{ color: '#f8fafc' }}>{activeFinding.status}</strong>
            </span>
          </div>
        </div>

        {/* Citation Box matching Section 19 */}
        <div style={{ marginTop: '18px', padding: '14px', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid #334155' }}>
          <h4 style={{ fontSize: '0.8rem', color: '#38bdf8', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.04em', marginBottom: '8px' }}>
            Traceable Supporting Records (Evidence Citations)
          </h4>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', fontSize: '0.8rem' }}>
            <div>
              <span style={{ color: '#94a3b8' }}>Supporting Cases: </span>
              <strong style={{ color: '#f8fafc' }}>
                {activeFinding.supporting_cases.length > 0 ? activeFinding.supporting_cases.join(', ') : 'N/A (Asset Inventory Signal)'}
              </strong>
            </div>
            <div>
              <span style={{ color: '#94a3b8' }}>Supporting Alerts: </span>
              <strong style={{ color: '#f8fafc' }}>
                {activeFinding.supporting_alerts.length > 0 ? activeFinding.supporting_alerts.slice(0, 6).join(', ') : 'N/A'}
              </strong>
            </div>
            {activeFinding.supporting_assets.length > 0 && (
              <div>
                <span style={{ color: '#94a3b8' }}>Affected Assets: </span>
                <strong style={{ color: '#ef4444' }}>
                  {activeFinding.supporting_assets.join(', ')}
                </strong>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* VIEW 1: 7-STEP TRACEABILITY CHAIN */}
      {viewMode === 'chain' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#f8fafc', marginBottom: '4px' }}>
            7-Step Evidence Traceability Chain
          </h4>
          <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '24px' }}>
            Source Record &rarr; Derived Feature &rarr; Detected Signal &rarr; Analytical Reason &rarr; Supervisory Finding &rarr; Confidence &rarr; Review Action
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative' }}>
            {[
              {
                step: '1. Source Records Ingested',
                desc: `Ingested ${activeFinding.supporting_cases.length} cases and related operational alerts from ${entity.cse_id} submission.`,
                detail: `Record IDs: ${activeFinding.supporting_cases.slice(0, 5).join(', ') || activeFinding.supporting_assets.join(', ')}`,
                color: '#38bdf8'
              },
              {
                step: '2. Derived Analytical Feature',
                desc: 'Computed median duration, text cosine similarity vectors, and asset telemetry frequency.',
                detail: activeFinding.investigation_duration_median 
                  ? `Observed Median: ${activeFinding.investigation_duration_median} (Peer Median: ${activeFinding.peer_benchmark_median})`
                  : activeFinding.narrative_similarity_ratio 
                  ? `Repetitive Ratio: ${activeFinding.narrative_similarity_ratio}`
                  : `Observed Activity: 0 alerts across 90 days`,
                color: '#f59e0b'
              },
              {
                step: '3. Detected Operational Signal',
                desc: activeFinding.signal_title,
                detail: `Category: ${activeFinding.category} / ${activeFinding.subcategory}`,
                color: '#ef4444'
              },
              {
                step: '4. Analytical Reason & Normative Standard',
                desc: 'Evaluated against NCIIPC supervisory thresholds and comparable sector peer cohort bounds.',
                detail: 'Deviation significantly exceeds interquartile bounds; indicates SLA gaming, boilerplate compliance, or monitoring omission.',
                color: '#8b5cf6'
              },
              {
                step: '5. Supervisory Finding Synthesized',
                desc: `Finding ${activeFinding.finding_id} generated and bound to entity profile.`,
                detail: activeFinding.observed_evidence,
                color: '#ec4899'
              },
              {
                step: '6. Evidence Confidence & Quality Weighting',
                desc: `Confidence evaluated at ${activeFinding.confidence}% based on 96% submission completeness and verified record hashes.`,
                detail: `Priority Score: ${activeFinding.priority_score} / 100`,
                color: '#10b981'
              },
              {
                step: '7. Recommended Human Supervisory Action',
                desc: activeFinding.recommended_examiner_action,
                detail: 'Requires Human Examiner disposition before any supervisory measure is formalized.',
                color: '#06b6d4'
              }
            ].map((item, index) => (
              <div 
                key={index}
                style={{
                  display: 'flex',
                  gap: '16px',
                  alignItems: 'flex-start',
                  padding: '14px 18px',
                  borderRadius: '10px',
                  background: 'rgba(15, 23, 42, 0.6)',
                  border: `1px solid rgba(51, 65, 85, 0.4)`,
                  borderLeft: `4px solid ${item.color}`
                }}
              >
                <div style={{ 
                  width: '28px', 
                  height: '28px', 
                  borderRadius: '50%', 
                  background: `${item.color}20`, 
                  border: `1px solid ${item.color}`, 
                  color: item.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '0.8rem',
                  flexShrink: 0
                }}>
                  {index + 1}
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f8fafc' }}>
                    {item.step}
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#cbd5e1', marginTop: '2px' }}>
                    {item.desc}
                  </p>
                  <p className="mono" style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '4px' }}>
                    &gt; {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 2: GRAPH ANALYTICS TOPOLOGY */}
      {viewMode === 'graph' && (
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#f8fafc' }}>
                Entity Relational Graph Topology
              </h4>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                Tracing entity relationships: CSE &rarr; Assets &rarr; Alerts &rarr; Cases &rarr; Investigations &rarr; Escalations
              </p>
            </div>
            <span className="badge badge-med">NetworkX Local Topology</span>
          </div>

          {/* Interactive SVG Node-Link Diagram */}
          <div style={{ 
            height: '420px', 
            background: '#090d16', 
            borderRadius: '12px', 
            border: '1px solid #1e293b', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <svg width="100%" height="100%" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid meet">
              <defs>
                <linearGradient id="cyanLine" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.4" />
                </linearGradient>
                <linearGradient id="redLine" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity="0.8" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.4" />
                </linearGradient>
              </defs>

              {/* Connecting Lines */}
              {/* CSE to Assets */}
              <line x1="80" y1="200" x2="220" y2="100" stroke="url(#cyanLine)" strokeWidth="2" strokeDasharray="4 2" />
              <line x1="80" y1="200" x2="220" y2="200" stroke="url(#redLine)" strokeWidth="2" />
              <line x1="80" y1="200" x2="220" y2="300" stroke="url(#cyanLine)" strokeWidth="2" strokeDasharray="4 2" />

              {/* Assets to Alerts */}
              <line x1="220" y1="100" x2="380" y2="100" stroke="#334155" strokeWidth="2" />
              <line x1="220" y1="200" x2="380" y2="170" stroke="#ef4444" strokeWidth="2" />
              <line x1="220" y1="200" x2="380" y2="230" stroke="#ef4444" strokeWidth="2" />

              {/* Alerts to Cases */}
              <line x1="380" y1="170" x2="520" y2="180" stroke="#ef4444" strokeWidth="2" />
              <line x1="380" y1="230" x2="520" y2="220" stroke="#ef4444" strokeWidth="2" />

              {/* Cases to Investigations & Escalations */}
              <line x1="520" y1="180" x2="680" y2="140" stroke="#f59e0b" strokeWidth="2" />
              <line x1="520" y1="180" x2="680" y2="220" stroke="#64748b" strokeWidth="2" strokeDasharray="3 3" />
              <line x1="520" y1="220" x2="680" y2="280" stroke="#f59e0b" strokeWidth="2" />

              {/* NODES */}
              {/* Node 1: CSE */}
              <g transform="translate(80, 200)">
                <circle r="36" fill="#0284c7" stroke="#38bdf8" strokeWidth="3" />
                <text textAnchor="middle" dy="-4" fill="#fff" fontSize="11" fontWeight="bold">CSE-017</text>
                <text textAnchor="middle" dy="12" fill="#93c5fd" fontSize="9">Power Grid</text>
              </g>

              {/* Node 2: Assets */}
              <g transform="translate(220, 100)">
                <rect x="-45" y="-18" width="90" height="36" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                <text textAnchor="middle" dy="4" fill="#f8fafc" fontSize="10">AD-ROOT-DC</text>
              </g>
              <g transform="translate(220, 200)">
                <rect x="-45" y="-18" width="90" height="36" rx="6" fill="#1e1b4b" stroke="#ef4444" strokeWidth="2" />
                <text textAnchor="middle" dy="-2" fill="#fca5a5" fontSize="9" fontWeight="bold">DB-SERVER-07</text>
                <text textAnchor="middle" dy="10" fill="#f87171" fontSize="8">114 Alerts</text>
              </g>
              <g transform="translate(220, 300)">
                <rect x="-50" y="-18" width="100" height="36" rx="6" fill="#18181b" stroke="#71717a" strokeWidth="2" strokeDasharray="4 2" />
                <text textAnchor="middle" dy="-2" fill="#cbd5e1" fontSize="9">SCADA-RTU-01</text>
                <text textAnchor="middle" dy="10" fill="#ef4444" fontSize="8">0 Alerts (Blind)</text>
              </g>

              {/* Node 3: Alerts */}
              <g transform="translate(380, 170)">
                <circle r="18" fill="#7f1d1d" stroke="#ef4444" strokeWidth="2" />
                <text textAnchor="middle" dy="4" fill="#fecaca" fontSize="9" fontWeight="bold">A-8821</text>
              </g>
              <g transform="translate(380, 230)">
                <circle r="18" fill="#7f1d1d" stroke="#ef4444" strokeWidth="2" />
                <text textAnchor="middle" dy="4" fill="#fecaca" fontSize="9" fontWeight="bold">A-9012</text>
              </g>

              {/* Node 4: Cases */}
              <g transform="translate(520, 180)">
                <polygon points="0,-22 22,0 0,22 -22,0" fill="#1e293b" stroke="#ef4444" strokeWidth="2" />
                <text textAnchor="middle" dy="4" fill="#fff" fontSize="9" fontWeight="bold">C-1021</text>
              </g>
              <g transform="translate(520, 220)">
                <polygon points="0,-22 22,0 0,22 -22,0" fill="#1e293b" stroke="#ef4444" strokeWidth="2" />
                <text textAnchor="middle" dy="4" fill="#fff" fontSize="9" fontWeight="bold">C-1044</text>
              </g>

              {/* Node 5: Investigations & Escalations */}
              <g transform="translate(680, 140)">
                <rect x="-50" y="-16" width="100" height="32" rx="4" fill="#1c1917" stroke="#f59e0b" strokeWidth="2" />
                <text textAnchor="middle" dy="4" fill="#fde68a" fontSize="9">Inv (10m Rapid)</text>
              </g>
              <g transform="translate(680, 220)">
                <rect x="-55" y="-16" width="110" height="32" rx="4" fill="#18181b" stroke="#ef4444" strokeWidth="2" strokeDasharray="3 3" />
                <text textAnchor="middle" dy="4" fill="#f87171" fontSize="9">Missing Escalation</text>
              </g>
              <g transform="translate(680, 280)">
                <rect x="-50" y="-16" width="100" height="32" rx="4" fill="#1c1917" stroke="#f59e0b" strokeWidth="2" />
                <text textAnchor="middle" dy="4" fill="#fde68a" fontSize="9">Boilerplate Note</text>
              </g>
            </svg>
          </div>

          <div style={{ marginTop: '14px', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#94a3b8' }}>
            <span>Graph nodes: CSE root &rarr; Critical Assets &rarr; Ingested Alerts &rarr; Cases &rarr; Investigative Nodes</span>
            <span style={{ color: '#ef4444', fontWeight: 600 }}>Dashed edges highlight missing escalation & blind-spot nodes</span>
          </div>
        </div>
      )}

    </div>
  );
};
