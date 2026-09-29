"""
Execution Gap Module: Unsupervised Escalation Detection
Identifies Critical / P1 alerts and cases that closed or lingered without documented escalation to Tier 3 / CISO / CERT.
Severity = Critical + Escalation Expected = Yes + Escalation Record = Missing
"""

from typing import List, Dict, Any

class UnsupervisedEscalationDetector:
    def __init__(self):
        pass

    def analyze(self, cases: List[Dict[str, Any]], alerts: List[Dict[str, Any]]) -> Dict[str, Any]:
        alert_lookup = {a["alert_id"]: a for a in alerts if "alert_id" in a}
        flagged_cases = []
        supporting_alerts = []

        for c in cases:
            case_id = c.get("case_id")
            priority = c.get("priority", "")
            has_critical_alert = False

            case_alerts = [alert_lookup[aid] for aid in c.get("related_alerts", []) if aid in alert_lookup]
            for a in case_alerts:
                if a.get("severity") == "Critical":
                    has_critical_alert = True
                    supporting_alerts.append(a.get("alert_id"))

            is_critical = (priority in ["P1", "Critical"]) or has_critical_alert
            escalations = c.get("escalations", [])

            # Check if escalation record is missing despite critical severity
            if is_critical and len(escalations) == 0:
                flagged_cases.append({
                    "case_id": case_id,
                    "priority": priority,
                    "investigator": c.get("investigator", "Unassigned"),
                    "status": c.get("status", "Unknown"),
                    "related_critical_alerts": [a.get("alert_id") for a in case_alerts if a.get("severity") == "Critical"],
                    "close_timestamp": c.get("close_timestamp")
                })

        detected = len(flagged_cases) > 0
        signal_strength = min(1.0, len(flagged_cases) / 10.0)

        return {
            "detected": detected,
            "signal_title": "Critical Incidents Closed Without Documented Escalation",
            "unsupervised_critical_cases_count": len(flagged_cases),
            "flagged_case_ids": [fc["case_id"] for fc in flagged_cases],
            "supporting_alerts": list(set(supporting_alerts)),
            "case_samples": flagged_cases[:10],
            "signal_strength": round(signal_strength, 2),
            "summary": (
                f"{len(flagged_cases)} Critical / P1 cases were resolved or closed without any recorded "
                f"escalation to higher authority, violating expected incident management workflows."
            )
        }
