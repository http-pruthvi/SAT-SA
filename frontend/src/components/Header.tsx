import React from 'react';
import { Shield, Lock, Play, Presentation, FileText, RefreshCw, Cpu, Layers, Database, Award } from 'lucide-react';

interface HeaderProps {
  currentCseId: string;
  onSelectCse: (cseId: string) => void;
  onOpenDemo: () => void;
  onOpenPresentation: () => void;
  onOpenReport: () => void;
  onResetData: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentCseId,
  onSelectCse,
  onOpenDemo,
  onOpenPresentation,
  onOpenReport,
  onResetData,
  activeTab,
  setActiveTab,
}) => {
  return (
    <header className="glass-panel" style={{ borderBottom: '1px solid rgba(56, 189, 248, 0.2)', padding: '14px 24px', margin: '12px 16px', borderRadius: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        
        {/* Left: NCIIPC Branding */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ 
            width: '46px', 
            height: '46px', 
            borderRadius: '12px', 
            background: 'linear-gradient(135deg, #0284c7 0%, #1e1b4b 100%)', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(14, 165, 233, 0.3)',
            border: '1px solid rgba(56, 189, 248, 0.5)'
          }}>
            <Shield size={26} color="#38bdf8" />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '0.02em', background: 'linear-gradient(90deg, #f8fafc 0%, #38bdf8 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                SAT-SA
              </span>
              <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '12px', background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.3)', color: '#38bdf8', fontWeight: 600 }}>
                v1.4.2-airgap
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: '#94a3b8', margin: 0, fontWeight: 500 }}>
              National Critical Information Infrastructure Protection Centre (NCIIPC)
            </p>
          </div>
        </div>

        {/* Center: Air-gap verification badge & Entity selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px', 
            padding: '6px 14px', 
            borderRadius: '20px', 
            background: 'rgba(16, 185, 129, 0.1)', 
            border: '1px solid rgba(16, 185, 129, 0.3)' 
          }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', display: 'inline-block', boxShadow: '0 0 10px #10b981' }} className="pulse-badge" />
            <Lock size={13} color="#10b981" />
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#6ee7b7', letterSpacing: '0.04em' }}>
              AIR-GAPPED • OFFLINE ACTIVE
            </span>
          </div>

          {/* Entity Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Assessing Entity:</span>
            <select
              id="select-cse-entity"
              value={currentCseId}
              onChange={(e) => onSelectCse(e.target.value)}
              style={{
                background: '#0f172a',
                color: '#f8fafc',
                border: '1px solid #334155',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '0.85rem',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="CSE-017">CSE-017: Northern Power Grid Corp</option>
              <option value="CSE-008">CSE-008: Apex Reserve Financial</option>
              <option value="CSE-031">CSE-031: Metro Rail Transit SCADA</option>
              <option value="CSE-044">CSE-044: TransNational Telecom</option>
            </select>
          </div>
        </div>

        {/* Right: Quick Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button 
            id="btn-interactive-demo"
            className="btn-primary" 
            onClick={onOpenDemo}
            title="Start 2-Minute Prototype Guided Demonstration"
            style={{ fontSize: '0.85rem', padding: '7px 14px' }}
          >
            <Play size={15} />
            <span>2-Min Demo</span>
          </button>

          <button 
            id="btn-presentation-deck"
            className="btn-secondary" 
            onClick={onOpenPresentation}
            title="View 5-Slide Technical Architecture Deck"
            style={{ fontSize: '0.85rem', padding: '7px 14px' }}
          >
            <Presentation size={15} />
            <span>5-Slide Deck</span>
          </button>

          <button 
            id="btn-generate-report"
            className="btn-secondary" 
            onClick={onOpenReport}
            title="Generate Official Supervisory Assessment Report"
            style={{ fontSize: '0.85rem', padding: '7px 14px' }}
          >
            <FileText size={15} />
            <span>Report</span>
          </button>

          <button 
            id="btn-reset-demo-state"
            onClick={onResetData}
            title="Reset Environment to Initial State"
            style={{ 
              background: 'transparent', 
              border: '1px solid #334155', 
              color: '#94a3b8', 
              borderRadius: '8px', 
              padding: '8px', 
              cursor: 'pointer' 
            }}
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav style={{ display: 'flex', gap: '8px', marginTop: '16px', overflowX: 'auto', paddingBottom: '4px' }}>
        {[
          { id: 'portfolio', label: 'Portfolio Overview', icon: Layers },
          { id: 'entity', label: 'Entity Deep Dive', icon: Shield },
          { id: 'execution_gap', label: 'Execution Gaps', icon: RefreshCw },
          { id: 'negative_space', label: 'Negative Space', icon: Lock },
          { id: 'peer_benchmark', label: 'Peer Benchmarking', icon: Cpu },
          { id: 'evidence', label: 'Evidence & Graph Explorer', icon: Layers },
          { id: 'review_queue', label: 'Manual Review Queue', icon: FileText },
          { id: 'local_ai', label: 'Local AI Assistant', icon: Cpu },
          { id: 'ingestion', label: 'Data Ingestion & DQ', icon: Database },
          { id: 'benchmark', label: 'Validation Benchmark', icon: Award },
          { id: 'audit', label: 'Cryptographic Audit Trail', icon: Lock },
        ].map((tab) => {

          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? '#38bdf8' : '#94a3b8',
                background: isActive ? 'rgba(56, 189, 248, 0.12)' : 'transparent',
                border: isActive ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap'
              }}
            >
              <Icon size={15} color={isActive ? '#38bdf8' : '#64748b'} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
};
