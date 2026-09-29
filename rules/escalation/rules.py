"""
Supervisory Escalation Rules Catalog for Sentinel-X
Rules for missing or delayed incident escalations.
"""

from typing import Dict, Any

ESCALATION_RULES = {
    "R-ESC-001": {
        "rule_id": "R-ESC-001",
        "category": "Escalation",
        "title": "Critical Incident Resolution Without Documented Escalation",
        "version": "1.3.0",
        "description": "Identifies Critical P1 cases closed without documented notification to CISO, Tier-3 Incident Response, or regulatory authorities.",
        "parameters": {
            "required_priority": ["P1", "Critical"],
            "escalation_count_expected": 1
        },
        "threshold": 0,
        "evidence_requirements": ["case_id", "priority", "status", "escalations"],
        "confidence_calculation": "0.95",
        "explanation_template": "{count} Critical / P1 incidents closed without any recorded escalation to higher authority, violating expected incident management workflows."
    },
    "R-ESC-002": {
        "rule_id": "R-ESC-002",
        "category": "Escalation",
        "title": "Delayed Escalation Beyond Mandatory Governance Window",
        "version": "1.0.0",
        "description": "Flags critical incidents where escalation timestamp exceeded 60 minutes from initial open timestamp.",
        "parameters": {
            "max_escalation_delay_minutes": 60.0
        },
        "threshold": 60.0,
        "evidence_requirements": ["case_id", "open_timestamp", "escalation_timestamp"],
        "confidence_calculation": "0.88",
        "explanation_template": "Case {case_id} escalation occurred after {delay_mins} minutes, exceeding the 60-minute regulatory notification mandate."
    }
}
