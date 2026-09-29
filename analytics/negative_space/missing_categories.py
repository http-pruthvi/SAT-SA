"""
Negative Space Module: Missing Alert Categories Detection
Identifies missing or suppressed attack vector categories that standard enterprise / OT SOCs
are expected to detect (e.g., Privilege Escalation, Command & Control, Authentication Failures).
"""

from typing import List, Dict, Any
from collections import Counter

EXPECTED_CATEGORIES = {
    "Malware / Ransomware": "Endpoint & Perimeter Detection",
    "Privilege Escalation": "Identity & Access / Active Directory Telemetry",
    "Lateral Movement": "Internal Network / NIDS Monitoring",
    "Command & Control (C2)": "DNS & Outbound Proxy Inspection",
    "Data Exfiltration": "DLP & Gateway Monitoring",
    "Authentication Anomalies": "IAM / Kerberos / Multi-Factor Logs",
    "SCADA / ICS Telemetry Inconsistency": "Industrial Process Security Monitoring"
}

class MissingCategoriesDetector:
    def __init__(self):
        pass

    def analyze(self, alerts: List[Dict[str, Any]], sector: str = "Energy & Power") -> Dict[str, Any]:
        observed_categories = Counter([a.get("category", "Unknown") for a in alerts if a.get("category")])

        missing_categories = []
        suppressed_categories = []

        total_alerts = len(alerts)

        for cat, description in EXPECTED_CATEGORIES.items():
            count = observed_categories.get(cat, 0)
            if count == 0:
                missing_categories.append({
                    "category": cat,
                    "expected_telemetry_source": description,
                    "observed_count": 0,
                    "status": "Completely Absent"
                })
            elif count < max(3, int(total_alerts * 0.005)):  # Less than 0.5% in large datasets
                suppressed_categories.append({
                    "category": cat,
                    "expected_telemetry_source": description,
                    "observed_count": count,
                    "status": "Unusually Suppressed"
                })

        detected = len(missing_categories) > 0
        signal_strength = min(1.0, (len(missing_categories) * 0.3) + (len(suppressed_categories) * 0.1))

        return {
            "detected": detected,
            "signal_title": "Expected Threat Categories Absent in Operational Telemetry (Negative Space)",
            "missing_categories_count": len(missing_categories),
            "suppressed_categories_count": len(suppressed_categories),
            "missing_categories": missing_categories,
            "suppressed_categories": suppressed_categories,
            "observed_category_distribution": dict(observed_categories),
            "signal_strength": round(signal_strength, 2),
            "summary": (
                f"{len(missing_categories)} core threat categories ({', '.join([c['category'] for c in missing_categories])}) "
                f"are completely missing from CSE telemetry over the 90-day assessment window, indicating systemic blind spots."
            )
        }
