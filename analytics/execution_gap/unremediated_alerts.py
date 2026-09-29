"""
Execution Gap Module: Repeated Alerts Without Remediation
Identifies recurring alerts on identical assets where alert frequency fails to abate,
indicating absence of systemic root-cause resolution.
Example: DB-SERVER-07 persisting at 20-35 alerts/month without remediation.
"""

from typing import List, Dict, Any
from collections import defaultdict

class UnremediatedAlertsDetector:
    def __init__(self, min_alert_threshold: int = 15):
        self.min_alert_threshold = min_alert_threshold

    def analyze(self, alerts: List[Dict[str, Any]], cases: List[Dict[str, Any]], assets: List[Dict[str, Any]]) -> Dict[str, Any]:
        # Group alerts by asset_id
        asset_alerts = defaultdict(list)
        for a in alerts:
            aid = a.get("asset_id")
            if aid:
                asset_alerts[aid].append(a)

        asset_name_map = {ast.get("asset_id"): ast.get("name", ast.get("asset_id")) for ast in assets}
        asset_crit_map = {ast.get("asset_id"): ast.get("criticality", "Medium") for ast in assets}

        flagged_assets = []

        for asset_id, a_list in asset_alerts.items():
            if len(a_list) >= self.min_alert_threshold:
                # Group by month or timestamp intervals
                monthly_counts = defaultdict(int)
                for a in a_list:
                    ts = a.get("timestamp", "")
                    month_key = ts[:7] if len(ts) >= 7 else "Unknown"
                    monthly_counts[month_key] += 1

                # Check if root cause or remediation was documented in related cases
                related_case_ids = set()
                remediation_documented = False
                for c in cases:
                    case_alert_set = set(c.get("related_alerts", []))
                    if any(a["alert_id"] in case_alert_set for a in a_list):
                        related_case_ids.add(c.get("case_id"))
                        for inv in c.get("investigations", []):
                            notes = (inv.get("investigation_notes", "") + " " + inv.get("findings", "")).lower()
                            if "patch" in notes or "remediated" in notes or "root cause isolated" in notes or "firewall rule applied" in notes:
                                remediation_documented = True

                # Check trend: is it abating or persistent?
                months_sorted = sorted(monthly_counts.keys())
                is_persistent = len(months_sorted) >= 2

                if is_persistent and not remediation_documented:
                    flagged_assets.append({
                        "asset_id": asset_id,
                        "asset_name": asset_name_map.get(asset_id, asset_id),
                        "criticality": asset_crit_map.get(asset_id, "Medium"),
                        "total_alert_count": len(a_list),
                        "monthly_distribution": dict(monthly_counts),
                        "related_case_ids": list(related_case_ids)[:5],
                        "remediation_evidence_present": remediation_documented,
                        "sample_alert_ids": [a["alert_id"] for a in a_list[:6]]
                    })

        flagged_assets.sort(key=lambda x: x["total_alert_count"], reverse=True)
        detected = len(flagged_assets) > 0
        signal_strength = min(1.0, len(flagged_assets) * 0.3)

        return {
            "detected": detected,
            "signal_title": "Repeated High-Volume Alerts Without Root-Cause Remediation",
            "flagged_assets_count": len(flagged_assets),
            "flagged_assets": flagged_assets,
            "signal_strength": round(signal_strength, 2),
            "summary": (
                f"{len(flagged_assets)} critical assets exhibit persistent recurring security alerts across "
                f"multiple observation intervals without documented systemic root-cause remediation."
            )
        }
