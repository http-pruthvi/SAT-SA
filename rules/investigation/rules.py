"""
Supervisory Investigation Rules Catalog for Sentinel-X
Rules for rapid closure, boilerplate clustering, and evidence omissions.
"""

from typing import Dict, Any

INVESTIGATION_RULES = {
    "R-INV-001": {
        "rule_id": "R-INV-001",
        "category": "Investigation",
        "title": "Critical Incident Rapid Closure Anomaly (Execution Gap)",
        "version": "1.3.0",
        "description": "Flags Critical / P1 cases closed in durations mathematically incompatible with substantive forensic inquiry.",
        "parameters": {
            "max_duration_minutes": 30.0,
            "min_flagged_cases": 5,
            "peer_median_deviation_multiplier": 5.0
        },
        "threshold": 30.0,
        "evidence_requirements": ["case_id", "open_timestamp", "close_timestamp", "investigation_duration_minutes", "priority"],
        "confidence_calculation": "min(0.95, 0.70 + (0.25 * (1.0 - (median_duration / 30.0))))",
        "explanation_template": "{count} critical incidents closed with median duration of {median_mins} minutes vs peer benchmark median of {peer_hours} hours. Demonstrates operational rush to satisfy time-to-close metrics."
    },
    "R-INV-002": {
        "rule_id": "R-INV-002",
        "category": "Investigation",
        "title": "Repetitive Investigation Narrative Clustering (Superficial Compliance)",
        "version": "1.2.0",
        "description": "Identifies clusters of identical or near-identical investigation notes across unrelated cases.",
        "parameters": {
            "cosine_similarity_threshold": 0.85,
            "min_cluster_size": 5
        },
        "threshold": 0.85,
        "evidence_requirements": ["investigation_id", "case_id", "investigator", "investigation_notes"],
        "confidence_calculation": "min(0.95, 0.75 + (0.20 * min(1.0, cluster_size / 20.0)))",
        "explanation_template": "{cluster_size} cases share identical or template investigation narratives ('{sample_text}'). Indicates superficial copy-pasting rather than genuine forensic triage."
    },
    "R-INV-003": {
        "rule_id": "R-INV-003",
        "category": "Investigation",
        "title": "Critical Case Closed Without Technical Evidence Artifacts",
        "version": "1.1.0",
        "description": "Flags P1/Critical incidents closed where recorded technical evidence count equals zero.",
        "parameters": {
            "min_evidence_count_expected": 1,
            "priority_filter": ["P1", "Critical"]
        },
        "threshold": 0,
        "evidence_requirements": ["case_id", "evidence_count", "actions_performed"],
        "confidence_calculation": "0.90",
        "explanation_template": "Case {case_id} was closed as resolved without a single technical artifact (pcap, memory dump, hash, log snippet) attached to the record."
    }
}
