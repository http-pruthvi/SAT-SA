"""
Canonical Relational Database Models for Sentinel-X
NCIIPC Supervisory Assessment of Critical Sector Entities
Implements complete entity relationships with foreign keys, indexes, and full evidence provenance:
CSE -> Asset -> Alert -> Case -> Investigation -> Escalation -> Closure -> Finding -> Evidence -> AuditEvent
"""

import datetime
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, Text, DateTime,
    ForeignKey, JSON, Index
)
from sqlalchemy.orm import relationship
from backend.database import Base

class PeerCohortTable(Base):
    __tablename__ = "peer_cohorts"

    cohort_id = Column(String(64), primary_key=True, index=True)
    name = Column(String(128), nullable=False)
    sector = Column(String(64), nullable=False, index=True)
    description = Column(Text, nullable=True)
    peer_count = Column(Integer, default=1)
    metrics = Column(JSON, nullable=False)  # Distributions: p25, median, p75
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    cses = relationship("CSETable", back_populates="peer_cohort_rel")

class CSETable(Base):
    __tablename__ = "cses"

    cse_id = Column(String(64), primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    sector = Column(String(64), nullable=False, index=True)
    peer_cohort_id = Column(String(64), ForeignKey("peer_cohorts.cohort_id"), nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    peer_cohort_rel = relationship("PeerCohortTable", back_populates="cses")
    submissions = relationship("SubmissionTable", back_populates="cse", cascade="all, delete-orphan")
    assets = relationship("AssetTable", back_populates="cse", cascade="all, delete-orphan")
    alerts = relationship("AlertTable", back_populates="cse", cascade="all, delete-orphan")
    cases = relationship("CaseTable", back_populates="cse", cascade="all, delete-orphan")
    findings = relationship("FindingTable", back_populates="cse", cascade="all, delete-orphan")

class SubmissionTable(Base):
    __tablename__ = "submissions"

    submission_id = Column(String(64), primary_key=True, index=True)
    cse_id = Column(String(64), ForeignKey("cses.cse_id"), nullable=False, index=True)
    period = Column(String(32), nullable=False, index=True)
    upload_timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    dataset_version = Column(String(32), default="v1.0")
    total_alerts = Column(Integer, default=0)
    total_cases = Column(Integer, default=0)
    total_assets = Column(Integer, default=0)
    
    # Data Quality Validation metrics
    completeness_score = Column(Float, default=100.0)
    schema_validity_score = Column(Float, default=100.0)
    duplicate_rate = Column(Float, default=0.0)
    timestamp_validity_score = Column(Float, default=100.0)
    relationship_integrity_score = Column(Float, default=100.0)
    overall_quality_score = Column(Float, default=100.0)
    validation_status = Column(String(32), default="VALID")  # VALID, WARN, INSUFFICIENT_EVIDENCE
    validation_notes = Column(JSON, default=list)

    cse = relationship("CSETable", back_populates="submissions")
    alerts = relationship("AlertTable", back_populates="submission", cascade="all, delete-orphan")
    cases = relationship("CaseTable", back_populates="submission", cascade="all, delete-orphan")
    findings = relationship("FindingTable", back_populates="submission", cascade="all, delete-orphan")

class AssetTable(Base):
    __tablename__ = "assets"

    asset_id = Column(String(128), primary_key=True, index=True)
    cse_id = Column(String(64), ForeignKey("cses.cse_id"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    criticality = Column(String(32), default="Medium", index=True)  # Critical, High, Medium, Low
    environment = Column(String(64), default="Production")
    system_type = Column(String(128), default="General Server")
    owner = Column(String(128), default="IT Operations")
    monitoring_expectation = Column(Boolean, default=True, index=True)
    observed_alert_count = Column(Integer, default=0)

    cse = relationship("CSETable", back_populates="assets")
    alerts = relationship("AlertTable", back_populates="asset")

class AlertTable(Base):
    __tablename__ = "alerts"

    alert_id = Column(String(128), primary_key=True, index=True)
    submission_id = Column(String(64), ForeignKey("submissions.submission_id"), nullable=False, index=True)
    cse_id = Column(String(64), ForeignKey("cses.cse_id"), nullable=False, index=True)
    asset_id = Column(String(128), ForeignKey("assets.asset_id"), nullable=True, index=True)
    case_id = Column(String(128), ForeignKey("cases.case_id"), nullable=True, index=True)
    
    timestamp = Column(DateTime, nullable=False, index=True)
    severity = Column(String(32), default="Medium", index=True)  # Critical, High, Medium, Low, Informational
    category = Column(String(128), nullable=False, index=True)
    source = Column(String(128), nullable=False)
    status = Column(String(32), default="Closed")
    disposition = Column(String(128), default="Benign")
    closure_timestamp = Column(DateTime, nullable=True)
    closure_duration_minutes = Column(Float, nullable=True)
    raw_hash = Column(String(64), nullable=True)

    submission = relationship("SubmissionTable", back_populates="alerts")
    cse = relationship("CSETable", back_populates="alerts")
    asset = relationship("AssetTable", back_populates="alerts")
    case = relationship("CaseTable", back_populates="alerts")

class CaseTable(Base):
    __tablename__ = "cases"

    case_id = Column(String(128), primary_key=True, index=True)
    submission_id = Column(String(64), ForeignKey("submissions.submission_id"), nullable=False, index=True)
    cse_id = Column(String(64), ForeignKey("cses.cse_id"), nullable=False, index=True)
    
    priority = Column(String(32), default="P2", index=True)  # P1, P2, P3, P4 / Critical, High...
    status = Column(String(32), default="Closed", index=True)
    investigator = Column(String(128), default="Unassigned", index=True)
    open_timestamp = Column(DateTime, nullable=False, index=True)
    close_timestamp = Column(DateTime, nullable=True)
    closure_duration_hours = Column(Float, nullable=True)

    submission = relationship("SubmissionTable", back_populates="cases")
    cse = relationship("CSETable", back_populates="cases")
    alerts = relationship("AlertTable", back_populates="case")
    investigations = relationship("InvestigationTable", back_populates="case", cascade="all, delete-orphan")
    escalations = relationship("EscalationTable", back_populates="case", cascade="all, delete-orphan")
    closures = relationship("ClosureTable", back_populates="case", cascade="all, delete-orphan")

class InvestigationTable(Base):
    __tablename__ = "investigations"

    investigation_id = Column(String(128), primary_key=True, index=True)
    case_id = Column(String(128), ForeignKey("cases.case_id"), nullable=False, index=True)
    investigator = Column(String(128), nullable=False, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    actions_performed = Column(JSON, default=list)
    findings = Column(Text, default="")
    investigation_notes = Column(Text, nullable=False)
    evidence_count = Column(Integer, default=0)
    investigation_duration_minutes = Column(Float, default=0.0)

    case = relationship("CaseTable", back_populates="investigations")

class EscalationTable(Base):
    __tablename__ = "escalations"

    escalation_id = Column(String(128), primary_key=True, index=True)
    case_id = Column(String(128), ForeignKey("cases.case_id"), nullable=False, index=True)
    escalation_type = Column(String(128), nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    reason = Column(Text, nullable=False)
    recipient_role = Column(String(128), nullable=False)
    acknowledged = Column(Boolean, default=False)

    case = relationship("CaseTable", back_populates="escalations")

class ClosureTable(Base):
    __tablename__ = "closures"

    closure_id = Column(String(128), primary_key=True, index=True)
    case_id = Column(String(128), ForeignKey("cases.case_id"), nullable=False, index=True)
    closed_by = Column(String(128), nullable=False)
    close_timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    disposition_category = Column(String(64), default="Resolved")
    root_cause_notes = Column(Text, nullable=True)

    case = relationship("CaseTable", back_populates="closures")

class FindingTable(Base):
    __tablename__ = "findings"

    finding_id = Column(String(64), primary_key=True, index=True)
    submission_id = Column(String(64), ForeignKey("submissions.submission_id"), nullable=False, index=True)
    cse_id = Column(String(64), ForeignKey("cses.cse_id"), nullable=False, index=True)
    
    category = Column(String(64), nullable=False, index=True)  # Execution Gap, Negative Space, Anomaly
    subcategory = Column(String(128), nullable=False)
    period = Column(String(32), nullable=False)
    signal_title = Column(String(255), nullable=False)
    observed_evidence = Column(Text, nullable=False)
    expected_value = Column(Text, nullable=True)
    baseline_value = Column(Text, nullable=True)
    severity = Column(String(32), default="High", index=True)
    priority_score = Column(Float, default=80.0, index=True)
    confidence = Column(Float, default=90.0)
    rule_id = Column(String(64), nullable=True)
    rule_version = Column(String(32), default="v1.0")
    recommended_examiner_action = Column(Text, nullable=False)
    
    status = Column(String(64), default="Pending Review", index=True)
    examiner_decision = Column(String(64), nullable=True)
    examiner_disposition_notes = Column(Text, nullable=True)
    examiner_override_reason = Column(Text, nullable=True)
    reviewed_by = Column(String(128), nullable=True)
    reviewed_at = Column(DateTime, nullable=True)
    
    analytical_breakdown = Column(JSON, default=dict)

    cse = relationship("CSETable", back_populates="findings")
    submission = relationship("SubmissionTable", back_populates="findings")
    evidence_items = relationship("EvidenceTable", back_populates="finding", cascade="all, delete-orphan")

class EvidenceTable(Base):
    __tablename__ = "evidence"

    evidence_id = Column(String(128), primary_key=True, index=True)
    finding_id = Column(String(64), ForeignKey("findings.finding_id"), nullable=False, index=True)
    source_record_type = Column(String(32), nullable=False)  # alert, case, investigation, escalation, asset
    source_record_id = Column(String(128), nullable=False, index=True)
    derived_feature = Column(String(255), nullable=False)
    detected_signal = Column(String(255), nullable=False)
    analytical_reason = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    record_summary = Column(JSON, default=dict)
    provenance_hash = Column(String(64), nullable=True)

    finding = relationship("FindingTable", back_populates="evidence_items")

class AuditEventTable(Base):
    __tablename__ = "audit_events"

    event_id = Column(String(64), primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    user = Column(String(128), nullable=False, index=True)
    action = Column(String(128), nullable=False, index=True)
    entity_type = Column(String(64), nullable=True)
    entity_id = Column(String(128), nullable=True, index=True)
    before_state = Column(Text, nullable=True)
    after_state = Column(Text, nullable=True)
    reason = Column(Text, nullable=True)
    request_id = Column(String(64), nullable=True)
    previous_hash = Column(String(64), nullable=False)
    checksum_sha256 = Column(String(64), nullable=False)
