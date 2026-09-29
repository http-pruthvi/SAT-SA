import React from 'react';
import { SupervisoryFinding } from '../types';
import { EyeOff, Radio, AlertTriangle, ExternalLink, ShieldOff, Check, X } from 'lucide-react';

interface NegativeSpaceViewProps {
  entity: any;
  onOpenFinding: (finding: SupervisoryFinding) => void;
}

export const NegativeSpaceView: React.FC<NegativeSpaceViewProps> = ({
  entity,
  onOpenFinding
}) => {
  if (!entity) return null;

  const neg = entity.negative_space_details || {};
  const findings: SupervisoryFinding[] = entity.findings || [];

  const blindspotFinding = findings.find(f => f.finding_id === 'SAT-NEG-00108');
  const missingCatFinding = findings.find(f => f.finding_id === 'SAT-NEG-00109');

  const zeroAssets = neg.blindspots?.zero_activity_assets || [];
  const missingCats = neg.missing_categories?.missing_categories || [];

  return (
    <div style={{ padding: '0 24px 32px 24px' }}>
      
      {/* Intro Banner */}
      <div className="glass-panel" style={{ padding: '20px 24px', marginBottom: '24px', borderLeft: '4px solid #ef4444' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <EyeOff size={22} color="#ef4444" />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f8fafc' }}>
            Negative-Space Analytics Engine
          </h3>
        </div>
        <p style={{ fontSize: '0.85rem', color: '#cbd5e1', marginTop: '6px', maxWidth: '900px' }}>
          Negative space represents <strong>expected operational evidence that is absent or anomalously suppressed</strong>. 
          While traditional SIEMs ask <em>"What happened?"</em>, SAT-SA asks: 
          <strong style={{ color: '#38bdf8' }}> "What should have happened according to registered controls, but is completely missing from the telemetry?"</strong>
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
        
        {/* Module 1: Critical Asset Monitoring Blind Spots */}
        <div className="glass-panel" style={{ padding: '24px', border: '1px solid rgba(239, 68, 68, 0.35)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="mono" style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 700 }}>SAT-NEG-00108</span>
                <span className="badge badge-critical">Critical Blind Spot</span>
              </div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '4px', color: '#f8fafc' }}>
                Critical Asset Telemetry Absence (Unmonitored OT/SCADA)
              </h4>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px', maxWidth: '750px' }}>
                {zeroAssets.length} Tier-1 critical systems registered in official asset inventory with active monitoring mandates 
                produced <strong>ZERO security telemetry or alerts</strong> across the entire 90-day supervisory period.
              </p>
            </div>

            {blindspotFinding && (
              <button 
                id="btn-inspect-blindspot"
                className="btn-danger" 
                onClick={() => onOpenFinding(blindspotFinding)}
                style={{ fontSize: '0.85rem' }}
              >
                <span>Drill Down Finding</span>
                <ExternalLink size={15} />
              </button>
            )}
          </div>

          {/* Blindspot Assets Table */}
          <div style={{ marginTop: '18px', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                  <th style={{ padding: '10px 12px' }}>Asset ID & System Name</th>
                  <th style={{ padding: '10px 12px' }}>Criticality</th>
                  <th style={{ padding: '10px 12px' }}>Environment</th>
                  <th style={{ padding: '10px 12px' }}>Expected Monitoring</th>
                  <th style={{ padding: '10px 12px' }}>Observed Events</th>
                  <th style={{ padding: '10px 12px' }}>Supervisory Status</th>
                </tr>
              </thead>
              <tbody>
                {zeroAssets.map((ast: any) => (
                  <tr key={ast.asset_id} style={{ borderBottom: '1px solid rgba(51, 65, 85, 0.4)', background: 'rgba(239, 68, 68, 0.05)' }}>
                    <td style={{ padding: '12px' }}>
                      <div style={{ fontWeight: 700, color: '#f8fafc' }}>{ast.name}</div>
                      <span className="mono" style={{ fontSize: '0.75rem', color: '#38bdf8' }}>{ast.asset_id}</span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span className="badge badge-critical">{ast.criticality}</span>
                    </td>
                    <td style={{ padding: '12px', color: '#cbd5e1' }}>
                      {ast.environment}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ color: '#4ade80', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Check size={14} /> YES (Mandatory)
                      </span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ fontWeight: 800, color: '#ef4444' }}>0 Alerts / 90 Days</span>
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span className="badge badge-critical" style={{ fontSize: '0.7rem' }}>
                        Total Blind Spot
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Module 2: Expected Threat Categories Suppressed / Absent */}
        <div className="glass-panel" style={{ padding: '24px', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span className="mono" style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 700 }}>SAT-NEG-00109</span>
                <span className="badge badge-high">Telemetry Deficit</span>
              </div>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '4px', color: '#f8fafc' }}>
                Absence of Expected Threat Categories in Telemetry
              </h4>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '4px', maxWidth: '750px' }}>
                Certain fundamental attack vectors that every enterprise/OT infrastructure inevitably experiences 
                are entirely unrepresented in CSE-017 submissions, indicating log ingestion gaps or forwarder misconfiguration.
              </p>
            </div>

            {missingCatFinding && (
              <button 
                id="btn-inspect-missing-categories"
                className="btn-secondary" 
                onClick={() => onOpenFinding(missingCatFinding)}
                style={{ fontSize: '0.85rem' }}
              >
                <span>Drill Down Finding</span>
                <ExternalLink size={15} />
              </button>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', marginTop: '18px' }}>
            {[
              { cat: 'Privilege Escalation', source: 'Active Directory / Kerberos Logs', status: 'Completely Absent (0 alerts)', color: '#ef4444' },
              { cat: 'Command & Control (C2)', source: 'DNS / Outbound Proxy Inspection', status: 'Suppressed (<3 alerts)', color: '#f59e0b' },
              { cat: 'Lateral Movement', source: 'Internal Network IDS / Flow Telemetry', status: 'Suppressed (<5 alerts)', color: '#f59e0b' }
            ].map((item, idx) => (
              <div key={idx} style={{ padding: '14px', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.7)', border: '1px solid #334155' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc' }}>{item.cat}</span>
                <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '4px' }}>Expected Source: {item.source}</p>
                <div style={{ marginTop: '8px', fontSize: '0.75rem', fontWeight: 700, color: item.color }}>
                  {item.status}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
