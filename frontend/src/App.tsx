import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { PortfolioDashboard } from './components/PortfolioDashboard';
import { EntityDashboard } from './components/EntityDashboard';
import { ExecutionGapView } from './components/ExecutionGapView';
import { NegativeSpaceView } from './components/NegativeSpaceView';
import { PeerBenchmarkView } from './components/PeerBenchmarkView';
import { EvidenceExplorer } from './components/EvidenceExplorer';
import { ReviewQueueView } from './components/ReviewQueueView';
import { LocalAIStudio } from './components/LocalAIStudio';
import { AuditLedgerView } from './components/AuditLedgerView';
import { DispositionModal } from './components/DispositionModal';
import { DemoRunner } from './components/DemoRunner';
import { PresentationDeck } from './components/PresentationDeck';
import { SupervisoryReportView } from './components/SupervisoryReportView';
import { IngestionView } from './components/IngestionView';
import { BenchmarkView } from './components/BenchmarkView';

import { PortfolioEntitySummary, SupervisoryFinding, AuditLogItem } from './types';
import { API_BASE, apiFetch } from './api';


export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('portfolio');
  const [currentCseId, setCurrentCseId] = useState<string>('CSE-017');
  
  const [portfolio, setPortfolio] = useState<PortfolioEntitySummary[]>([]);
  const [currentEntity, setCurrentEntity] = useState<any>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [auditStatus, setAuditStatus] = useState<{ valid: boolean; entries_checked?: number }>({ valid: true });

  const [selectedFinding, setSelectedFinding] = useState<SupervisoryFinding | null>(null);
  const [isDispositionModalOpen, setIsDispositionModalOpen] = useState<boolean>(false);
  const [isDemoOpen, setIsDemoOpen] = useState<boolean>(false);
  const [isPresentationOpen, setIsPresentationOpen] = useState<boolean>(false);
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Fetch portfolio data
  const fetchPortfolio = async () => {
    try {
      const res = await apiFetch(`${API_BASE}/portfolio`);
      if (res.ok) {
        const data = await res.json();
        setPortfolio(data.portfolio || []);
      }
    } catch (err) {
      console.warn('Backend not responding yet, retrying...', err);
    }
  };

  // Fetch current entity details
  const fetchEntity = async (cseId: string) => {
    try {
      const res = await apiFetch(`${API_BASE}/entity/${cseId}`);
      if (res.ok) {
        const data = await res.json();
        setCurrentEntity(data);
      }
    } catch (err) {
      console.warn(`Failed to fetch entity ${cseId}`, err);
    }
  };

  // Fetch audit logs
  const fetchAuditLogs = async () => {
    try {
      const res = await apiFetch(`${API_BASE}/audit-logs`);
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data.logs || []);
        setAuditStatus(data.integrity_status || { valid: true });
      }
    } catch (err) {
      console.warn('Failed to fetch audit logs', err);
    }
  };

  useEffect(() => {
    const initData = async () => {
      setIsLoading(true);
      await fetchPortfolio();
      await fetchEntity(currentCseId);
      await fetchAuditLogs();
      setIsLoading(false);
    };
    initData();
  }, [currentCseId]);

  const handleSelectEntity = (cseId: string, targetTab?: string) => {
    setCurrentCseId(cseId);
    fetchEntity(cseId);
    if (targetTab) {
      setActiveTab(targetTab);
    }
  };

  const handleOpenFinding = (finding: SupervisoryFinding) => {
    setSelectedFinding(finding);
    setActiveTab('evidence');
  };

  const handleOpenDispositionModal = (finding: SupervisoryFinding) => {
    setSelectedFinding(finding);
    setIsDispositionModalOpen(true);
  };

  const handleSubmitDisposition = async (
    findingId: string,
    decision: string,
    dispositionNotes: string,
    overrideReason?: string
  ) => {
    try {
      const res = await apiFetch(`${API_BASE}/disposition`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          finding_id: findingId,
          decision: decision,
          disposition_notes: dispositionNotes,
          override_reason: overrideReason,
          examiner_name: 'NCIIPC_Lead_Examiner'
        })
      });
      if (res.ok) {
        await fetchEntity(currentCseId);
        await fetchPortfolio();
        await fetchAuditLogs();
      }
    } catch (err) {
      console.error('Failed to submit disposition', err);
    }
  };

  const handleResetData = async () => {
    try {
      await apiFetch(`${API_BASE}/demo/reset`, { method: 'POST' });
      await fetchPortfolio();
      await fetchEntity(currentCseId);
      await fetchAuditLogs();
    } catch (err) {
      console.error('Failed to reset demo state', err);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Top Header */}
      <Header
        currentCseId={currentCseId}
        onSelectCse={(id) => handleSelectEntity(id)}
        onOpenDemo={() => setIsDemoOpen(true)}
        onOpenPresentation={() => setIsPresentationOpen(true)}
        onOpenReport={() => setIsReportOpen(true)}
        onResetData={handleResetData}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Content Area */}
      <main style={{ flex: 1, marginTop: '8px' }}>
        {activeTab === 'portfolio' && (
          <PortfolioDashboard
            portfolio={portfolio}
            onSelectEntity={handleSelectEntity}
          />
        )}

        {activeTab === 'entity' && (
          <EntityDashboard
            entity={currentEntity}
            onNavigateTab={setActiveTab}
            onOpenFinding={handleOpenFinding}
          />
        )}

        {activeTab === 'execution_gap' && (
          <ExecutionGapView
            entity={currentEntity}
            onOpenFinding={handleOpenFinding}
          />
        )}

        {activeTab === 'negative_space' && (
          <NegativeSpaceView
            entity={currentEntity}
            onOpenFinding={handleOpenFinding}
          />
        )}

        {activeTab === 'peer_benchmark' && (
          <PeerBenchmarkView
            entity={currentEntity}
          />
        )}

        {activeTab === 'evidence' && (
          <EvidenceExplorer
            entity={currentEntity}
            selectedFinding={selectedFinding}
            onOpenFinding={handleOpenFinding}
            onOpenDispositionModal={handleOpenDispositionModal}
          />
        )}

        {activeTab === 'review_queue' && (
          <ReviewQueueView
            queue={currentEntity?.review_queue || []}
            findings={currentEntity?.findings || []}
            onOpenDispositionModal={handleOpenDispositionModal}
            onOpenFinding={handleOpenFinding}
          />
        )}

        {activeTab === 'local_ai' && (
          <LocalAIStudio
            entity={currentEntity}
          />
        )}

        {activeTab === 'ingestion' && (
          <IngestionView />
        )}

        {activeTab === 'benchmark' && (
          <BenchmarkView />
        )}

        {activeTab === 'audit' && (
          <AuditLedgerView
            logs={auditLogs}
            integrityStatus={auditStatus}
            onRefreshLogs={fetchAuditLogs}
          />
        )}
      </main>

      {/* Disposition Modal */}
      <DispositionModal
        finding={selectedFinding}
        isOpen={isDispositionModalOpen}
        onClose={() => setIsDispositionModalOpen(false)}
        onSubmitDecision={handleSubmitDisposition}
      />

      {/* 2-Minute Demo Flow Stepper */}
      <DemoRunner
        isOpen={isDemoOpen}
        onClose={() => setIsDemoOpen(false)}
        onNavigateTab={setActiveTab}
        onSelectEntity={setCurrentCseId}
      />

      {/* 5-Slide Technical Presentation Deck */}
      <PresentationDeck
        isOpen={isPresentationOpen}
        onClose={() => setIsPresentationOpen(false)}
      />

      {/* Official Supervisory Report Dossier Modal */}
      <SupervisoryReportView
        entity={currentEntity}
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
      />

      {/* Footer Status Bar */}
      <footer style={{ padding: '12px 24px', borderTop: '1px solid rgba(51, 65, 85, 0.4)', background: '#090d16', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: '#64748b' }}>
        <div>
          <span>National Critical Information Infrastructure Protection Centre (NCIIPC)</span> • 
          <span style={{ color: '#94a3b8', marginLeft: '6px' }}>Supervisory Analytics Tool for SOC Assessment (SAT-SA)</span>
        </div>
        <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
          <span className="mono" style={{ color: '#10b981' }}>Air-Gapped Node #01</span>
          <span>•</span>
          <span className="mono" style={{ color: '#38bdf8' }}>Hash: 4a9f...e201</span>
          <span>•</span>
          <span style={{ color: '#cbd5e1' }}>Human-in-the-Loop Mode</span>
        </div>
      </footer>

    </div>
  );
};

export default App;
