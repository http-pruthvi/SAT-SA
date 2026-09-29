import React from 'react';
import { PortfolioEntitySummary } from '../types';
import { AlertTriangle, CheckCircle, Database, Shield, ArrowRight, Activity, EyeOff, Layers } from 'lucide-react';

interface PortfolioDashboardProps {
  portfolio: PortfolioEntitySummary[];
  onSelectEntity: (cseId: string, targetTab?: string) => void;
}

export const PortfolioDashboard: React.FC<PortfolioDashboardProps> = ({
  portfolio,
  onSelectEntity
}) => {
  const requiringAttention = portfolio.filter(p => p.requires_immediate_attention);
  const totalSignals = portfolio.reduce((acc, p) => acc + p.total_findings, 0);

  return (
    <div style={{ padding: '0 24px 32px 24px' }}>
      
      {/* Top Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Monitored Entities
              </p>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '6px', color: '#f8fafc' }}>
                {portfolio.length} <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 500 }}>CSEs</span>
              </h3>
            </div>
            <div style={{ padding: '10px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.1)', color: '#38bdf8' }}>
              <Database size={22} />
            </div>
          </div>
          <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '12px' }}>
            Cross-sector: Energy, Banking, Transit, Telecom
          </p>
        </div>

        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #ef4444' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: '0.8rem', color: '#fca5a5', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Requiring Attention
              </p>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '6px', color: '#ef4444' }}>
                {requiringAttention.length} <span style={{ fontSize: '0.9rem', color: '#f87171', fontWeight: 500 }}>Entity</span>
              </h3>
            </div>
            <div style={{ padding: '10px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}>
              <AlertTriangle size={22} />
            </div>
          </div>
          <p style={{ fontSize: '0.75rem', color: '#fca5a5', marginTop: '12px', fontWeight: 600 }}>
            CSE-017 (Score: 78/100) exceeds threshold
          </p>
        </div>

        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: '0.8rem', color: '#fcd34d', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Supervisory Signals
              </p>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '6px', color: '#f59e0b' }}>
                {totalSignals} <span style={{ fontSize: '0.9rem', color: '#fbbf24', fontWeight: 500 }}>Active</span>
              </h3>
            </div>
            <div style={{ padding: '10px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
              <Activity size={22} />
            </div>
          </div>
          <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '12px' }}>
            Execution gaps & Negative space conditions
          </p>
        </div>

        <div className="glass-panel" style={{ padding: '20px', borderLeft: '4px solid #10b981' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: '0.8rem', color: '#6ee7b7', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Avg Data Completeness
              </p>
              <h3 style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '6px', color: '#10b981' }}>
                97.2%
              </h3>
            </div>
            <div style={{ padding: '10px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
              <CheckCircle size={22} />
            </div>
          </div>
          <p style={{ fontSize: '0.75rem', color: '#6ee7b7', marginTop: '12px' }}>
            Validated prior to analytics execution
          </p>
        </div>

      </div>

      {/* Priority Focus Alert Banner */}
      {requiringAttention.length > 0 && (
        <div className="glass-panel-glow" style={{ padding: '22px', marginBottom: '28px', background: 'linear-gradient(90deg, rgba(239, 68, 68, 0.1) 0%, rgba(15, 23, 42, 0.8) 100%)', border: '1px solid rgba(239, 68, 68, 0.35)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px' }}>
              <div style={{ padding: '12px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444' }}>
                <AlertTriangle size={28} />
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className="badge badge-critical">IMMEDIATE SUPERVISORY SCRUTINY</span>
                  <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Submission: 2026-Q2</span>
                </div>
                <h4 style={{ fontSize: '1.25rem', fontWeight: 700, marginTop: '6px', color: '#f8fafc' }}>
                  Northern Power Grid Corporation (CSE-017)
                </h4>
                <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '4px', maxWidth: '850px', lineHeight: 1.5 }}>
                  Substantive operational divergence detected across <strong>1.2 Million alerts</strong> and <strong>42,000 cases</strong>. 
                  Rapid critical closure anomaly (11 mins vs 4.8h peer median), 31 repetitive boilerplate investigations, 
                  and 2 critical SCADA RTUs with zero operational activity (Negative-Space Blind Spot).
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                id="btn-inspect-cse-017"
                className="btn-danger"
                onClick={() => onSelectEntity('CSE-017', 'entity')}
              >
                <span>Inspect Entity</span>
                <ArrowRight size={16} />
              </button>
              <button 
                id="btn-open-queue-cse-017"
                className="btn-secondary"
                onClick={() => onSelectEntity('CSE-017', 'review_queue')}
              >
                <span>Review Queue (6)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Portfolio Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc' }}>
              Critical Sector Entities — Supervisory Assessment Matrix
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px' }}>
              Evaluating periodic operational submissions against cohort standards
            </p>
          </div>
          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
            Air-Gapped Assessment Run: 2026-Q2
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8', textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.04em' }}>
                <th style={{ padding: '12px 14px' }}>Entity ID & Name</th>
                <th style={{ padding: '12px 14px' }}>Sector & Cohort</th>
                <th style={{ padding: '12px 14px' }}>Scale (Simulated)</th>
                <th style={{ padding: '12px 14px' }}>Data Quality</th>
                <th style={{ padding: '12px 14px' }}>Supervisory Attention</th>
                <th style={{ padding: '12px 14px' }}>Confidence</th>
                <th style={{ padding: '12px 14px' }}>Signals</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {portfolio.map((ent) => {
                const isHighRisk = ent.attention_score >= 60;
                return (
                  <tr 
                    key={ent.cse_id}
                    style={{ 
                      borderBottom: '1px solid rgba(51, 65, 85, 0.5)',
                      background: isHighRisk ? 'rgba(239, 68, 68, 0.04)' : 'transparent',
                      transition: 'background 0.2s'
                    }}
                  >
                    <td style={{ padding: '14px' }}>
                      <div style={{ fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>{ent.name}</span>
                        {isHighRisk && <span className="badge badge-critical">Attention</span>}
                      </div>
                      <span className="mono" style={{ fontSize: '0.75rem', color: '#38bdf8' }}>{ent.cse_id}</span>
                    </td>

                    <td style={{ padding: '14px' }}>
                      <div style={{ color: '#cbd5e1', fontWeight: 600 }}>{ent.sector}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{ent.peer_cohort}</div>
                    </td>

                    <td style={{ padding: '14px' }}>
                      <div style={{ color: '#cbd5e1' }}>
                        {(ent.simulated_scale.total_alerts / 1000).toFixed(0)}k alerts
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        {(ent.simulated_scale.total_cases / 1000).toFixed(1)}k cases • {ent.simulated_scale.total_assets} assets
                      </div>
                    </td>

                    <td style={{ padding: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ fontWeight: 700, color: ent.data_quality_score >= 90 ? '#4ade80' : '#f59e0b' }}>
                          {ent.data_quality_score}%
                        </span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                        Completeness: {ent.data_completeness}%
                      </div>
                    </td>

                    <td style={{ padding: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ 
                          width: '120px', 
                          height: '8px', 
                          borderRadius: '4px', 
                          background: '#1e293b', 
                          overflow: 'hidden' 
                        }}>
                          <div style={{ 
                            width: `${ent.attention_score}%`, 
                            height: '100%', 
                            background: isHighRisk 
                              ? 'linear-gradient(90deg, #f59e0b, #ef4444)' 
                              : 'linear-gradient(90deg, #10b981, #06b6d4)' 
                          }} />
                        </div>
                        <span style={{ fontWeight: 800, color: isHighRisk ? '#ef4444' : '#38bdf8' }}>
                          {ent.attention_score} / 100
                        </span>
                      </div>
                    </td>

                    <td style={{ padding: '14px' }}>
                      <span className="badge badge-med">
                        {ent.evidence_confidence}% Conf.
                      </span>
                    </td>

                    <td style={{ padding: '14px' }}>
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {ent.execution_gap_findings > 0 && (
                          <span className="badge badge-high" title="Execution Gaps">
                            {ent.execution_gap_findings} Exec
                          </span>
                        )}
                        {ent.negative_space_findings > 0 && (
                          <span className="badge badge-critical" title="Negative Space Blind Spots">
                            {ent.negative_space_findings} Neg
                          </span>
                        )}
                        {ent.execution_gap_findings === 0 && ent.negative_space_findings === 0 && (
                          <span className="badge badge-success">Nominal</span>
                        )}
                      </div>
                    </td>

                    <td style={{ padding: '14px', textAlign: 'right' }}>
                      <button
                        id={`btn-view-${ent.cse_id.toLowerCase()}`}
                        className="btn-secondary"
                        onClick={() => onSelectEntity(ent.cse_id, 'entity')}
                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                      >
                        <span>Drill Down</span>
                        <ArrowRight size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
