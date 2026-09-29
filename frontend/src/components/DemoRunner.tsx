import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, ChevronRight, ChevronLeft, X, Clock, CheckCircle2, Shield } from 'lucide-react';

interface DemoRunnerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tabId: string) => void;
  onSelectEntity: (cseId: string) => void;
}

const DEMO_STEPS = [
  {
    id: 1,
    timeRange: '0:00 – 0:15',
    title: 'Data Ingestion & Quality Validation Gateway',
    tab: 'entity',
    cseId: 'CSE-017',
    summary: 'Upload & validate periodic operational submission from Northern Power Grid Corporation (CSE-017).',
    script: 'SAT-SA operates strictly inside an air-gapped environment. We ingest 1.2 Million alerts, 42,000 cases, and 8,400 assets. Before running analytics, the validation engine confirms 96% completeness, ensuring absence of evidence is not mistaken for evidence of absence.',
    highlight: 'Data Completeness: 96.0% • 1.2M Alerts • 42K Cases'
  },
  {
    id: 2,
    timeRange: '0:15 – 0:30',
    title: 'Portfolio Supervisory Dashboard',
    tab: 'portfolio',
    cseId: 'CSE-017',
    summary: 'Executive overview identifying entities where operational evidence diverges from self-assessments.',
    script: 'The portfolio dashboard immediately flags CSE-017 with an urgent Supervisory Attention Indicator of 78/100 and 93% evidence confidence. While banks and transit operators exhibit nominal scores, the power grid demands immediate scrutiny.',
    highlight: 'Entities Requiring Attention: 1 (CSE-017, Score: 78/100)'
  },
  {
    id: 3,
    timeRange: '0:30 – 0:55',
    title: 'Execution Gap: Critical Alerts Closed Without Escalation',
    tab: 'execution_gap',
    cseId: 'CSE-017',
    summary: 'Detecting critical incidents resolved with zero escalation and rapid 11-minute closure.',
    script: 'SAT-SA exposes a severe execution gap: 47 critical P1 alerts closed with a median time of 11 minutes (vs 4.8 hours peer median). Even worse, cases C-1021 and C-1044 were closed with zero escalation to the CISO, violating governance mandates.',
    highlight: 'Median Closure: 11 mins vs 4.8 hr peer • Missing Escalations: Cases C-1021, C-1044'
  },
  {
    id: 4,
    timeRange: '0:55 – 1:20',
    title: 'Negative Space: Critical Asset Monitoring Blind Spot',
    tab: 'negative_space',
    cseId: 'CSE-017',
    summary: 'Detecting what should have happened but is completely absent from operational telemetry.',
    script: 'Negative-space analytics asks: "What should exist but is missing?" In asset inventory, SCADA-RTU-TRANS-01 is marked with mandatory monitoring expectation, yet observed operational alerts equal exactly ZERO across 90 days. A critical monitoring blind spot.',
    highlight: 'SCADA-RTU-TRANS-01: Monitoring Expected = YES, Observed Activity = 0 Alerts'
  },
  {
    id: 5,
    timeRange: '1:20 – 1:40',
    title: 'Peer Benchmarking Matrix',
    tab: 'peer_benchmark',
    cseId: 'CSE-017',
    summary: 'Interpreting CSE behavior relative to comparable Power Sector Cohort A.',
    script: 'Entities are never judged against a generic baseline. CSE-017 is benchmarked against 14 comparable power grid operators. The 11-minute closure and 5% escalation rate sit far below the 25th percentile, confirming a statistically abnormal posture.',
    highlight: 'Cohort: Power Sector Cohort A • Alignment Score: 42/100 (Outlier)'
  },
  {
    id: 6,
    timeRange: '1:40 – 1:55',
    title: '7-Step Evidence Traceability & Examiner Disposition',
    tab: 'evidence',
    cseId: 'CSE-017',
    summary: 'Complete drill-down from source packet hash to binding human examiner decision.',
    script: 'Every finding follows our 7-step evidence chain: Source Record to Derived Feature to Detected Signal to Supervisory Finding. The examiner reviews the supporting records, makes a binding disposition, and logs it into an immutable SHA-256 chained audit ledger.',
    highlight: 'Source Record (A-8821) -> Feature -> Signal -> Finding -> Human Disposition'
  },
  {
    id: 7,
    timeRange: '1:55 – 2:00',
    title: 'Core Supervisory Principle & Conclusion',
    tab: 'entity',
    cseId: 'CSE-017',
    summary: 'Human-in-the-Loop decision support for national cyber infrastructure protection.',
    script: 'SAT-SA does not replace supervisory judgement. It identifies where expert attention is most valuable and provides the evidence required to support that judgement.',
    highlight: 'SAT-SA: Detect -> Explain -> Prioritize -> Verify -> Assure'
  }
];

