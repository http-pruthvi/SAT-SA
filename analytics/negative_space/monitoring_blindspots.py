"""
Negative Space Module: Monitoring Blind Spot Detection
Detects Critical / High assets where monitoring is expected (Monitoring Expected = YES),
but observed security activity is zero or statistically suppressed compared to baseline expectations.
Example: SCADA-RTU-TRANS-01 with 0 alerts in 90 days despite high threat profile.
"""

from typing import List, Dict, Any
from collections import defaultdict
import numpy as np

class MonitoringBlindspotDetector:
    def __init__(self, low_activity_threshold: int = 2):
        self.low_activity_threshold = low_activity_threshold

    def analyze(self, assets: List[Dict[str, Any]], alerts: List[Dict[str, Any]]) -> Dict[str, Any]:
        # Count alerts per asset
        asset_alert_counts = defaultdict(int)
        for a in alerts:
            aid = a.get("asset_id")
            if aid:
                asset_alert_counts[aid] += 1

        blindspot_assets = []
        low_activity_assets = []

        for asset in assets:
            aid = asset.get("asset_id")
            crit = asset.get("criticality")
            expected_monitoring = asset.get("monitoring_expectation", True)

            # Focus on Critical or High priority assets
            if expected_monitoring and crit in ["Critical", "High"]:
                count = asset_alert_counts.get(aid, 0)
                if count == 0:
                    blindspot_assets.append({
                        "asset_id": aid,
                        "name": asset.get("name", aid),
                        "criticality": crit,
                        "environment": asset.get("environment", "Production"),
                        "system_type": asset.get("system_type", "Core Infrastructure"),
                        "owner": asset.get("owner", "Security Operations"),
                        "observed_alerts": 0,
                        "status": "Zero Operational Activity (Total Blind Spot)"
                    })
                elif count <= self.low_activity_threshold:
                    low_activity_assets.append({
                        "asset_id": aid,
                        "name": asset.get("name", aid),
                        "criticality": crit,
                        "environment": asset.get("environment", "Production"),
                        "system_type": asset.get("system_type", "Core Infrastructure"),
                        "owner": asset.get("owner", "Security Operations"),
                        "observed_alerts": count,
                        "status": f"Suppressed Activity ({count} alerts observed)"
                    })

        total_critical_assets = sum(1 for a in assets if a.get("criticality") in ["Critical", "High"])
        detected = len(blindspot_assets) > 0 or len(low_activity_assets) >= 3

        # Signal strength based on percentage of critical assets with silent monitoring
        blindspot_ratio = (len(blindspot_assets) + len(low_activity_assets)) / max(1, total_critical_assets)
        signal_strength = min(1.0, blindspot_ratio * 2.0)

        return {
            "detected": detected,
            "signal_title": "Potential Critical Asset Monitoring Blind Spot (Negative Space)",
            "total_critical_assets": total_critical_assets,
            "zero_activity_assets_count": len(blindspot_assets),
            "low_activity_assets_count": len(low_activity_assets),
            "zero_activity_assets": blindspot_assets,
            "low_activity_assets": low_activity_assets,
            "signal_strength": round(signal_strength, 2),
            "summary": (
                f"{len(blindspot_assets)} Critical/High systems registered in asset inventory exhibit ZERO "
                f"operational security activity over the assessment period, and {len(low_activity_assets)} exhibit "
                f"anomalously suppressed telemetry. Represents potential monitoring gaps or sensor disconnection."
            )
        }
