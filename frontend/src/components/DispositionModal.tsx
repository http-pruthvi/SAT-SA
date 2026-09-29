import React, { useState } from 'react';
import { SupervisoryFinding } from '../types';
import { Shield, CheckCircle, XCircle, HelpCircle, AlertTriangle, X, Lock } from 'lucide-react';
import confetti from 'canvas-confetti';

interface DispositionModalProps {
  finding: SupervisoryFinding | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmitDecision: (
    findingId: string,
    decision: string,
    dispositionNotes: string,
    overrideReason?: string
  ) => Promise<void>;
}

export const DispositionModal: React.FC<DispositionModalProps> = ({
  finding,
  isOpen,
  onClose,
  onSubmitDecision
}) => {
  const [decision, setDecision] = useState<string>('Accepted');
  const [notes, setNotes] = useState<string>('');
  const [overrideReason, setOverrideReason] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!isOpen || !finding) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmitDecision(finding.finding_id, decision, notes, overrideReason);
      if (decision === 'Accepted' || decision === 'Escalate for Inspection') {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      }
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const decisionOptions = [
    {
      value: 'Accepted',
      label: 'Accept Finding',
      desc: 'Affirm the operational supervisory signal as a valid execution gap or negative space finding.',
      color: '#ef4444',
      icon: CheckCircle
    },
    {
      value: 'Escalate for Inspection',
      label: 'Escalate for On-Site Inspection',
      desc: 'Formulate an on-site supervisory review mandate for deep forensic verification.',
      color: '#f59e0b',
      icon: AlertTriangle
    },
    {
      value: 'Requires Clarification',
      label: 'Request Entity Clarification',
      desc: 'Issue a formal regulatory inquiry to the CSE requesting explanation of the evidence gap.',
      color: '#3b82f6',
      icon: HelpCircle
    },
    {
      value: 'Dismissed',
      label: 'Dismiss / Override Finding',
      desc: 'Declare signal benign or justified by known maintenance/operational factors. Mandatory override rationale required.',
      color: '#10b981',
      icon: XCircle
    }
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '680px', padding: '28px' }}>
        
        {/* Modal Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #334155', paddingBottom: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="mono" style={{ fontSize: '0.8rem', color: '#38bdf8', fontWeight: 800 }}>
                {finding.finding_id}
              </span>
              <span className="badge badge-med">Human Supervisory Judgement</span>
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: '4px', color: '#f8fafc' }}>
              Record Examiner Disposition
            </h3>
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '2px' }}>
              {finding.signal_title}
            </p>
          </div>

          <button 
            onClick={onClose} 
            style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px' }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
          
          <label style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f1f5f9', display: 'block', marginBottom: '10px' }}>
            Select Supervisory Disposition:
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px', marginBottom: '20px' }}>
            {decisionOptions.map(opt => {
              const Icon = opt.icon;
              const isSelected = decision === opt.value;
              return (
                <div
                  key={opt.value}
                  id={`opt-decision-${opt.value.replace(/\s+/g, '-').toLowerCase()}`}
                  onClick={() => setDecision(opt.value)}
                  style={{
                    padding: '12px 16px',
                    borderRadius: '8px',
                    background: isSelected ? 'rgba(30, 41, 59, 0.9)' : 'rgba(15, 23, 42, 0.6)',
                    border: isSelected ? `2px solid ${opt.color}` : '1px solid #334155',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    transition: 'all 0.15s'
                  }}
                >
                  <Icon size={18} color={opt.color} style={{ marginTop: '2px' }} />
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 700, color: isSelected ? '#f8fafc' : '#cbd5e1' }}>
                      {opt.label}
                    </div>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '2px' }}>
                      {opt.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mandatory Override Field if Dismissed */}
          {decision === 'Dismissed' && (
            <div style={{ marginBottom: '18px', padding: '14px', borderRadius: '8px', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
              <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fcd34d', display: 'block', marginBottom: '6px' }}>
                * Mandatory Examiner Override Justification:
              </label>
              <textarea
                id="input-override-reason"
                required
                rows={2}
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="Explain why the automated supervisory finding was dismissed (e.g., known maintenance window, compensating physical airgap)..."
                style={{
                  width: '100%',
                  background: '#090d16',
                  border: '1px solid #475569',
                  borderRadius: '6px',
                  color: '#fff',
                  padding: '8px 12px',
                  fontSize: '0.85rem',
                  outline: 'none'
                }}
              />
            </div>
          )}

          {/* Examiner Notes */}
          <div style={{ marginBottom: '22px' }}>
            <label style={{ fontSize: '0.8rem', fontWeight: 700, color: '#cbd5e1', display: 'block', marginBottom: '6px' }}>
              Examiner Assessment Notes & Directive:
            </label>
            <textarea
              id="input-examiner-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Record supervisory observations, directives for CSE management, or instructions for follow-up inspection..."
              style={{
                width: '100%',
                background: '#090d16',
                border: '1px solid #334155',
                borderRadius: '6px',
                color: '#fff',
                padding: '10px 12px',
                fontSize: '0.85rem',
                outline: 'none'
              }}
            />
          </div>

          {/* Cryptographic notice */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.08)', marginBottom: '20px' }}>
            <Lock size={15} color="#38bdf8" />
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
              This action will be immutably recorded with SHA-256 integrity chaining in the NCIIPC supervisory audit ledger.
            </span>
          </div>

          {/* Modal Actions */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              id="btn-submit-disposition"
              type="submit"
              className="btn-primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Recording Ledger...' : 'Commit Binding Disposition'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
