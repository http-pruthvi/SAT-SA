"""
Comprehensive Unit & Integration Test Suite for SAT-SA Analytics
NCIIPC Supervisory Assessment of Critical Sector Entities
Verifies:
1. Data Quality and Schema Validation scoring
2. Rapid Closure Execution Gap detection
3. Repetitive Investigation narrative clustering
4. Critical Alert Without Escalation detection
5. Unremediated Repeated Alerts detection
6. Negative Space Critical Asset Monitoring Blind Spot detection
7. Peer Benchmarking cohort comparison
8. Prioritized Review Queue formula scoring
9. Immutable cryptographic audit log chain verification
"""

import pytest
from backend.validation.data_quality import DataQualityEngine
from analytics.execution_gap.rapid_closure import RapidClosureDetector
from analytics.execution_gap.repetitive_investigation import RepetitiveInvestigationDetector
from analytics.execution_gap.unsupervised_escalation import UnsupervisedEscalationDetector
from analytics.execution_gap.unremediated_alerts import UnremediatedAlertsDetector
from analytics.negative_space.monitoring_blindspots import MonitoringBlindspotDetector
from analytics.negative_space.missing_categories import MissingCategoriesDetector
from analytics.peer_benchmark.cohorts import PeerBenchmarkEngine
from backend.evidence.engine import EvidenceFindingEngine
from backend.audit.logger import AuditLogger
from datasets.sample.generator import generate_sample_datasets

def test_data_quality_engine():
    data = generate_sample_datasets()
    rec = data["sample_records"]
    engine = DataQualityEngine()
    dq = engine.evaluate_submission(rec["alerts"], rec["cases"], rec["assets"])

    assert dq.completeness_score >= 90.0, "Expected high completeness score"
    assert dq.schema_validity_score >= 95.0, "Expected high schema validity"
    assert dq.duplicate_rate <= 0.05, "Expected low duplicate rate"
    assert dq.overall_quality_score >= 85.0, "Expected overall quality >= 85"

def test_rapid_closure_detector():
    data = generate_sample_datasets()
    rec = data["sample_records"]
    detector = RapidClosureDetector(critical_closure_threshold_minutes=30.0, peer_median_hours=4.8)
    res = detector.analyze(rec["cases"], rec["alerts"])

    assert res["detected"] is True, "Rapid closure should be detected on CSE-017"
    assert res["median_closure_minutes"] <= 15.0, "Median closure time should match ~11 mins"
    assert len(res["flagged_case_ids"]) >= 5, "Multiple critical cases should be flagged"

def test_repetitive_investigation_detector():
    data = generate_sample_datasets()
    rec = data["sample_records"]
    detector = RepetitiveInvestigationDetector(similarity_threshold=0.85, min_cluster_size=5)
    res = detector.analyze(rec["cases"])

    assert res["detected"] is True, "Repetitive boilerplate investigations should be detected"
    assert res["repetitive_case_count"] >= 20, "Should detect at least 20 boilerplate cases"
    assert len(res["clusters"]) > 0, "Should form at least one cluster"

def test_unsupervised_escalation_detector():
    data = generate_sample_datasets()
    rec = data["sample_records"]
    detector = UnsupervisedEscalationDetector()
    res = detector.analyze(rec["cases"], rec["alerts"])

    assert res["detected"] is True, "Unsupervised critical cases must be detected"
    assert "C-1021" in res["flagged_case_ids"], "C-1021 must be flagged for missing escalation"
    assert "C-1044" in res["flagged_case_ids"], "C-1044 must be flagged for missing escalation"

def test_unremediated_alerts_detector():
    data = generate_sample_datasets()
    rec = data["sample_records"]
    detector = UnremediatedAlertsDetector(min_alert_threshold=15)
    res = detector.analyze(rec["alerts"], rec["cases"], rec["assets"])

    assert res["detected"] is True, "Unremediated alerts should be detected"
    flagged_ids = [fa["asset_id"] for fa in res["flagged_assets"]]
    assert "DB-SERVER-07" in flagged_ids, "DB-SERVER-07 must be flagged for repeated alerts without remediation"

def test_monitoring_blindspots_negative_space():
    data = generate_sample_datasets()
    rec = data["sample_records"]
    detector = MonitoringBlindspotDetector()
    res = detector.analyze(rec["assets"], rec["alerts"])

    assert res["detected"] is True, "Monitoring blind spots should be flagged"
    zero_ids = [za["asset_id"] for za in res["zero_activity_assets"]]
    assert "SCADA-RTU-TRANS-01" in zero_ids, "Critical SCADA RTU with 0 alerts must be flagged"
    assert "RTU-SUBSTATION-04" in zero_ids, "Substation RTU with 0 alerts must be flagged"

def test_peer_benchmark_engine():
    engine = PeerBenchmarkEngine()
    # CSE-017 metrics: 11 mins closure (0.18h), 0 escalation rate, etc.
    metrics = {
        "closure_time_hours": 0.18,
        "escalation_rate": 0.05,
        "investigation_depth": 1.2,
        "repeat_alert_rate": 0.35,
        "critical_asset_coverage": 0.60,
        "narrative_similarity_ratio": 0.65
    }
    comp = engine.evaluate_entity("Power & Energy Grid Cohort A", metrics)
    assert comp["peer_count"] > 0
    assert comp["comparisons"]["closure_time_hours"]["is_anomalous"] is True, "0.18h vs 4.8h median must be flagged anomalous"
    assert comp["comparisons"]["critical_asset_coverage"]["is_anomalous"] is True, "60% coverage vs 94% median must be anomalous"

def test_review_priority_scoring():
    engine = EvidenceFindingEngine()
    score = engine.calculate_priority_score(
        signal_strength=1.0,
        evidence_confidence=0.95,
        supervisory_relevance=1.0,
        anomaly_novelty=0.9,
        potential_impact=1.0,
        data_reliability=0.96
    )
    assert 90.0 <= score <= 100.0, f"Expected top priority score, got {score}"

def test_audit_logger_cryptographic_integrity():
    logger = AuditLogger()
    e1 = logger.log_action("Examiner_1", "REVIEW_DISPOSITION", "v1.4", "SAT-EXE-00421", "v1.4.2", "Pending", "Accepted", "Accepted", None)
    e2 = logger.log_action("Examiner_2", "OVERRIDE_PRIORITY", "v1.4", "SAT-NEG-00108", "v1.4.2", "Pending", "Dismissed", "Dismissed", "Known network maintenance window")

    status = logger.verify_integrity()
    assert status["valid"] is True, "Audit chain integrity check must pass"
    assert status["entries_checked"] == 2
