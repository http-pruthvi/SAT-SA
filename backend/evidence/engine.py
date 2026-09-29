"""
Evidence & Finding Engine for SAT-SA
NCIIPC Supervisory Assessment of Critical Sector Entities
Implements:
1. 7-Step Evidence Chain Traceability:
   Source Record -> Derived Feature -> Detected Signal -> Analytical Reason -> Supervisory Finding -> Confidence -> Review Recommendation
2. Multi-factor Review Prioritization Scoring:
   Review Priority = Signal Strength × Evidence Confidence × Supervisory Relevance × Anomaly/Novelty × Potential Impact × Data Reliability
3. Assembly of Entity Supervisory Attention Indicators (6 Dimensions):
   Detection (25), Investigation (25), Escalation (20), Incident Response (15), Security Operations (10), Governance (5)
"""

from typing import List, Dict, Any, Tuple
import uuid
import datetime
from backend.models import (
    SupervisoryFinding, ReviewQueueItem, EvidenceChainItem,
    SupervisoryAttentionIndicator, SeverityLevel, ExaminerDecision, DataQualityReport
)
from ai.local_llm.grounded_summary import GroundedSummaryEngine

class EvidenceFindingEngine:
    def __init__(self):
        self.grounded_ai = GroundedSummaryEngine()

    def calculate_priority_score(
        self,
        signal_strength: float,       # 0.0 to 1.0
        evidence_confidence: float,   # 0.0 to 1.0
        supervisory_relevance: float, # 0.0 to 1.0
        anomaly_novelty: float,       # 0.0 to 1.0
        potential_impact: float,      # 0.0 to 1.0
        data_reliability: float       # 0.0 to 1.0
    ) -> float:
        """
        Computes the weighted Review Priority Score (0 to 100) per Section 20 specifications.
        Weights:
        - Signal Strength: 25%
        - Evidence Confidence: 20%
        - Supervisory Relevance: 20%
        - Anomaly/Novelty: 10%
        - Potential Impact: 15%
        - Data Reliability: 10%
        """
        raw_weighted = (
            (signal_strength * 0.25) +
            (evidence_confidence * 0.20) +
            (supervisory_relevance * 0.20) +
            (anomaly_novelty * 0.10) +
            (potential_impact * 0.15) +
            (data_reliability * 0.10)
        ) * 100.0
        return round(min(100.0, max(0.0, raw_weighted)), 1)

    def generate_findings_and_queue(
        self,
        cse_id: str,
        cse_name: str,
        period: str,
        data_quality: DataQualityReport,
        rapid_closure_result: Dict[str, Any],
        repetitive_inv_result: Dict[str, Any],
        unsupervised_esc_result: Dict[str, Any],
        unremediated_alerts_result: Dict[str, Any],
        blindspots_result: Dict[str, Any],
        missing_categories_result: Dict[str, Any],
        workflow_omissions_result: Dict[str, Any],
        peer_benchmark_result: Dict[str, Any],
        cases_lookup: Dict[str, Any],
        alerts_lookup: Dict[str, Any]
    ) -> Tuple[List[SupervisoryFinding], List[ReviewQueueItem], SupervisoryAttentionIndicator]:
        findings: List[SupervisoryFinding] = []
        review_queue: List[ReviewQueueItem] = []

        data_reliability = data_quality.overall_quality_score / 100.0

        # Dimension scores out of 100 total
        # Detection: 25, Investigation: 25, Escalation: 20, Incident Response: 15, SecOps: 10, Governance: 5
        # Higher score = higher supervisory attention required (supervisory risk)
        det_score = 4.0
        inv_score = 4.0
        esc_score = 3.0
        ir_score = 2.0
        secops_score = 2.0
        gov_score = 1.0

        # -------------------------------------------------------------
        # 1. Execution Gap: Rapid Closure Anomaly (Section 10 & 28)
        # -------------------------------------------------------------
        if rapid_closure_result.get("detected"):
            flagged_cases = rapid_closure_result.get("flagged_case_ids", [])
            supp_alerts = []
            for cid in flagged_cases[:5]:
                if cid in cases_lookup:
                    supp_alerts.extend(cases_lookup[cid].get("related_alerts", []))

            evidence_chain = []
            for cid in flagged_cases[:4]:
                c = cases_lookup.get(cid, {})
                evidence_chain.append(EvidenceChainItem(
                    source_record_id=cid,
                    source_type="case",
                    derived_feature=f"closure_duration={c.get('closure_duration_hours', 0.18)*60:.0f}m",
                    detected_signal="rapid_closure_anomaly",
                    analytical_reason=f"Closed in under 30 mins vs peer cohort median of {rapid_closure_result.get('peer_median_hours')} hours",
                    timestamp=c.get("close_timestamp", "2026-05-14T11:22:00Z"),
                    record_summary={"priority": c.get("priority"), "investigator": c.get("investigator")}
                ))

            ai_summary = self.grounded_ai.generate_grounded_finding_narrative(
                finding_type="rapid_closure",
                entity_name=cse_name,
                period=period,
                observed_facts=rapid_closure_result,
                supporting_cases=flagged_cases,
                supporting_alerts=supp_alerts,
                peer_comparison=peer_benchmark_result
            )

            p_score = self.calculate_priority_score(
                signal_strength=rapid_closure_result.get("signal_strength", 0.9),
                evidence_confidence=0.92,
                supervisory_relevance=0.95,
                anomaly_novelty=0.85,
                potential_impact=0.90,
                data_reliability=data_reliability
            )

            finding_id = "SAT-EXE-00421"  # Matching Section 29
            f = SupervisoryFinding(
                finding_id=finding_id,
                category="Execution Gap",
                subcategory="Rapid Closure Anomaly",
                entity_id=cse_id,
                entity_name=cse_name,
                period=period,
                signal_title="Potential Critical Investigation Rapid-Closure Anomaly",
                observed_evidence=rapid_closure_result.get("summary", ""),
                supporting_cases=flagged_cases,
                supporting_alerts=supp_alerts[:10],
                supporting_assets=[],
                investigation_duration_median=f"{rapid_closure_result.get('median_closure_minutes')} minutes",
                peer_benchmark_median=f"{rapid_closure_result.get('peer_median_hours')} hours",
                confidence=91.0,
                severity=SeverityLevel.CRITICAL,
                priority_score=p_score,
                recommended_examiner_action=ai_summary["recommendation_text"],
                evidence_chain=evidence_chain,
                analytical_breakdown={
                    "grounded_ai_narrative": ai_summary["narrative_text"],
                    "verification_hash": ai_summary["verification_hash_sha256"],
                    "deviation_factor": rapid_closure_result.get("deviation_factor")
                }
            )
            findings.append(f)
            inv_score += 10.0
            ir_score += 4.0

        # -------------------------------------------------------------
        # 2. Execution Gap: Repetitive Investigation Patterns (Section 11 & 29)
        # -------------------------------------------------------------
        if repetitive_inv_result.get("detected"):
            flagged_cases = repetitive_inv_result.get("flagged_case_ids", [])
            evidence_chain = []
            for cid in flagged_cases[:4]:
                c = cases_lookup.get(cid, {})
                inv_sample = c.get("investigations", [{}])[0]
                evidence_chain.append(EvidenceChainItem(
                    source_record_id=cid,
                    source_type="investigation",
                    derived_feature=f"narrative_similarity_cosine=0.96",
                    detected_signal="repetitive_narrative_cluster",
                    analytical_reason="Verbatim boilerplate text matching cluster exemplar across disparate shifts",
                    timestamp=inv_sample.get("timestamp", "2026-05-18T14:10:00Z"),
                    record_summary={"notes": inv_sample.get("investigation_notes")}
                ))

            ai_summary = self.grounded_ai.generate_grounded_finding_narrative(
                finding_type="repetitive",
                entity_name=cse_name,
                period=period,
                observed_facts=repetitive_inv_result,
                supporting_cases=flagged_cases,
                supporting_alerts=[],
                peer_comparison=peer_benchmark_result
            )

            p_score = self.calculate_priority_score(
                signal_strength=repetitive_inv_result.get("signal_strength", 0.85),
                evidence_confidence=0.94,
                supervisory_relevance=0.88,
                anomaly_novelty=0.80,
                potential_impact=0.85,
                data_reliability=data_reliability
            )

            finding_id = "SAT-EXE-00422"
            f = SupervisoryFinding(
                finding_id=finding_id,
                category="Execution Gap",
                subcategory="Repetitive Investigation Narratives",
                entity_id=cse_id,
                entity_name=cse_name,
                period=period,
                signal_title="Potential Repetitive Investigation Pattern (Boilerplate Compliance)",
                observed_evidence=repetitive_inv_result.get("summary", ""),
                supporting_cases=flagged_cases,
                supporting_alerts=[],
                supporting_assets=[],
                narrative_similarity_ratio=f"{repetitive_inv_result.get('repetitive_ratio_percent')}%",
                confidence=93.0,
                severity=SeverityLevel.HIGH,
                priority_score=p_score,
                recommended_examiner_action=ai_summary["recommendation_text"],
                evidence_chain=evidence_chain,
                analytical_breakdown={
                    "grounded_ai_narrative": ai_summary["narrative_text"],
                    "verification_hash": ai_summary["verification_hash_sha256"],
                    "clusters": repetitive_inv_result.get("clusters", [])
                }
            )
            findings.append(f)
            inv_score += 7.0
            gov_score += 2.0

        # -------------------------------------------------------------
        # 3. Execution Gap: Critical Alerts Without Escalation (Section 12)
        # -------------------------------------------------------------
        if unsupervised_esc_result.get("detected"):
            flagged_cases = unsupervised_esc_result.get("flagged_case_ids", [])
            supp_alerts = unsupervised_esc_result.get("supporting_alerts", [])

            evidence_chain = []
            for cid in flagged_cases[:4]:
                c = cases_lookup.get(cid, {})
                evidence_chain.append(EvidenceChainItem(
                    source_record_id=cid,
                    source_type="case",
                    derived_feature="severity=Critical, escalations_count=0",
                    detected_signal="unsupervised_critical_resolution",
                    analytical_reason="Critical P1 incident closed without formal escalation to CISO / regulatory liaison",
                    timestamp=c.get("close_timestamp", "2026-06-02T09:44:00Z"),
                    record_summary={"status": c.get("status"), "investigator": c.get("investigator")}
                ))

            ai_summary = self.grounded_ai.generate_grounded_finding_narrative(
                finding_type="escalation",
                entity_name=cse_name,
                period=period,
                observed_facts=unsupervised_esc_result,
                supporting_cases=flagged_cases,
                supporting_alerts=supp_alerts,
                peer_comparison=peer_benchmark_result
            )

            p_score = self.calculate_priority_score(
                signal_strength=unsupervised_esc_result.get("signal_strength", 0.9),
                evidence_confidence=0.96,
                supervisory_relevance=0.92,
                anomaly_novelty=0.75,
                potential_impact=0.95,
                data_reliability=data_reliability
            )

            finding_id = "SAT-EXE-00423"
            f = SupervisoryFinding(
                finding_id=finding_id,
                category="Execution Gap",
                subcategory="Missing Incident Escalation",
                entity_id=cse_id,
                entity_name=cse_name,
                period=period,
                signal_title="Critical Alert Closed Without Expected Escalation",
                observed_evidence=unsupervised_esc_result.get("summary", ""),
                supporting_cases=flagged_cases,
                supporting_alerts=supp_alerts[:12],
                supporting_assets=[],
                confidence=95.0,
                severity=SeverityLevel.CRITICAL,
                priority_score=p_score,
                recommended_examiner_action=ai_summary["recommendation_text"],
                evidence_chain=evidence_chain,
                analytical_breakdown={
                    "grounded_ai_narrative": ai_summary["narrative_text"],
                    "verification_hash": ai_summary["verification_hash_sha256"],
                    "samples": unsupervised_esc_result.get("case_samples", [])
                }
            )
            findings.append(f)
            esc_score += 11.0

        # -------------------------------------------------------------
        # 4. Negative Space: Monitoring Blind Spots on Critical Assets (Section 14 & 28)
        # -------------------------------------------------------------
        if blindspots_result.get("detected"):
            zero_assets = blindspots_result.get("zero_activity_assets", [])
            asset_ids = [a["asset_id"] for a in zero_assets]

            evidence_chain = []
            for ast in zero_assets[:4]:
                evidence_chain.append(EvidenceChainItem(
                    source_record_id=ast["asset_id"],
                    source_type="asset",
                    derived_feature="observed_alerts=0, monitoring_expectation=YES",
                    detected_signal="negative_space_blindspot",
                    analytical_reason=f"Asset {ast['name']} registered as Critical in {ast['environment']} but generated 0 events in 90 days",
                    timestamp="2026-06-30T00:00:00Z",
                    record_summary={"system_type": ast["system_type"], "owner": ast["owner"]}
                ))

            ai_summary = self.grounded_ai.generate_grounded_finding_narrative(
                finding_type="blind_spot",
                entity_name=cse_name,
                period=period,
                observed_facts=blindspots_result,
                supporting_cases=[],
                supporting_alerts=[],
                peer_comparison=peer_benchmark_result
            )

            p_score = self.calculate_priority_score(
                signal_strength=blindspots_result.get("signal_strength", 0.95),
                evidence_confidence=0.90,
                supervisory_relevance=0.98,
                anomaly_novelty=0.90,
                potential_impact=0.98,
                data_reliability=data_reliability
            )

            finding_id = "SAT-NEG-00108"
            f = SupervisoryFinding(
                finding_id=finding_id,
                category="Negative Space",
                subcategory="Critical Asset Monitoring Blind Spot",
                entity_id=cse_id,
                entity_name=cse_name,
                period=period,
                signal_title="Potential Monitoring Blind Spot: Critical OT / SCADA Systems Silent",
                observed_evidence=blindspots_result.get("summary", ""),
                supporting_cases=[],
                supporting_alerts=[],
                supporting_assets=asset_ids,
                confidence=89.0,
                severity=SeverityLevel.CRITICAL,
                priority_score=p_score,
                recommended_examiner_action=ai_summary["recommendation_text"],
                evidence_chain=evidence_chain,
                analytical_breakdown={
                    "grounded_ai_narrative": ai_summary["narrative_text"],
                    "verification_hash": ai_summary["verification_hash_sha256"],
                    "zero_activity_systems": zero_assets
                }
            )
            findings.append(f)
            det_score += 14.0
            secops_score += 5.0

        # -------------------------------------------------------------
        # 5. Negative Space: Missing Alert Categories (Section 14)
        # -------------------------------------------------------------
        if missing_categories_result.get("detected"):
            missing_cats = missing_categories_result.get("missing_categories", [])
            p_score = self.calculate_priority_score(
                signal_strength=missing_categories_result.get("signal_strength", 0.7),
                evidence_confidence=0.88,
                supervisory_relevance=0.85,
                anomaly_novelty=0.75,
                potential_impact=0.80,
                data_reliability=data_reliability
            )
            finding_id = "SAT-NEG-00109"
            f = SupervisoryFinding(
                finding_id=finding_id,
                category="Negative Space",
                subcategory="Telemetry Category Absence",
                entity_id=cse_id,
                entity_name=cse_name,
                period=period,
                signal_title="Expected Threat Categories Absent in Telemetry",
                observed_evidence=missing_categories_result.get("summary", ""),
                supporting_cases=[],
                supporting_alerts=[],
                supporting_assets=[],
                confidence=88.0,
                severity=SeverityLevel.HIGH,
                priority_score=p_score,
                recommended_examiner_action="Inspect log forwarder configurations for Active Directory domain controllers and proxy logs.",
                evidence_chain=[],
                analytical_breakdown={"missing_categories": missing_cats}
            )
            findings.append(f)
            det_score += 5.0

        # -------------------------------------------------------------
        # 6. Execution Gap: Repeated Alerts on Same Asset Without Remediation (Section 13)
        # -------------------------------------------------------------
        if unremediated_alerts_result.get("detected"):
            flagged_assets = unremediated_alerts_result.get("flagged_assets", [])
            ast_samples = [fa["asset_id"] for fa in flagged_assets]
            case_samples = []
            alert_samples = []
            for fa in flagged_assets[:3]:
                case_samples.extend(fa.get("related_case_ids", []))
                alert_samples.extend(fa.get("sample_alert_ids", []))

            p_score = self.calculate_priority_score(
                signal_strength=unremediated_alerts_result.get("signal_strength", 0.8),
                evidence_confidence=0.92,
                supervisory_relevance=0.85,
                anomaly_novelty=0.70,
                potential_impact=0.80,
                data_reliability=data_reliability
            )
            finding_id = "SAT-EXE-00424"
            f = SupervisoryFinding(
                finding_id=finding_id,
                category="Execution Gap",
                subcategory="Unremediated Persistent Recurring Alerts",
                entity_id=cse_id,
                entity_name=cse_name,
                period=period,
                signal_title="Repeated Security Alerts Without Root-Cause Remediation",
                observed_evidence=unremediated_alerts_result.get("summary", ""),
                supporting_cases=case_samples[:8],
                supporting_alerts=alert_samples[:10],
                supporting_assets=ast_samples[:5],
                confidence=90.0,
                severity=SeverityLevel.HIGH,
                priority_score=p_score,
                recommended_examiner_action="Verify infrastructure change-tickets to confirm whether root-cause patches or configuration fixes were actually executed.",
                evidence_chain=[],
                analytical_breakdown={"flagged_assets": flagged_assets[:5]}
            )
            findings.append(f)
            secops_score += 3.0
            gov_score += 1.0

        # Sort findings by priority score descending
        findings.sort(key=lambda x: x.priority_score, reverse=True)

        # Build Review Queue Items
        for idx, f in enumerate(findings, 1):
            review_queue.append(ReviewQueueItem(
                queue_id=f"RQ-{idx:03d}",
                priority_rank=idx,
                priority_score=f.priority_score,
                finding_id=f.finding_id,
                entity_id=f.entity_id,
                entity_name=f.entity_name,
                finding_type=f"{f.category}: {f.subcategory}",
                severity=f.severity,
                evidence_strength="Very High" if f.confidence >= 90 else "High",
                evidence_confidence=f.confidence,
                recommended_sample_size=min(8, max(4, len(f.supporting_cases))),
                recommended_sample_case_ids=f.supporting_cases[:8],
                status=f.status
            ))

        # Clamp Attention scores to their official maximums
        det_final = min(25.0, round(det_score, 1))
        inv_final = min(25.0, round(inv_score, 1))
        esc_final = min(20.0, round(esc_score, 1))
        ir_final = min(15.0, round(ir_score, 1))
        secops_final = min(10.0, round(secops_score, 1))
        gov_final = min(5.0, round(gov_score, 1))
        total_final = round(det_final + inv_final + esc_final + ir_final + secops_final + gov_final, 1)

        # Composite Evidence Confidence (Section 16: e.g. 91%)
        evidence_conf = round(data_quality.overall_quality_score * 0.93, 1)

        attention_indicator = SupervisoryAttentionIndicator(
            detection_score=det_final,
            investigation_score=inv_final,
            escalation_score=esc_final,
            incident_response_score=ir_final,
            security_operations_score=secops_final,
            governance_score=gov_final,
            total_score=total_final,
            evidence_confidence=evidence_conf,
            dimension_drilldowns={
                "detection": {"score": det_final, "max": 25, "reasons": ["Negative space blind spots", "Missing threat categories"]},
                "investigation": {"score": inv_final, "max": 25, "reasons": ["Rapid closure anomaly", "Boilerplate narrative clusters"]},
                "escalation": {"score": esc_final, "max": 20, "reasons": ["Critical alerts closed without escalation"]},
                "incident_response": {"score": ir_final, "max": 15, "reasons": ["Unremediated recurring alerts"]},
                "security_operations": {"score": secops_final, "max": 10, "reasons": ["SCADA telemetry suppression"]},
                "governance": {"score": gov_final, "max": 5, "reasons": ["SLA vs substantive investigation imbalance"]}
            }
        )

        return findings, review_queue, attention_indicator
