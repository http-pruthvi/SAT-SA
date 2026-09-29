"""
Supervisory Rule Catalog for SAT-SA
NCIIPC Supervisory Assessment of Critical Sector Entities
Defines deterministic, auditable rules with threshold configs, rule IDs, and rationales.
"""

from typing import Dict, Any, List

SUPERVISORY_RULES = {
    "R-DET-001": {
        "rule_id": "R-DET-001",
        "category": "Detection",
        "title": "Critical Asset Telemetry Absence (Negative Space)",
        "description": "Flags critical systems where monitoring expectation is True but alert count equals zero over assessment period.",
        "version": "1.2.0",
        "severity": "Critical",
        "threshold": {"min_alerts_expected": 1, "asset_criticality": ["Critical", "High"]},
        "rationale": "Total absence of operational alerts on core infrastructure indicates monitoring blind spots or broken syslog pipelines."
    },
    "R-INV-002": {
        "rule_id": "R-INV-002",
        "category": "Investigation",
        "title": "Critical Incident Rapid Closure Anomaly (Execution Gap)",
        "description": "Flags critical/P1 cases closed in duration significantly below cohort viability threshold.",
        "version": "1.3.1",
        "severity": "Critical",
        "threshold": {"max_duration_minutes": 30.0, "min_critical_cases": 5},
        "rationale": "Sub-30 minute closures for critical incidents suggest cursory triage to artificially maintain SLA statistics."
    },
    "R-INV-003": {
        "rule_id": "R-INV-003",
        "category": "Investigation",
        "title": "Repetitive Investigation Narrative Clustering (Execution Gap)",
        "description": "Flags high narrative similarity across distinct analyst cases.",
        "version": "1.1.0",
        "severity": "High",
        "threshold": {"cosine_similarity": 0.85, "min_cluster_size": 5},
        "rationale": "High narrative repetition indicates boilerplate copy-pasting rather than tailored technical investigation."
    },
    "R-ESC-004": {
        "rule_id": "R-ESC-004",
        "category": "Escalation",
        "title": "Critical Incident Closure Without Formal Escalation (Execution Gap)",
        "description": "Identifies Critical P1 cases closed without documented notification to CISO / regulatory authority.",
        "version": "1.0.0",
        "severity": "Critical",
        "threshold": {"priority": ["P1", "Critical"], "escalations_required": 1},
        "rationale": "Critical threats handled in isolation bypass governance controls and regulatory notification requirements."
    },
    "R-OPS-005": {
        "rule_id": "R-OPS-005",
        "category": "Security Operations",
        "title": "Persistent Recurring Alerts Without Root-Cause Remediation",
        "description": "Flags assets experiencing repeated high-volume alerts across consecutive reporting periods.",
        "version": "1.2.0",
        "severity": "High",
        "threshold": {"min_alerts_per_month": 15, "min_months": 2},
        "rationale": "Recurring unresolved alerts consume analyst capacity and allow threat actors to blend into alert noise."
    }
}

class RuleCatalogEngine:
    def __init__(self):
        self.rules = SUPERVISORY_RULES

    def get_all_rules(self) -> List[Dict[str, Any]]:
        return list(self.rules.values())

    def get_rule(self, rule_id: str) -> Dict[str, Any]:
        return self.rules.get(rule_id, {})
