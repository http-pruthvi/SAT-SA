import React, { useState, useEffect } from 'react';
import { Upload, FileCheck, AlertTriangle, ShieldCheck, Database, CheckCircle, Info, RefreshCw } from 'lucide-react';
import { apiFetch } from '../api';

interface IngestionReport {
  submission_id: string;
  cse_id: string;
  period: string;
  filename: string;
  file_size_bytes: number;
  sha256_hash: string;
  total_records_ingested: number;
  alerts_count: number;
  cases_count: number;
  assets_count: number;
  completeness_score: number;
  schema_validity_score: number;
  duplicate_rate: number;
  timestamp_validity_score: number;
  relationship_integrity_score: number;
  overall_quality_score: number;
  validation_status: string;
  notes: string[];
}

export const IngestionView: React.FC = () => {
  const [history, setHistory] = useState<IngestionReport[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<string>('CSE-017');
  const [submissionPeriod, setSubmissionPeriod] = useState<string>('2026-Q2');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [latestReport, setLatestReport] = useState<IngestionReport | null>(null);
  const [samplePayload, setSamplePayload] = useState<string>('');

  const fetchHistory = async () => {
    try {
      const res = await apiFetch('http://127.0.0.1:8000/api/ingestion/history');
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.warn('Failed to load ingestion history', err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSimulateUpload = async (scenario: 'high_quality' | 'incomplete') => {
    setIsUploading(true);
    let payload: any;
    let filename = '';

    if (scenario === 'high_quality') {
      filename = `${selectedEntity}_${submissionPeriod}_Production_SOC_Export.json`;
      payload = {
        alerts: [
          { alert_id: 'A-SIM-01', timestamp: '2026-05-01T10:00:00Z', severity: 'Critical', category: 'Malware / Ransomware', asset_id: 'DB-SERVER-07', status: 'Closed' },
          { alert_id: 'A-SIM-02', timestamp: '2026-05-02T11:30:00Z', severity: 'High', category: 'Lateral Movement', asset_id: 'AD-ROOT-DC-01', status: 'Closed' },
          { alert_id: 'A-SIM-03', timestamp: '2026-05-03T14:15:00Z', severity: 'Medium', category: 'Port Scan Probe', asset_id: 'FW-PERIMETER-NORTH', status: 'Closed' }
        ],
        cases: [
          { case_id: 'C-SIM-01', open_timestamp: '2026-05-01T10:05:00Z', close_timestamp: '2026-05-01T10:16:00Z', priority: 'P1', status: 'Closed' }
        ],
        assets: [
          { asset_id: 'DB-SERVER-07', criticality: 'Critical', system_type: 'Relational Database Server' },
          { asset_id: 'AD-ROOT-DC-01', criticality: 'High', system_type: 'Domain Controller' },
          { asset_id: 'FW-PERIMETER-NORTH', criticality: 'High', system_type: 'Next-Gen Firewall' },
          { asset_id: 'SCADA-RTU-TRANS-01', criticality: 'Critical', system_type: 'Remote Terminal Unit', monitoring_expectation: true }
        ]
      };
    } else {
      // Incomplete dataset to trigger Negative-Space Safety Gating
      filename = `${selectedEntity}_${submissionPeriod}_Truncated_Fragment.json`;
      payload = {
        alerts: [
          { alert_id: 'A-INCOMP-01', severity: 'Medium', status: 'Closed' } // Missing mandatory fields (timestamp, category, asset_id)
        ],
        cases: [],
        assets: [
          { asset_id: 'SCADA-RTU-TRANS-01', criticality: 'Critical', monitoring_expectation: true }
        ]
      };
    }

    try {
      const res = await apiFetch(`http://127.0.0.1:8000/api/ingestion/upload?cse_id=${selectedEntity}&period=${submissionPeriod}&filename=${filename}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        setLatestReport(data.report);
        await fetchHistory();
      }
    } catch (err) {
      console.error('Ingestion upload failed', err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div style={{ padding: '0 24px 32px 24px' }}>
      
      {/* Banner */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px', borderLeft: '4px solid #10b981' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Database size={26} color="#10b981" />
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            CSE Submission Ingestion & Data Quality Gateway
          </h2>
          <span className="badge badge-success">Air-Gapped Ingestion Active</span>
        </div>
        <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: '8px 0 0 0', maxWidth: '900px' }}>
          Ingests multi-part quarterly/monthly SOC submissions (CSV/JSON). Enforces automated schema normalization, 
          domain validation, timestamp parsing, duplicate checks, and the strict <strong>Negative-Space Safety Gate</strong> before analytics execution.
        </p>
      </div>

      {/* Safety Gate Warning Banner */}
      <div className="glass-panel" style={{ padding: '18px 24px', marginBottom: '24px', border: '1px solid rgba(245, 158, 11, 0.4)', background: 'rgba(245, 158, 11, 0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <ShieldCheck size={24} color="#f59e0b" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#fde68a', margin: '0 0 4px 0' }}>
              NON-NEGOTIABLE NEGATIVE-SPACE SAFETY GATING (Section 25)
            </h4>
            <p style={{ fontSize: '0.8rem', color: '#cbd5e1', margin: 0, lineHeight: 1.5 }}>
              A critical asset with zero alerts is <strong>NEVER</strong> automatically declared a control gap or monitoring blind spot. 
              Sentinel-X mandates: <span className="mono" style={{ color: '#38bdf8' }}>Observed Evidence + Expected Evidence + Data Quality + Coverage Confidence = Signal</span>. 
              If the dataset quality score falls below <strong>85.0%</strong>, the system suppresses regulatory findings and outputs <span className="badge badge-low">INSUFFICIENT EVIDENCE</span>.
            </p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px', marginBottom: '24px' }}>
        
        {/* Upload Simulation Card */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#f8fafc', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Upload size={18} color="#38bdf8" />
            Ingest SOC Submission Package
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Target Critical Sector Entity:</label>
              <select
                value={selectedEntity}
                onChange={(e) => setSelectedEntity(e.target.value)}
                style={{ width: '100%', background: '#0f172a', color: '#f8fafc', border: '1px solid #334155', borderRadius: '8px', padding: '8px 12px', fontSize: '0.85rem' }}
              >
                <option value="CSE-017">CSE-017: Northern Power Grid Corporation</option>
                <option value="CSE-008">CSE-008: Apex Reserve Financial Hub</option>
                <option value="CSE-031">CSE-031: Metro Rail Transit SCADA</option>
                <option value="CSE-044">CSE-044: TransNational Telecom</option>
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8', display: 'block', marginBottom: '6px' }}>Submission Period:</label>
              <input
                type="text"
                value={submissionPeriod}
                onChange={(e) => setSubmissionPeriod(e.target.value)}
                style={{ width: '100%', background: '#0f172a', color: '#f8fafc', border: '1px solid #334155', borderRadius: '8px', padding: '8px 12px', fontSize: '0.85rem' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
              <button
                id="btn-upload-valid-submission"
                className="btn-primary"
                onClick={() => handleSimulateUpload('high_quality')}
                disabled={isUploading}
                style={{ flex: 1, padding: '10px', fontSize: '0.85rem' }}
              >
                <FileCheck size={16} />
                <span>Upload Valid Dataset (DQ ≥ 95%)</span>
              </button>

              <button
                id="btn-upload-incomplete-submission"
                className="btn-secondary"
                onClick={() => handleSimulateUpload('incomplete')}
                disabled={isUploading}
                style={{ flex: 1, padding: '10px', fontSize: '0.85rem', borderColor: '#f59e0b', color: '#f59e0b' }}
              >
                <AlertTriangle size={16} />
                <span>Upload Incomplete Dataset (DQ &lt; 70%)</span>
              </button>
            </div>

            <span style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center' }}>
              Files are hashed via SHA-256 upon reception and recorded into the air-gapped cryptographic ledger.
            </span>
          </div>
        </div>

        {/* Live Data Quality Report */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#f8fafc', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FileCheck size={18} color="#10b981" />
            Live Ingestion Quality Report
          </h3>

          {latestReport ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Submission ID: </span>
                  <span className="mono" style={{ fontWeight: 700, color: '#38bdf8' }}>{latestReport.submission_id}</span>
                </div>
                <span className={`badge ${latestReport.validation_status === 'VALID' ? 'badge-success' : 'badge-critical'}`}>
                  {latestReport.validation_status}
                </span>
              </div>

              {/* DQ Metrics Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginBottom: '14px' }}>
                <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b' }}>
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Completeness</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: latestReport.completeness_score >= 85 ? '#10b981' : '#ef4444' }}>
                    {latestReport.completeness_score.toFixed(1)}%
                  </div>
                </div>

                <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b' }}>
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Schema Validity</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: latestReport.schema_validity_score >= 90 ? '#10b981' : '#f59e0b' }}>
                    {latestReport.schema_validity_score.toFixed(1)}%
                  </div>
                </div>

                <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b' }}>
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Duplicate Rate</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: latestReport.duplicate_rate <= 1.0 ? '#10b981' : '#ef4444' }}>
                    {latestReport.duplicate_rate.toFixed(1)}%
                  </div>
                </div>

                <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.6)', border: '1px solid #1e293b' }}>
                  <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Timestamp Validity</span>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: latestReport.timestamp_validity_score >= 95 ? '#10b981' : '#ef4444' }}>
                    {latestReport.timestamp_validity_score.toFixed(1)}%
                  </div>
                </div>
              </div>

              {/* Overall DQ Score */}
              <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(56, 189, 248, 0.08)', border: '1px solid rgba(56, 189, 248, 0.25)', marginBottom: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>Composite Data Quality Score</span>
                <span style={{ fontSize: '1.3rem', fontWeight: 900, color: latestReport.overall_quality_score >= 85 ? '#10b981' : '#ef4444' }}>
                  {latestReport.overall_quality_score.toFixed(1)}%
                </span>
              </div>

              {/* Notes */}
              <div style={{ fontSize: '0.75rem', color: '#cbd5e1', padding: '8px 12px', borderRadius: '6px', background: '#090d16', border: '1px solid #1e293b' }}>
                {latestReport.notes.map((n, i) => (
                  <div key={i}>• {n}</div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ height: '240px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>
              <Upload size={32} style={{ marginBottom: '8px', opacity: 0.5 }} />
              <span style={{ fontSize: '0.85rem' }}>Select and upload a dataset to view live Data Quality validation.</span>
            </div>
          )}
        </div>

      </div>

      {/* Historical Ingestion Ledger */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#f8fafc', marginBottom: '16px' }}>
          Historical Ingestion & SHA-256 Provenance Log
        </h3>

        {history.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8', textAlign: 'left' }}>
                  <th style={{ padding: '10px' }}>Submission ID</th>
                  <th style={{ padding: '10px' }}>Entity</th>
                  <th style={{ padding: '10px' }}>Period</th>
                  <th style={{ padding: '10px' }}>Filename</th>
                  <th style={{ padding: '10px' }}>Total Records</th>
                  <th style={{ padding: '10px' }}>Quality Score</th>
                  <th style={{ padding: '10px' }}>Status</th>
                  <th style={{ padding: '10px' }}>SHA-256 Checksum</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid rgba(51, 65, 85, 0.4)' }}>
                    <td style={{ padding: '12px 10px', fontWeight: 700 }} className="mono">{item.submission_id}</td>
                    <td style={{ padding: '12px 10px', color: '#38bdf8', fontWeight: 600 }}>{item.cse_id}</td>
                    <td style={{ padding: '12px 10px', color: '#cbd5e1' }}>{item.period}</td>
                    <td style={{ padding: '12px 10px', color: '#cbd5e1' }}>{item.filename}</td>
                    <td style={{ padding: '12px 10px', color: '#f8fafc', fontWeight: 600 }}>{item.total_records_ingested}</td>
                    <td style={{ padding: '12px 10px', fontWeight: 700, color: item.overall_quality_score >= 85 ? '#10b981' : '#ef4444' }}>
                      {item.overall_quality_score.toFixed(1)}%
                    </td>
                    <td style={{ padding: '12px 10px' }}>
                      <span className={`badge ${item.validation_status === 'VALID' ? 'badge-success' : 'badge-critical'}`}>
                        {item.validation_status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 10px', color: '#94a3b8' }} className="mono">
                      {item.sha256_hash.substring(0, 16)}...
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ color: '#64748b', fontSize: '0.85rem' }}>No historical submissions ingested in this session yet.</p>
        )}
      </div>

    </div>
  );
};
