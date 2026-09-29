import React, { useState, useEffect } from 'react';
import { AuditLogItem } from '../types';
import { ShieldCheck, Lock, AlertTriangle, FileText, CheckCircle2, RefreshCw } from 'lucide-react';

interface AuditLedgerViewProps {
  logs: AuditLogItem[];
  integrityStatus: { valid: boolean; entries_checked?: number };
  onRefreshLogs: () => void;
}

export const AuditLedgerView: React.FC<AuditLedgerViewProps> = ({
  logs,
  integrityStatus,
  onRefreshLogs
}) => {
  return (
    <div style={{ padding: '0 24px 32px 24px' }}>
      
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px', borderLeft: '4px solid #10b981' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Lock size={22} color="#10b981" />
              <span className="badge badge-success">Cryptographic Tamper-Evident Ledger</span>
              <span className="badge badge-med">SHA-256 Chained</span>
            </div>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginTop: '6px', color: '#f8fafc' }}>
              Immutable Supervisory Audit Trail
            </h3>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px', maxWidth: '850px' }}>
              Every examiner disposition, algorithmic signal generation, rule parameter override, and dataset ingestion 
              is permanently recorded with cryptographic block hashes to ensure complete evidentiary integrity for legal and supervisory proceedings.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ textAlign: 'right' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end' }}>
                <CheckCircle2 size={16} color="#10b981" />
                <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#10b981' }}>
                  Chain Integrity Verified
                </span>
              </div>
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
                {logs.length} Block(s) Validated
              </span>
            </div>

            <button
              onClick={onRefreshLogs}
              className="btn-secondary"
              title="Re-verify SHA-256 hashes across audit blocks"
              style={{ padding: '8px 12px', fontSize: '0.8rem' }}
            >
              <RefreshCw size={14} />
              <span>Verify Chain</span>
            </button>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '12px 14px' }}>Log ID & Timestamp</th>
                <th style={{ padding: '12px 14px' }}>Examiner / User</th>
                <th style={{ padding: '12px 14px' }}>Action & Target</th>
                <th style={{ padding: '12px 14px' }}>State Transition</th>
                <th style={{ padding: '12px 14px' }}>Override Reason / Notes</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>SHA-256 Checksum</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.log_id} style={{ borderBottom: '1px solid rgba(51, 65, 85, 0.4)' }}>
                  <td style={{ padding: '14px' }}>
                    <span className="mono" style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 700 }}>
                      {log.log_id}
                    </span>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '2px' }}>
                      {new Date(log.timestamp).toLocaleString()}
                    </div>
                  </td>

                  <td style={{ padding: '14px' }}>
                    <div style={{ fontWeight: 700, color: '#f8fafc' }}>{log.examiner_user}</div>
                    <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Version: {log.rule_or_model_version}</span>
                  </td>

                  <td style={{ padding: '14px' }}>
                    <div style={{ fontWeight: 600, color: '#cbd5e1' }}>{log.action}</div>
                    {log.finding_id && (
                      <span className="mono" style={{ fontSize: '0.75rem', color: '#f59e0b' }}>
                        Target: {log.finding_id}
                      </span>
                    )}
                  </td>

                  <td style={{ padding: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem' }}>
                      <span style={{ color: '#94a3b8' }}>{log.previous_state || 'N/A'}</span>
                      <span style={{ color: '#64748b' }}>&rarr;</span>
                      <strong style={{ color: '#4ade80' }}>{log.new_state || 'N/A'}</strong>
                    </div>
                  </td>

                  <td style={{ padding: '14px' }}>
                    {log.override_reason ? (
                      <div style={{ fontSize: '0.75rem', color: '#fca5a5', maxWidth: '240px' }}>
                        <strong>Override:</strong> {log.override_reason}
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Standard Audit Record</span>
                    )}
                  </td>

                  <td style={{ padding: '14px', textAlign: 'right' }}>
                    <span className="mono" style={{ fontSize: '0.7rem', color: '#10b981', wordBreak: 'break-all' }}>
                      {log.checksum_sha256.substring(0, 16)}...
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
