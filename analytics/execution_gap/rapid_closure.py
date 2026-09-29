"""
Execution Gap Module: Rapid Closure Detection
Detects cases/alerts where critical threats were closed in durations far below peer/operational viability.
Example: 47 critical alerts with median closure time = 11 minutes vs Peer median = 4.8 hours.
"""

from typing import List, Dict, Any, Optional
import numpy as np

class RapidClosureDetector:
    def __init__(self, critical_closure_threshold_minutes: float = 30.0, peer_median_hours: float = 4.8):
        self.critical_closure_threshold = critical_closure_threshold_minutes
        self.peer_median_hours = peer_median_hours

    def analyze(self, cases: List[Dict[str, Any]], alerts: List[Dict[str, Any]]) -> Dict[str, Any]:
        # Filter critical cases
        critical_cases = []
        durations = []

        alert_lookup = {a["alert_id"]: a for a in alerts if "alert_id" in a}

        for c in cases:
            # Check if case priority is critical or has critical alert
            is_critical = c.get("priority") in ["P1", "Critical"]
            if not is_critical:
                rel_alerts = [alert_lookup.get(aid) for aid in c.get("related_alerts", []) if aid in alert_lookup]
                if any(a.get("severity") == "Critical" for a in rel_alerts if a):
                    is_critical = True

            if is_critical and c.get("status") == "Closed":
                # Compute duration in minutes
                # Use explicit closure_duration_hours if present or investigations duration
                duration_mins = None
                if c.get("closure_duration_hours") is not None:
                    duration_mins = float(c["closure_duration_hours"]) * 60.0
                elif c.get("investigations"):
                    total_inv = sum(inv.get("investigation_duration_minutes", 0) for inv in c["investigations"])
                    if total_inv > 0:
                        duration_mins = total_inv

                if duration_mins is not None:
                    critical_cases.append(c)
                    durations.append(duration_mins)

        if not durations:
            return {"detected": False, "signal_strength": 0.0}

        median_duration = float(np.median(durations))
        iqr = float(np.percentile(durations, 75) - np.percentile(durations, 25)) if len(durations) > 3 else 0.0

        # Rapid closure anomaly if median is below threshold (e.g. 11 mins vs 4.8h peer = 288 mins)
        peer_minutes = self.peer_median_hours * 60.0
        ratio = median_duration / max(1.0, peer_minutes)

        rapid_flagged_cases = [
            c["case_id"] for c, d in zip(critical_cases, durations) if d <= self.critical_closure_threshold
        ]

        detected = (median_duration < self.critical_closure_threshold) and (len(rapid_flagged_cases) >= 5)

        # Signal strength based on deviation from peer
        signal_strength = min(1.0, max(0.0, 1.0 - ratio))

        return {
            "detected": detected,
            "signal_title": "Potential Critical Investigation Rapid-Closure Anomaly",
            "critical_cases_count": len(critical_cases),
            "rapid_cases_count": len(rapid_flagged_cases),
            "median_closure_minutes": round(median_duration, 1),
            "peer_median_hours": round(self.peer_median_hours, 1),
            "flagged_case_ids": rapid_flagged_cases,
            "signal_strength": round(signal_strength, 2),
            "deviation_factor": round(peer_minutes / max(1.0, median_duration), 1),
            "summary": (
                f"{len(rapid_flagged_cases)} of {len(critical_cases)} critical cases closed with "
                f"median duration of {median_duration:.0f} mins (Peer benchmark: {self.peer_median_hours:.1f} hours). "
                f"Suggests superficial investigation or operational rush to meet SLA targets."
            )
        }
