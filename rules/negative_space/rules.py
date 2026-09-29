"""
Supervisory Negative-Space Rules Catalog for Sentinel-X
Rules for monitoring blind spots, missing attack categories, and omitted lifecycle stages.
"""

from typing import Dict, Any

NEGATIVE_SPACE_RULES = {
    "R-NEG-001": {
        "rule_id": "R-NEG-001",
        "category": "Negative Space",
        "title": "Critical Asset Telemetry Absence (Monitoring Blind Spot)",
        "version": "1.4.0",
        "description": "Flags registered Critical / Tier-1 systems where monitoring expectation is True, data quality is validated high, yet observed security activity equals zero.",
        "parameters": {
            "min_data_quality_required": 85.0,
            "min_coverage_confidence": 70.0,
            "max_observed_alerts": 0
        },
        "threshold": 0,
        "evidence_requirements": ["asset_id", "criticality", "monitoring_expectation", "observed_alerts", "data_quality_score"],
        "confidence_calculation": "min(0.98, (data_quality_score / 100.0) * 0.95)",
        "explanation_template": "Critical infrastructure system {asset_id} registered with active monitoring mandate produced ZERO security events over the assessment period despite validated high dataset completeness."
    },
    "R-NEG-002": {
        "rule_id": "R-NEG-002",
        "category": "Negative Space",
        "title": "Suppression of Canonical Threat Telemetry Categories",
        "version": "1.1.0",
        "description": "Identifies total absence of expected threat telemetry (Privilege Escalation, Lateral Movement, C2) from monitored enterprise/OT sensors.",
        "parameters": {
            "required_categories": ["Privilege Escalation", "Lateral Movement", "Command & Control (C2)"]
        },
        "threshold": 0,
        "evidence_requirements": ["observed_categories", "total_alert_volume"],
        "confidence_calculation": "0.88",
        "explanation_template": "Telemetry from {cse_id} contains zero records for {category}, indicating logging pipeline disconnect or sensor blind spot."
    }
}
