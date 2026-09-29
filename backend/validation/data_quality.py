"""
Validation & Data Quality Engine for SAT-SA
NCIIPC Supervisory Assessment of Critical Sector Entities
Evaluates completeness, schema validity, timestamp integrity, and relationship consistency.
Enforces: 'Absence of evidence must not automatically be interpreted as evidence of absence
when the underlying dataset itself is incomplete.'
"""

from typing import List, Dict, Any, Tuple
import datetime
from backend.models import DataQualityReport, Alert, Case, Asset

class DataQualityEngine:
    def __init__(self):
        self.min_completeness_threshold = 0.85
        self.max_duplicate_threshold = 0.05

    def evaluate_submission(
        self,
        alerts: List[Dict[str, Any]],
        cases: List[Dict[str, Any]],
        assets: List[Dict[str, Any]],
        submission_period: str = "2026-Q2"
    ) -> DataQualityReport:
        total_alerts = len(alerts)
        total_cases = len(cases)
        total_assets = len(assets)

        notes = []

        # 1. Completeness Check (mandatory fields)
        mandatory_alert_fields = ["alert_id", "timestamp", "severity", "asset_id"]
        incomplete_alerts = 0
        duplicate_alert_ids = set()
        seen_alert_ids = set()

        for a in alerts:
            aid = a.get("alert_id")
            if not aid or aid in seen_alert_ids:
                duplicate_alert_ids.add(aid)
            seen_alert_ids.add(aid)

            for f in mandatory_alert_fields:
                if f not in a or a[f] is None or a[f] == "":
                    incomplete_alerts += 1
                    break

        completeness_score = max(0.0, 1.0 - (incomplete_alerts / max(1, total_alerts)))
        duplicate_rate = len(duplicate_alert_ids) / max(1, total_alerts)

        # 2. Schema Validity & Severity Domain Check
        valid_severities = {"Critical", "High", "Medium", "Low", "Informational"}
        invalid_severity_count = sum(1 for a in alerts if a.get("severity") not in valid_severities)
        schema_validity_score = max(0.0, 1.0 - (invalid_severity_count / max(1, total_alerts)))

        # 3. Timestamp Integrity (chronological consistency)
        timestamp_errors = 0
        for c in cases:
            open_ts = c.get("open_timestamp")
            close_ts = c.get("close_timestamp")
            if open_ts and close_ts:
                try:
                    t_open = datetime.datetime.fromisoformat(open_ts.replace("Z", "+00:00"))
                    t_close = datetime.datetime.fromisoformat(close_ts.replace("Z", "+00:00"))
                    if t_close < t_open:
                        timestamp_errors += 1
                except Exception:
                    timestamp_errors += 1

        timestamp_integrity = max(0.0, 1.0 - (timestamp_errors / max(1, total_cases)))

        # 4. Relationship Consistency: Alerts mapped to registered Assets
        known_asset_ids = {a.get("asset_id") for a in assets if a.get("asset_id")}
        unmapped_alerts = sum(1 for a in alerts if a.get("asset_id") not in known_asset_ids)
        unmapped_assets_rate = unmapped_alerts / max(1, total_alerts)

        # Overall composite data quality score
        overall_quality = (
            (completeness_score * 0.35) +
            (schema_validity_score * 0.25) +
            (timestamp_integrity * 0.20) +
            ((1.0 - duplicate_rate) * 0.10) +
            ((1.0 - min(1.0, unmapped_assets_rate)) * 0.10)
        ) * 100.0

        if completeness_score >= 0.95:
            notes.append("High dataset completeness (>=95%). Operational signals carry high evidential weight.")
        else:
            notes.append(f"Incomplete submission detected ({completeness_score*100:.1f}%). Findings tempered by data gaps.")

        if unmapped_assets_rate > 0.05:
            notes.append(f"{unmapped_assets_rate*100:.1f}% of alerts reference assets outside official registered inventory.")

        return DataQualityReport(
            completeness_score=round(completeness_score * 100.0, 2),
            schema_validity_score=round(schema_validity_score * 100.0, 2),
            duplicate_rate=round(duplicate_rate * 100.0, 3),
            timestamp_integrity=round(timestamp_integrity * 100.0, 2),
            unmapped_assets_rate=round(unmapped_assets_rate * 100.0, 2),
            overall_quality_score=round(overall_quality, 1),
            total_alerts=total_alerts,
            total_cases=total_cases,
            total_assets=total_assets,
            submission_period=submission_period,
            notes=notes
        )
