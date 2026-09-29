"""
Supervisory Monitoring & Operational Discipline Rules Catalog for Sentinel-X
Rules for recurring unresolved alerts and metric-behavior inconsistencies.
"""

from typing import Dict, Any

MONITORING_RULES = {
    "R-MON-001": {
        "rule_id": "R-MON-001",
        "category": "Security Operations",
        "title": "Persistent Recurring Alerts Without Root-Cause Remediation",
        "version": "1.2.0",
        "description": "Flags assets experiencing repeated high-volume alerts across consecutive reporting intervals without evidence of configuration patch or root-cause remediation.",
        "parameters": {
            "min_alerts_per_month": 15,
            "min_consecutive_months": 2
        },
        "threshold": 15,
        "evidence_requirements": ["asset_id", "monthly_alert_counts", "remediation_notes"],
        "confidence_calculation": "0.90",
        "explanation_template": "Asset {asset_id} produced {total_alerts} repeated alerts across multiple months without systemic root-cause resolution, permitting threat actors to blend into noise."
    },
    "R-MON-002": {
        "rule_id": "R-MON-002",
        "category": "Governance",
        "title": "Metric-Behaviour Inconsistency (SLA Gaming vs Risk Reduction)",
        "version": "1.0.0",
        "description": "Detects operations optimized specifically to satisfy time-to-close SLAs at the expense of substantive threat containment.",
        "parameters": {
            "fast_close_ratio_threshold": 0.80,
            "forensic_depth_threshold": 1.5
        },
        "threshold": 0.80,
        "evidence_requirements": ["analyst_id", "avg_investigation_depth", "avg_closure_time"],
        "confidence_calculation": "0.85",
        "explanation_template": "Disproportionate clustering of ticket closures just prior to SLA breach windows coupled with minimal investigative depth indicates metric gaming."
    }
}
