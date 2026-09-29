"""
Canonical Data Models for SAT-SA (Supervisory Analytics Tool for SOC Assessment)
NCIIPC Supervisory Assessment of Critical Sector Entities (CSEs)
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime
from enum import Enum

class SeverityLevel(str, Enum):
    CRITICAL = "Critical"
    HIGH = "High"
    MEDIUM = "Medium"
    LOW = "Low"
    INFO = "Informational"

class AssetCriticality(str, Enum):
    CRITICAL = "Critical"
    HIGH = "High"
    MEDIUM = "Medium"
    LOW = "Low"

class CaseStatus(str, Enum):
    OPEN = "Open"
    INVESTIGATING = "Investigating"
    CLOSED = "Closed"
    ESCALATED = "Escalated"

class ExaminerDecision(str, Enum):
    ACCEPTED = "Accepted"
    DISMISSED = "Dismissed"
    REQUIRES_CLARIFICATION = "Requires Clarification"
    ESCALATE_FOR_INSPECTION = "Escalate for Inspection"
    PENDING_REVIEW = "Pending Review"

class Alert(BaseModel):
    alert_id: str
    timestamp: str
    severity: SeverityLevel
    category: str
    source: str
    asset_id: str
    status: str
    disposition: str
    closure_timestamp: Optional[str] = None
    closure_duration_minutes: Optional[float] = None
    raw_payload_hash: Optional[str] = None

class Investigation(BaseModel):
    investigation_id: str
    case_id: str
    investigator: str
    actions_performed: List[str] = Field(default_factory=list)
    findings: str
    investigation_notes: str
    evidence_count: int = 0
    investigation_duration_minutes: float = 0.0
    timestamp: str

class Escalation(BaseModel):
    escalation_id: str
    case_id: str
    escalation_type: str
    timestamp: str
    reason: str
    recipient_role: str
    acknowledgement_received: bool = False

class Case(BaseModel):
    case_id: str
    related_alerts: List[str] = Field(default_factory=list)
    open_timestamp: str
    close_timestamp: Optional[str] = None
    priority: str
    status: CaseStatus
    investigator: str
    investigations: List[Investigation] = Field(default_factory=list)
    escalations: List[Escalation] = Field(default_factory=list)
    closure_duration_hours: Optional[float] = None

class Asset(BaseModel):
    asset_id: str
    name: str
    criticality: AssetCriticality
    environment: str
    system_type: str
    owner: str
    monitoring_expectation: bool = True
    observed_alert_count: int = 0
    observed_case_count: int = 0
    last_seen_timestamp: Optional[str] = None

class DataQualityReport(BaseModel):
    completeness_score: float
    schema_validity_score: float
    duplicate_rate: float
    timestamp_integrity: float
    unmapped_assets_rate: float
    overall_quality_score: float
    total_alerts: int
    total_cases: int
    total_assets: int
    submission_period: str
    notes: List[str] = Field(default_factory=list)

class SupervisoryAttentionIndicator(BaseModel):
    detection_score: float = Field(..., description="Out of 25")
    investigation_score: float = Field(..., description="Out of 25")
    escalation_score: float = Field(..., description="Out of 20")
    incident_response_score: float = Field(..., description="Out of 15")
    security_operations_score: float = Field(..., description="Out of 10")
    governance_score: float = Field(..., description="Out of 5")
    total_score: float = Field(..., description="Out of 100")
    evidence_confidence: float = Field(..., description="Percentage 0-100")
    dimension_drilldowns: Dict[str, Any] = Field(default_factory=dict)

class EvidenceChainItem(BaseModel):
    source_record_id: str
    source_type: str  # alert, case, investigation, escalation, asset
    derived_feature: str
    detected_signal: str
    analytical_reason: str
    timestamp: str
    record_summary: Dict[str, Any] = Field(default_factory=dict)

class SupervisoryFinding(BaseModel):
    finding_id: str
    category: str  # Execution Gap, Negative Space, Statistical Anomaly, Workflow Bottleneck
    subcategory: str
    entity_id: str
    entity_name: str
    period: str
    signal_title: str
    observed_evidence: str
    supporting_cases: List[str] = Field(default_factory=list)
    supporting_alerts: List[str] = Field(default_factory=list)
    supporting_assets: List[str] = Field(default_factory=list)
    investigation_duration_median: Optional[str] = None
    peer_benchmark_median: Optional[str] = None
    narrative_similarity_ratio: Optional[str] = None
    confidence: float
    severity: SeverityLevel
    priority_score: float
    recommended_examiner_action: str
    status: ExaminerDecision = ExaminerDecision.PENDING_REVIEW
    examiner_decision: Optional[ExaminerDecision] = None
    examiner_disposition_notes: Optional[str] = None
    examiner_override_reason: Optional[str] = None
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[str] = None
    evidence_chain: List[EvidenceChainItem] = Field(default_factory=list)
    analytical_breakdown: Dict[str, Any] = Field(default_factory=dict)

class ReviewQueueItem(BaseModel):
    queue_id: str
    priority_rank: int
    priority_score: float
    finding_id: str
    entity_id: str
    entity_name: str
    finding_type: str
    severity: SeverityLevel
    evidence_strength: str  # High, Very High, Moderate
    evidence_confidence: float
    recommended_sample_size: int
    recommended_sample_case_ids: List[str] = Field(default_factory=list)
    status: ExaminerDecision = ExaminerDecision.PENDING_REVIEW

class AuditLogEntry(BaseModel):
    log_id: str
    timestamp: str
    examiner_user: str
    action: str
    dataset_version: str
    finding_id: Optional[str] = None
    rule_or_model_version: str
    previous_state: Optional[str] = None
    new_state: Optional[str] = None
    examiner_decision: Optional[str] = None
    override_reason: Optional[str] = None
    checksum_sha256: str

class CSE(BaseModel):
    cse_id: str
    name: str
    sector: str
    peer_cohort: str
    submission_period: str
    data_quality: DataQualityReport
    attention_indicator: SupervisoryAttentionIndicator
    total_alerts_ingested: int
    total_cases_ingested: int
    total_assets_registered: int
