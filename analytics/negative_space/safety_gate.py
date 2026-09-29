"""
Negative-Space Safety Gate & Gating Logic for Sentinel-X
NCIIPC Supervisory Assessment of Critical Sector Entities
Enforces the Mandatory Non-Negotiable Principle:
Never interpret missing records as a supervisory weakness without first checking
data quality and expected coverage confidence.

Formula:
Observed Evidence + Expected Evidence + Data Quality + Coverage Confidence = Negative-Space Signal

If Data Quality < 85% or Coverage Confidence < 70%:
Status = INSUFFICIENT EVIDENCE (Block Negative Space Alert)
"""

from typing import Dict, Any, List

class NegativeSpaceSafetyGate:
    def __init__(self, min_dq_threshold: float = 85.0, min_coverage_confidence: float = 70.0):
        self.min_dq_threshold = min_dq_threshold
        self.min_coverage_confidence = min_coverage_confidence

    def evaluate_asset_signal(
        self,
        asset_id: str,
        asset_name: str,
        criticality: str,
        monitoring_expected: bool,
        observed_alert_count: int,
        data_quality_score: float,
        coverage_confidence: float = 90.0,
        submission_period: str = "2026-Q2"
    ) -> Dict[str, Any]:
        """
        Evaluates whether an unmonitored or silent critical asset warrants a legitimate
        Negative-Space supervisory signal or must be gated out as INSUFFICIENT EVIDENCE.
        """
        # Safety Check 1: Is monitoring explicitly expected?
        if not monitoring_expected:
            return {
                "asset_id": asset_id,
                "asset_name": asset_name,
                "status": "NON_MONITORED_BY_DESIGN",
                "is_supervisory_signal": False,
                "reason": "Asset is not flagged for continuous active security monitoring."
            }

        # Safety Check 2: Did the asset generate normal activity?
        if observed_alert_count > 2:
            return {
                "asset_id": asset_id,
                "asset_name": asset_name,
                "status": "NOMINAL_MONITORING_ACTIVE",
                "is_supervisory_signal": False,
                "reason": f"Operational activity observed ({observed_alert_count} alerts logged)."
            }

        # Safety Check 3: Check Data Quality Score
        if data_quality_score < self.min_dq_threshold:
            return {
                "asset_id": asset_id,
                "asset_name": asset_name,
                "status": "INSUFFICIENT_EVIDENCE",
                "is_supervisory_signal": False,
                "data_quality_score": data_quality_score,
                "coverage_confidence": coverage_confidence,
                "reason": (
                    f"Dataset completeness/quality ({data_quality_score:.1f}%) is below the required "
                    f"safeguard threshold ({self.min_dq_threshold}%). Silence cannot be reliably "
                    f"attributed to entity monitoring blind spots."
                )
            }

        # Safety Check 4: Check Coverage Confidence
        if coverage_confidence < self.min_coverage_confidence:
            return {
                "asset_id": asset_id,
                "asset_name": asset_name,
                "status": "INSUFFICIENT_EVIDENCE",
                "is_supervisory_signal": False,
                "data_quality_score": data_quality_score,
                "coverage_confidence": coverage_confidence,
                "reason": (
                    f"Telemetry coverage confidence ({coverage_confidence:.1f}%) is unverified. "
                    f"Inspection recommended prior to formalizing negative space signals."
                )
            }

        # Gating Passed: Genuine Negative-Space Blind Spot Signal
        is_total_blindspot = (observed_alert_count == 0)
        signal_title = (
            "Potential Critical Asset Monitoring Blind Spot (Total Silence)"
            if is_total_blindspot else
            "Potential Telemetry Suppression Anomaly (Anomalously Low Activity)"
        )

        return {
            "asset_id": asset_id,
            "asset_name": asset_name,
            "status": "VALID_NEGATIVE_SPACE_SIGNAL",
            "is_supervisory_signal": True,
            "signal_title": signal_title,
            "criticality": criticality,
            "observed_alert_count": observed_alert_count,
            "data_quality_score": data_quality_score,
            "coverage_confidence": coverage_confidence,
            "reason": (
                f"Asset is registered as Critical infrastructure with mandatory monitoring, "
                f"and dataset quality ({data_quality_score:.1f}%) is certified high. "
                f"Observed operational activity is {observed_alert_count} over {submission_period}, "
                f"confirming a high-probability monitoring blind spot or sensor pipeline failure."
            )
        }
