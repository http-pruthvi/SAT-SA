"""
Immutable Audit Logging Engine for SAT-SA
NCIIPC Supervisory Assessment of Critical Sector Entities
Records all examiner dispositions, rule overrides, dataset imports, and model evaluations
with SHA-256 cryptographic chaining to guarantee tamper evidence.
"""

from typing import List, Dict, Any, Optional
import datetime
import hashlib
import json
from backend.models import AuditLogEntry

class AuditLogger:
    def __init__(self):
        self.logs: List[AuditLogEntry] = []
        self._last_hash = "GENESIS_BLOCK_NCIIPC_SAT_SA_ROOT_v1"

    def log_action(
        self,
        examiner_user: str,
        action: str,
        dataset_version: str,
        finding_id: Optional[str] = None,
        rule_or_model_version: str = "v1.4.2-airgap",
        previous_state: Optional[str] = None,
        new_state: Optional[str] = None,
        examiner_decision: Optional[str] = None,
        override_reason: Optional[str] = None
    ) -> AuditLogEntry:
        def _to_str(val):
            if val is None:
                return "None"
            if hasattr(val, "value"):
                return str(val.value)
            return str(val)

        now_ts = datetime.datetime.now(datetime.timezone.utc).isoformat()
        log_id = f"AUD-{len(self.logs) + 1001}"

        prev_s = _to_str(previous_state)
        new_s = _to_str(new_state)
        dec_s = _to_str(examiner_decision)
        ovr_s = _to_str(override_reason)
        fid_s = _to_str(finding_id)

        payload = f"{log_id}|{now_ts}|{examiner_user}|{action}|{dataset_version}|{fid_s}|{prev_s}|{new_s}|{dec_s}|{ovr_s}|{self._last_hash}"
        current_hash = hashlib.sha256(payload.encode("utf-8")).hexdigest()

        entry = AuditLogEntry(
            log_id=log_id,
            timestamp=now_ts,
            examiner_user=examiner_user,
            action=action,
            dataset_version=dataset_version,
            finding_id=fid_s if fid_s != "None" else None,
            rule_or_model_version=rule_or_model_version,
            previous_state=prev_s if prev_s != "None" else None,
            new_state=new_s if new_s != "None" else None,
            examiner_decision=dec_s if dec_s != "None" else None,
            override_reason=ovr_s if ovr_s != "None" else None,
            checksum_sha256=current_hash
        )
        self.logs.append(entry)
        self._last_hash = current_hash
        return entry

    def get_logs(self) -> List[AuditLogEntry]:
        return list(reversed(self.logs))

    def verify_integrity(self) -> Dict[str, Any]:
        """Verifies mathematical SHA-256 chain integrity across all audit records."""
        if not self.logs:
            return {"valid": True, "entries_checked": 0}

        def _to_str(val):
            if val is None:
                return "None"
            if hasattr(val, "value"):
                return str(val.value)
            return str(val)

        expected_prev = "GENESIS_BLOCK_NCIIPC_SAT_SA_ROOT_v1"
        for entry in self.logs:
            fid_s = _to_str(entry.finding_id)
            prev_s = _to_str(entry.previous_state)
            new_s = _to_str(entry.new_state)
            dec_s = _to_str(entry.examiner_decision)
            ovr_s = _to_str(entry.override_reason)

            payload = f"{entry.log_id}|{entry.timestamp}|{entry.examiner_user}|{entry.action}|{entry.dataset_version}|{fid_s}|{prev_s}|{new_s}|{dec_s}|{ovr_s}|{expected_prev}"
            computed = hashlib.sha256(payload.encode("utf-8")).hexdigest()
            if computed != entry.checksum_sha256:
                return {
                    "valid": False,
                    "failed_at_log_id": entry.log_id,
                    "reason": "Cryptographic checksum mismatch. Possible tampering detected."
                }
            expected_prev = entry.checksum_sha256

        return {"valid": True, "entries_checked": len(self.logs), "status": "Cryptographic Chain Intact"}
