import React from 'react';
import { PeerBenchmarkResult } from '../types';
import { Users, BarChart2, TrendingUp, AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface PeerBenchmarkViewProps {
  entity: any;
}

export const PeerBenchmarkView: React.FC<PeerBenchmarkViewProps> = ({ entity }) => {
  if (!entity) return null;

  const pb: PeerBenchmarkResult = entity.peer_benchmark;
  if (!pb) return null;

  const comparisons = Object.entries(pb.comparisons || {});

  const metricLabels: Record<string, { label: string; desc: string }> = {
    closure_time_hours: { label: 'Median Critical Closure Duration', desc: 'Lower is anomalous (< 1 hr suggests SLA gaming)' },
    escalation_rate: { label: 'Critical Incident Escalation Ratio', desc: 'Lower is anomalous (< 30% indicates suppressed escalation)' },
    investigation_depth: { label: 'Forensic Actions Depth / Case', desc: 'Lower is anomalous (< 2 actions indicates cursory triage)' },
    repeat_alert_rate: { label: 'Chronic Repeat Alert Persistence', desc: 'Higher is anomalous (> 10% indicates unresolved threats)' },
    critical_asset_coverage: { label: 'Critical Asset Telemetry Coverage', desc: 'Lower is anomalous (< 85% reveals negative space blind spots)' },
    narrative_similarity_ratio: { label: 'Investigation Narrative Repetition', desc: 'Higher is anomalous (> 30% reveals boilerplate copy-pasting)' }
  };

  return (
    <div style={{ padding: '0 24px 32px 24px' }}>
      
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px', borderLeft: '4px solid #38bdf8' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={22} color="#38bdf8" />
              <span className="badge badge-med">Cohort Size: {pb.peer_count} Entities</span>
              <span className="badge badge-success">Sector: {pb.sector}</span>
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: '6px', color: '#f8fafc' }}>
              Peer Benchmarking Matrix: {pb.cohort_name}
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px', maxWidth: '850px' }}>
              Evaluating <strong>{entity.name}</strong> relative to statistically comparable peers sharing similar asset scales, 
              threat profiles, and operational parameters. Prevents unfair comparisons against disparate industries.
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase' }}>Peer Alignment Index</span>
            <div style={{ fontSize: '2rem', fontWeight: 900, color: pb.peer_alignment_score < 70 ? '#ef4444' : '#10b981', marginTop: '2px' }}>
              {pb.peer_alignment_score} <span style={{ fontSize: '0.9rem', color: '#64748b' }}>/ 100</span>
            </div>
            <span style={{ fontSize: '0.75rem', color: pb.peer_alignment_score < 70 ? '#ef4444' : '#10b981', fontWeight: 700 }}>
              {pb.peer_alignment_score < 70 ? 'Significant Divergence Detected' : 'Aligned with Cohort'}
            </span>
          </div>
        </div>
      </div>

      {/* Comparisons Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '20px' }}>
        {comparisons.map(([key, comp]) => {
          const meta = metricLabels[key] || { label: key, desc: '' };
          const isAnomalous = comp.is_anomalous;

          return (
            <div 
              key={key}
              className="glass-panel"
              style={{ 
                padding: '20px', 
                border: isAnomalous ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(51, 65, 85, 0.4)',
                background: isAnomalous ? 'rgba(239, 68, 68, 0.04)' : 'rgba(15, 23, 42, 0.65)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc' }}>
                  {meta.label}
                </h4>
                {isAnomalous ? (
                  <span className="badge badge-critical" style={{ fontSize: '0.7rem' }}>
                    Peer Outlier
                  </span>
                ) : (
                  <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>
                    Normal
                  </span>
                )}
              </div>

              <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '14px' }}>
                {meta.desc}
              </p>

              {/* Value comparison bars */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                    <span style={{ color: '#cbd5e1', fontWeight: 600 }}>Entity Value ({entity.cse_id}):</span>
                    <strong style={{ color: isAnomalous ? '#ef4444' : '#38bdf8' }}>
                      {comp.entity_value} {comp.unit === 'percentage' ? '%' : comp.unit}
                    </strong>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: '#1e293b', borderRadius: '4px', overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        width: `${Math.min(100, Math.max(8, comp.entity_value * (comp.unit === 'hours' ? 15 : 100)))}%`, 
                        height: '100%', 
                        background: isAnomalous ? '#ef4444' : '#38bdf8', 
                        borderRadius: '4px' 
                      }} 
                    />
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                    <span style={{ color: '#94a3b8' }}>Cohort Median ({pb.peer_count} peers):</span>
                    <strong style={{ color: '#10b981' }}>
                      {comp.cohort_median} {comp.unit === 'percentage' ? '%' : comp.unit}
                    </strong>
                  </div>
                  <div style={{ width: '100%', height: '6px', background: '#1e293b', borderRadius: '3px', overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        width: `${Math.min(100, Math.max(8, comp.cohort_median * (comp.unit === 'hours' ? 15 : 100)))}%`, 
                        height: '100%', 
                        background: '#10b981', 
                        borderRadius: '3px' 
                      }} 
                    />
                  </div>
                </div>
              </div>

              {/* Range footnote */}
              <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: '1px solid rgba(51, 65, 85, 0.4)', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748b' }}>
                <span>Interquartile Range: {comp.cohort_p25} – {comp.cohort_p75}</span>
                <span>Deviation: {comp.normalized_deviation}x IQR</span>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
