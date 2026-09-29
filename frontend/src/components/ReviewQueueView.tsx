import React, { useState } from 'react';
import { ReviewQueueItem, SupervisoryFinding } from '../types';
import { ListOrdered, CheckCircle2, XCircle, HelpCircle, AlertTriangle, ArrowRight, ShieldCheck, Filter } from 'lucide-react';

interface ReviewQueueViewProps {
  queue: ReviewQueueItem[];
  findings: SupervisoryFinding[];
  onOpenDispositionModal: (finding: SupervisoryFinding, preselectedDecision?: string) => void;
  onOpenFinding: (finding: SupervisoryFinding) => void;
}

export const ReviewQueueView: React.FC<ReviewQueueViewProps> = ({
  queue,
  findings,
  onOpenDispositionModal,
  onOpenFinding
}) => {
  const [filterSeverity, setFilterSeverity] = useState<string>('all');

  const filteredQueue = queue.filter(item => {
    if (filterSeverity === 'all') return true;
    return item.severity.toLowerCase() === filterSeverity.toLowerCase();
  });

  const getFindingForItem = (item: ReviewQueueItem) => {
    return findings.find(f => f.finding_id === item.finding_id);
  };

  return (
    <div style={{ padding: '0 24px 32px 24px' }}>
      
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px', borderLeft: '4px solid #10b981' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ListOrdered size={22} color="#10b981" />
              <span className="badge badge-success">Human-in-the-Loop Active</span>
              <span className="badge badge-med">Algorithmic Workload Reduction: 99.98%</span>
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: '6px', color: '#f8fafc' }}>
              Prioritized Manual Review Queue
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px', maxWidth: '850px' }}>
              SAT-SA distilled <strong>1.2 Million alerts</strong> down to a high-yield queue of prioritized 
              supervisory targets. Examiners evaluate the curated sample and record legally defensible decisions.
            </p>
          </div>

          {/* Priority Formula Explainer */}
          <div style={{ padding: '12px 16px', borderRadius: '10px', background: 'rgba(15, 23, 42, 0.8)', border: '1px solid #334155', maxWidth: '360px' }}>
            <span style={{ fontSize: '0.75rem', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase' }}>
              Mathematical Priority Weighting:
            </span>
            <p className="mono" style={{ fontSize: '0.7rem', color: '#cbd5e1', marginTop: '4px', lineHeight: 1.4 }}>
              Priority = Signal(25%) + Confidence(20%) + Relevance(20%) + Novelty(10%) + Impact(15%) + Reliability(10%)
            </p>
          </div>
        </div>

        {/* Severity Filter */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '18px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Filter Severity:</span>
          {['all', 'critical', 'high', 'medium'].map(sev => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              style={{
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: 600,
                textTransform: 'uppercase',
                background: filterSeverity === sev ? '#0284c7' : 'rgba(30, 41, 59, 0.7)',
                color: '#fff',
                border: filterSeverity === sev ? '1px solid #38bdf8' : '1px solid #334155',
                cursor: 'pointer'
              }}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Queue Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 14px' }}>Rank & Score</th>
                <th style={{ padding: '12px 14px' }}>Finding Details</th>
                <th style={{ padding: '12px 14px' }}>Entity</th>
                <th style={{ padding: '12px 14px' }}>Recommended Sample</th>
                <th style={{ padding: '12px 14px' }}>Status</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Examiner Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredQueue.map((item) => {
                const finding = getFindingForItem(item);
                const isCritical = item.severity === 'Critical';

                return (
                  <tr 
                    key={item.queue_id}
                    style={{ 
                      borderBottom: '1px solid rgba(51, 65, 85, 0.4)',
                      background: item.status !== 'Pending Review' ? 'rgba(16, 185, 129, 0.04)' : 'transparent'
                    }}
                  >
                    <td style={{ padding: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ 
                          width: '32px', 
                          height: '32px', 
                          borderRadius: '8px', 
                          background: item.priority_rank <= 3 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(56, 189, 248, 0.1)', 
                          border: item.priority_rank <= 3 ? '1px solid #ef4444' : '1px solid #38bdf8',
                          color: item.priority_rank <= 3 ? '#ef4444' : '#38bdf8',
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center', 
                          fontWeight: 800,
                          fontSize: '0.9rem'
                        }}>
                          #{item.priority_rank}
                        </div>
                        <div>
                          <div style={{ fontSize: '1.05rem', fontWeight: 900, color: item.priority_score >= 90 ? '#ef4444' : '#f59e0b' }}>
                            {item.priority_score}
                          </div>
                          <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Index Score</span>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="mono" style={{ fontSize: '0.75rem', color: '#38bdf8', fontWeight: 700 }}>
                          {item.finding_id}
                        </span>
                        <span className={isCritical ? 'badge badge-critical' : 'badge badge-high'}>
                          {item.severity}
                        </span>
                      </div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc', marginTop: '4px' }}>
                        {item.finding_type}
                      </h4>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        Evidence Strength: <strong style={{ color: '#4ade80' }}>{item.evidence_strength}</strong> ({item.evidence_confidence}%)
                      </span>
                    </td>

                    <td style={{ padding: '14px' }}>
                      <div style={{ fontWeight: 600, color: '#cbd5e1' }}>{item.entity_name}</div>
                      <span className="mono" style={{ fontSize: '0.75rem', color: '#64748b' }}>{item.entity_id}</span>
                    </td>

                    <td style={{ padding: '14px' }}>
                      <div style={{ color: '#f8fafc', fontWeight: 700 }}>
                        {item.recommended_sample_size} Target Records
                      </div>
                      <div className="mono" style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>
                        {item.recommended_sample_case_ids.slice(0, 4).join(', ')}
                        {item.recommended_sample_case_ids.length > 4 ? '...' : ''}
                      </div>
                    </td>

                    <td style={{ padding: '14px' }}>
                      <span 
                        className={
                          item.status === 'Accepted' || item.status === 'Escalate for Inspection' 
                            ? 'badge badge-critical' 
                            : item.status === 'Dismissed' 
                            ? 'badge badge-success' 
                            : 'badge badge-high'
                        }
                      >
                        {item.status}
                      </span>
                    </td>

                    <td style={{ padding: '14px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                        {finding && (
                          <button
                            className="btn-secondary"
                            onClick={() => onOpenFinding(finding)}
                            style={{ padding: '6px 10px', fontSize: '0.75rem' }}
                            title="Inspect complete evidence chain"
                          >
                            Trace
                          </button>
                        )}
                        <button
                          id={`btn-disposition-${item.finding_id}`}
                          className="btn-primary"
                          onClick={() => {
                            if (finding) onOpenDispositionModal(finding);
                          }}
                          style={{ padding: '6px 12px', fontSize: '0.75rem' }}
                        >
                          <span>Review</span>
                          <ArrowRight size={13} />
                        </button>
                      </div>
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