export const DemoRunner: React.FC<DemoRunnerProps> = ({
  isOpen,
  onClose,
  onNavigateTab,
  onSelectEntity
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const step = DEMO_STEPS[currentStepIndex];

  useEffect(() => {
    if (isOpen) {
      onSelectEntity(step.cseId);
      onNavigateTab(step.tab);
    }
  }, [currentStepIndex, isOpen]);

  useEffect(() => {
    let timer: any;
    if (isPlaying && isOpen) {
      timer = setTimeout(() => {
        if (currentStepIndex < DEMO_STEPS.length - 1) {
          setCurrentStepIndex(prev => prev + 1);
        } else {
          setIsPlaying(false);
        }
      }, 15000); // 15 seconds per step = ~105s total demo
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentStepIndex, isOpen]);

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      width: '540px',
      background: 'rgba(15, 23, 42, 0.95)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(56, 189, 248, 0.5)',
      borderRadius: '16px',
      boxShadow: '0 20px 50px rgba(0,0,0,0.8), 0 0 25px rgba(56, 189, 248, 0.2)',
      zIndex: 2000,
      padding: '20px 24px',
      animation: 'modal-appear 0.25s ease-out'
    }}>
      
      {/* Header bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444' }} className="pulse-badge" />
          <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#f8fafc', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            2-Minute Demonstration Flow (Section 39)
          </span>
          <span className="badge badge-med">{step.timeRange}</span>
        </div>

        <button 
          onClick={onClose}
          style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
        >
          <X size={18} />
        </button>
      </div>

      {/* Step Content */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '0.75rem', color: '#38bdf8', fontWeight: 700, textTransform: 'uppercase' }}>
          Step {step.id} of {DEMO_STEPS.length}: {step.title}
        </div>
        <h4 style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', marginTop: '2px' }}>
          {step.summary}
        </h4>
        <p style={{ fontSize: '0.8rem', color: '#cbd5e1', marginTop: '8px', lineHeight: 1.5, background: 'rgba(15, 23, 42, 0.6)', padding: '10px 12px', borderRadius: '8px', borderLeft: '3px solid #38bdf8' }}>
          "{step.script}"
        </p>

        <div style={{ marginTop: '8px', fontSize: '0.75rem', color: '#fcd34d', fontWeight: 600 }}>
          &bull; Focal Evidence: {step.highlight}
        </div>
      </div>

      {/* Player Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #334155', paddingTop: '12px' }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            className="btn-secondary"
            onClick={() => setCurrentStepIndex(Math.max(0, currentStepIndex - 1))}
            disabled={currentStepIndex === 0}
            style={{ padding: '6px 10px', fontSize: '0.75rem' }}
          >
            <ChevronLeft size={14} />
            <span>Prev</span>
          </button>

          <button
            className={isPlaying ? 'btn-danger' : 'btn-primary'}
            onClick={() => setIsPlaying(!isPlaying)}
            style={{ padding: '6px 14px', fontSize: '0.75rem' }}
          >
            {isPlaying ? <Pause size={14} /> : <Play size={14} />}
            <span>{isPlaying ? 'Pause Demo' : 'Play Tour'}</span>
          </button>

          <button
            className="btn-secondary"
            onClick={() => setCurrentStepIndex(Math.min(DEMO_STEPS.length - 1, currentStepIndex + 1))}
            disabled={currentStepIndex === DEMO_STEPS.length - 1}
            style={{ padding: '6px 10px', fontSize: '0.75rem' }}
          >
            <span>Next</span>
            <ChevronRight size={14} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: '4px' }}>
          {DEMO_STEPS.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setCurrentStepIndex(idx)}
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                background: currentStepIndex === idx ? '#38bdf8' : '#334155',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            />
          ))}
        </div>
      </div>

    </div>
  );
};
