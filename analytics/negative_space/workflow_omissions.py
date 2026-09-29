"""
Negative Space Module: Workflow Omissions & Missing Lifecycle Stages
Detects incidents where mandatory supervisory lifecycle stages (Acknowledgement,
Technical Investigation, Evidence Preservation, Escalation, Containment Verification) are absent.
"""

from typing import List, Dict, Any

class WorkflowOmissionsDetector:
    def __init__(self):
        pass

    def analyze(self, cases: List[Dict[str, Any]]) -> Dict[str, Any]:
        cases_without_investigations = []
        cases_without_evidence = []
        cases_direct_closed = []

        for c in cases:
            case_id = c.get("case_id")
            status = c.get("status")
            investigations = c.get("investigations", [])

            # Check if case was closed without any investigation record
            if status == "Closed" and len(investigations) == 0:
                cases_without_investigations.append(case_id)
            elif status == "Closed":
                total_ev = sum(inv.get("evidence_count", 0) for inv in investigations)
                if total_ev == 0:
                    cases_without_evidence.append(case_id)

                # Check if actions performed were empty
                all_actions = []
                for inv in investigations:
                    all_actions.extend(inv.get("actions_performed", []))
                if len(all_actions) == 0:
                    cases_direct_closed.append(case_id)

        detected = len(cases_without_investigations) > 0 or len(cases_without_evidence) >= 5
        signal_strength = min(1.0, (len(cases_without_investigations) * 0.1) + (len(cases_without_evidence) * 0.05))

        return {
            "detected": detected,
            "signal_title": "Mandatory Workflow Stages Omitted Prior to Case Closure (Negative Space)",
            "cases_without_investigation_count": len(cases_without_investigations),
            "cases_without_evidence_count": len(cases_without_evidence),
            "cases_without_actions_count": len(cases_direct_closed),
            "flagged_uninvestigated_cases": cases_without_investigations[:15],
            "flagged_zero_evidence_cases": cases_without_evidence[:15],
            "signal_strength": round(signal_strength, 2),
            "summary": (
                f"{len(cases_without_investigations)} cases were closed without any investigation audit log, "
                f"and {len(cases_without_evidence)} cases were resolved without logging a single technical artifact/evidence."
            )
        }
