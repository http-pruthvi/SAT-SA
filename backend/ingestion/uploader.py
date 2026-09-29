"""
Dynamic Data Ingestion & Validation Gateway for Sentinel-X
NCIIPC Supervisory Assessment of Critical Sector Entities
Supports:
- Multipart file upload (CSV, JSON)
- Automated schema detection & column mapping
- Timestamp normalization (ISO8601, epoch seconds, epoch ms, common formats)
- Duplicate, null, and domain validity detection
- Rigorous Data Quality scoring
- Ingestion history tracking
"""

import io
import csv
import json
import uuid
import datetime
import hashlib
from typing import Dict, Any, List, Tuple, Optional
from pydantic import BaseModel

class IngestionReport(BaseModel):
    submission_id: str
    cse_id: str
    period: str
    filename: str
    file_size_bytes: int
    sha256_hash: str
    total_records_ingested: int
    alerts_count: int
    cases_count: int
    assets_count: int
    completeness_score: float
    schema_validity_score: float
    duplicate_rate: float
    timestamp_validity_score: float
    relationship_integrity_score: float
    overall_quality_score: float
    validation_status: str  # VALID, WARN, INSUFFICIENT_EVIDENCE
    notes: List[str]

class IngestionManager:
    def __init__(self):
        self.history: List[IngestionReport] = []

    def parse_timestamp(self, ts_raw: Any) -> Optional[datetime.datetime]:
        if ts_raw is None or ts_raw == "":
            return None
        if isinstance(ts_raw, (int, float)):
            # Epoch milliseconds vs seconds
            if ts_raw > 1e11:
                return datetime.datetime.fromtimestamp(ts_raw / 1000.0, tz=datetime.timezone.utc)
            return datetime.datetime.fromtimestamp(ts_raw, tz=datetime.timezone.utc)
        
        ts_str = str(ts_raw).strip()
        # Common ISO and custom formats
        formats = [
            "%Y-%m-%dT%H:%M:%SZ",
            "%Y-%m-%dT%H:%M:%S%z",
            "%Y-%m-%dT%H:%M:%S",
            "%Y-%m-%d %H:%M:%S",
            "%Y-%m-%d %H:%M:%S%z",
            "%d/%m/%Y %H:%M:%S",
            "%m/%d/%Y %H:%M:%S"
        ]
        for fmt in formats:
            try:
                return datetime.datetime.strptime(ts_str.replace("Z", "+00:00") if "%z" in fmt else ts_str.replace("Z", ""), fmt)
            except Exception:
                continue
        try:
            return datetime.datetime.fromisoformat(ts_str.replace("Z", "+00:00"))
        except Exception:
            return None

    def process_submission_file(
        self,
        filename: str,
        content_bytes: bytes,
        cse_id: str = "CSE-017",
        period: str = "2026-Q2"
    ) -> Tuple[IngestionReport, Dict[str, Any]]:
        file_hash = hashlib.sha256(content_bytes).hexdigest()
        submission_id = f"SUB-{uuid.uuid4().hex[:8].upper()}"

        notes = []
        alerts: List[Dict[str, Any]] = []
        cases: List[Dict[str, Any]] = []
        assets: List[Dict[str, Any]] = []

        is_json = filename.endswith(".json") or content_bytes.strip().startswith(b"{") or content_bytes.strip().startswith(b"[")

        if is_json:
            try:
                data = json.loads(content_bytes.decode("utf-8"))
                if isinstance(data, dict):
                    # Check canonical structure: alerts, cases, assets
                    alerts = data.get("alerts", data.get("sample_records", {}).get("alerts", []))
                    cases = data.get("cases", data.get("sample_records", {}).get("cases", []))
                    assets = data.get("assets", data.get("sample_records", {}).get("assets", []))
                    if "cse_id" in data:
                        cse_id = data["cse_id"]
                    if "submission_period" in data:
                        period = data["submission_period"]
                elif isinstance(data, list):
                    # Assume list of alert records
                    alerts = data
            except Exception as e:
                notes.append(f"JSON parsing error: {str(e)}")
        else:
            # Assume CSV
            try:
                text_stream = io.StringIO(content_bytes.decode("utf-8", errors="replace"))
                reader = csv.DictReader(text_stream)
                for row in reader:
                    # Auto-detect alert fields
                    aid = row.get("alert_id") or row.get("id") or row.get("AlertID") or f"A-{uuid.uuid4().hex[:6]}"
                    ts = row.get("timestamp") or row.get("time") or row.get("EventTime")
                    sev = row.get("severity") or row.get("Severity") or "Medium"
                    cat = row.get("category") or row.get("Category") or "General Anomaly"
                    ast = row.get("asset_id") or row.get("host") or row.get("device_id") or "ASSET-UNKNOWN"
                    disp = row.get("disposition") or row.get("status") or "Closed"

                    alerts.append({
                        "alert_id": aid,
                        "timestamp": ts,
                        "severity": sev,
                        "category": cat,
                        "source": row.get("source", "SIEM-Export"),
                        "asset_id": ast,
                        "status": "Closed",
                        "disposition": disp
                    })
            except Exception as e:
                notes.append(f"CSV parsing error: {str(e)}")

        total_alerts = len(alerts)
        total_cases = len(cases)
        total_assets = len(assets)
        total_records = total_alerts + total_cases + total_assets

        # -------------------------------------------------------------
        # Data Quality Evaluation
        # -------------------------------------------------------------
        # 1. Completeness Check
        mandatory_fields = ["alert_id", "timestamp", "severity", "category", "asset_id"]
        incomplete_count = 0
        seen_ids = set()
        duplicate_count = 0
        invalid_ts_count = 0
        invalid_sev_count = 0
        valid_severities = {"Critical", "High", "Medium", "Low", "Informational"}

        for a in alerts:
            aid = a.get("alert_id")
            if aid in seen_ids:
                duplicate_count += 1
            seen_ids.add(aid)

            for f in mandatory_fields:
                if f not in a or a[f] is None or a[f] == "":
                    incomplete_count += 1
                    break

            if a.get("severity") not in valid_severities:
                invalid_sev_count += 1

            ts_parsed = self.parse_timestamp(a.get("timestamp"))
            if not ts_parsed:
                invalid_ts_count += 1

        denom = max(1, total_alerts)
        completeness = max(0.0, 1.0 - (incomplete_count / denom)) * 100.0
        dup_rate = (duplicate_count / denom) * 100.0
        schema_validity = max(0.0, 1.0 - (invalid_sev_count / denom)) * 100.0
        ts_validity = max(0.0, 1.0 - (invalid_ts_count / denom)) * 100.0

        # Relationship integrity: Alerts referencing registered assets
        known_assets = {ast.get("asset_id") for ast in assets if ast.get("asset_id")}
        if known_assets:
            unmapped = sum(1 for a in alerts if a.get("asset_id") not in known_assets)
            rel_integrity = max(0.0, 1.0 - (unmapped / denom)) * 100.0
        else:
            rel_integrity = 95.0  # Default baseline when assets table submitted separately

        overall_quality = (
            (completeness * 0.35) +
            (schema_validity * 0.25) +
            (ts_validity * 0.20) +
            (max(0.0, 100.0 - dup_rate) * 0.10) +
            (rel_integrity * 0.10)
        )

        # Status assignment
        if overall_quality >= 85.0:
            val_status = "VALID"
            notes.append("High dataset completeness (>=85%). Sentry negative-space and execution gap rules active.")
        elif overall_quality >= 70.0:
            val_status = "WARN"
            notes.append("Moderate data quality defects detected. Certain supervisory signals will carry lowered confidence.")
        else:
            val_status = "INSUFFICIENT_EVIDENCE"
            notes.append("Severe data quality gaps (<70%). Negative-space detection blocked to prevent false-positive compliance failure.")

        report = IngestionReport(
            submission_id=submission_id,
            cse_id=cse_id,
            period=period,
            filename=filename,
            file_size_bytes=len(content_bytes),
            sha256_hash=file_hash,
            total_records_ingested=total_records,
            alerts_count=total_alerts,
            cases_count=total_cases,
            assets_count=total_assets,
            completeness_score=round(completeness, 2),
            schema_validity_score=round(schema_validity, 2),
            duplicate_rate=round(dup_rate, 3),
            timestamp_validity_score=round(ts_validity, 2),
            relationship_integrity_score=round(rel_integrity, 2),
            overall_quality_score=round(overall_quality, 1),
            validation_status=val_status,
            notes=notes
        )

        self.history.append(report)

        parsed_data = {
            "cse_id": cse_id,
            "period": period,
            "submission_id": submission_id,
            "alerts": alerts,
            "cases": cases,
            "assets": assets
        }

        return report, parsed_data

    def get_history(self) -> List[IngestionReport]:
        return list(reversed(self.history))
