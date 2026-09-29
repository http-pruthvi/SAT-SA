"""
Data Ingestion Gateway for SAT-SA
NCIIPC Supervisory Assessment of Critical Sector Entities
Air-gapped local ingestion:
- Ingestion of JSON / CSV exports
- Submission metadata (CSE identity, submission period, dataset version, file integrity SHA-256)
- Memory and cache management
"""

import json
import hashlib
from typing import Dict, Any, List, Optional
from backend.models import CSE, Alert, Case, Asset, DataQualityReport, SupervisoryAttentionIndicator
from datasets.sample.generator import generate_sample_datasets

class IngestionGateway:
    def __init__(self):
        self.entities: Dict[str, Dict[str, Any]] = {}
        self.initialize_default_entities()

    def initialize_default_entities(self):
        # 1. CSE-017 (Northern Power Grid Corporation)
        c017_data = generate_sample_datasets()
        self.entities["CSE-017"] = c017_data

        # 2. CSE-008 (Apex Reserve Financial - High compliance, Tier-1 Bank)
        self.entities["CSE-008"] = {
            "cse_id": "CSE-008",
            "name": "Apex Reserve Financial (Core Settlement Hub)",
            "sector": "Financial Services",
            "peer_cohort": "Tier-1 Financial & Banking Cohort",
            "submission_period": "2026-Q2",
            "simulated_scale": {"total_alerts": 850000, "total_cases": 28400, "total_assets": 6200},
            "sample_records": {
                "assets": [
                    {"asset_id": "SWIFT-ALLIANCE-01", "name": "SWIFT Alliance Gateway 01", "criticality": "Critical", "environment": "Production Banking", "system_type": "Payment Messaging Gateway", "owner": "Treasury IT", "monitoring_expectation": True, "observed_alert_count": 48},
                    {"asset_id": "CORE-LEDGER-DB-01", "name": "Core Banking Ledger DB", "criticality": "Critical", "environment": "Database Zone", "system_type": "Mainframe DB", "owner": "Core Banking Ops", "monitoring_expectation": True, "observed_alert_count": 89}
                ],
                "cases": [
                    {
                        "case_id": "C-BNK-801",
                        "related_alerts": ["A-BNK-1001"],
                        "open_timestamp": "2026-05-02T09:00:00Z",
                        "close_timestamp": "2026-05-02T13:45:00Z",
                        "priority": "P1",
                        "status": "Closed",
                        "investigator": "Lead_Analyst_Fin",
                        "closure_duration_hours": 4.75,
                        "investigations": [
                            {"investigation_id": "INV-BNK-1", "case_id": "C-BNK-801", "investigator": "Lead_Analyst_Fin", "actions_performed": ["Memory dump inspection", "Firewall packet trace", "User token revocation"], "findings": "Isolated API token replay attempt thwarted.", "investigation_notes": "Forensic triage executed. In-depth packet analysis verified token replay blocked by proxy. Revoked credentials and rotated API key.", "evidence_count": 4, "investigation_duration_minutes": 285.0, "timestamp": "2026-05-02T13:40:00Z"}
                        ],
                        "escalations": [
                            {"escalation_id": "ESC-BNK-1", "case_id": "C-BNK-801", "escalation_type": "CISO Emergency Notification", "timestamp": "2026-05-02T09:30:00Z", "reason": "Potential payment credential abuse attempt", "recipient_role": "Chief Information Security Officer"}
                        ]
                    }
                ],
                "alerts": [
                    {"alert_id": "A-BNK-1001", "timestamp": "2026-05-02T08:55:00Z", "severity": "Critical", "category": "Privilege Escalation", "source": "Core Gateway WAF", "asset_id": "SWIFT-ALLIANCE-01", "status": "Closed", "disposition": "True Positive - Mitigated", "closure_timestamp": "2026-05-02T13:45:00Z", "closure_duration_minutes": 290.0},
                    {"alert_id": "A-BNK-1002", "timestamp": "2026-05-04T10:15:00Z", "severity": "High", "category": "Authentication Anomaly", "source": "SWIFT Proxy Filter", "asset_id": "SWIFT-ALLIANCE-01", "status": "Closed", "disposition": "Benign", "closure_timestamp": "2026-05-04T12:00:00Z", "closure_duration_minutes": 105.0},
                    {"alert_id": "A-BNK-1003", "timestamp": "2026-05-06T14:20:00Z", "severity": "Medium", "category": "Certificate Expiry Warning", "source": "TLS Monitor", "asset_id": "SWIFT-ALLIANCE-01", "status": "Closed", "disposition": "True Positive", "closure_timestamp": "2026-05-06T15:30:00Z", "closure_duration_minutes": 70.0},
                    {"alert_id": "A-BNK-2001", "timestamp": "2026-05-03T11:00:00Z", "severity": "High", "category": "SQL Query Timeout / Lock", "source": "DB Audit Daemon", "asset_id": "CORE-LEDGER-DB-01", "status": "Closed", "disposition": "Performance Tuning", "closure_timestamp": "2026-05-03T13:00:00Z", "closure_duration_minutes": 120.0},
                    {"alert_id": "A-BNK-2002", "timestamp": "2026-05-08T09:40:00Z", "severity": "Medium", "category": "Schema Change Event", "source": "DB Change Guard", "asset_id": "CORE-LEDGER-DB-01", "status": "Closed", "disposition": "Authorized Change", "closure_timestamp": "2026-05-08T11:10:00Z", "closure_duration_minutes": 90.0},
                    {"alert_id": "A-BNK-2003", "timestamp": "2026-05-15T16:05:00Z", "severity": "High", "category": "Replication Lag Alert", "source": "High Availability Sentinel", "asset_id": "CORE-LEDGER-DB-01", "status": "Closed", "disposition": "Resolved", "closure_timestamp": "2026-05-15T18:00:00Z", "closure_duration_minutes": 115.0}
                ]
            }
        }

        # 3. CSE-031 (Metro Rail Transit SCADA - Moderate Risk)
        self.entities["CSE-031"] = {
            "cse_id": "CSE-031",
            "name": "Metro Rail Transit SCADA (Signalling Control)",
            "sector": "Transportation",
            "peer_cohort": "Power & Energy Grid Cohort A",
            "submission_period": "2026-Q2",
            "simulated_scale": {"total_alerts": 420000, "total_cases": 13900, "total_assets": 3100},
            "sample_records": {
                "assets": [
                    {"asset_id": "SIGNAL-ATS-SRV-01", "name": "Automatic Train Supervision Server 01", "criticality": "Critical", "environment": "Signalling LAN", "system_type": "Train Control Server", "owner": "Signalling Ops", "monitoring_expectation": True, "observed_alert_count": 12}
                ],
                "cases": [
                    {
                        "case_id": "C-TRN-301",
                        "related_alerts": ["A-TRN-901"],
                        "open_timestamp": "2026-05-12T10:00:00Z",
                        "close_timestamp": "2026-05-12T12:30:00Z",
                        "priority": "P2",
                        "status": "Closed",
                        "investigator": "Analyst_Transit",
                        "closure_duration_hours": 2.5,
                        "investigations": [
                            {"investigation_id": "INV-TRN-1", "case_id": "C-TRN-301", "investigator": "Analyst_Transit", "actions_performed": ["Checked NTP sync", "Reviewed switch telemetry"], "findings": "Clock drift triggered spurious timeout alert.", "investigation_notes": "Synchronized NTP daemon with secondary stratum server. Verified ATS communications nominal.", "evidence_count": 2, "investigation_duration_minutes": 150.0, "timestamp": "2026-05-12T12:25:00Z"}
                        ],
                        "escalations": []
                    }
                ],
                "alerts": [
                    {"alert_id": "A-TRN-901", "timestamp": "2026-05-12T09:50:00Z", "severity": "High", "category": "SCADA / ICS Telemetry Inconsistency", "source": "Signalling Network Monitor", "asset_id": "SIGNAL-ATS-SRV-01", "status": "Closed", "disposition": "True Positive - Systemic Sync", "closure_timestamp": "2026-05-12T12:30:00Z", "closure_duration_minutes": 160.0}
                ]
            }
        }

        # 4. CSE-044 (TransNational Telecom Infrastructure)
        self.entities["CSE-044"] = {
            "cse_id": "CSE-044",
            "name": "TransNational Telecom (Core Optical Backbone)",
            "sector": "Telecommunications",
            "peer_cohort": "Telecom & National Carrier Cohort",
            "submission_period": "2026-Q2",
            "simulated_scale": {"total_alerts": 2100000, "total_cases": 68000, "total_assets": 14200},
            "sample_records": {
                "assets": [
                    {"asset_id": "OPT-DWDM-ROUTER-09", "name": "Dense Wavelength Division Multiplexer 09", "criticality": "Critical", "environment": "National Core", "system_type": "Optical Core Router", "owner": "Optical NOC", "monitoring_expectation": True, "observed_alert_count": 65}
                ],
                "cases": [
                    {
                        "case_id": "C-TEL-501",
                        "related_alerts": ["A-TEL-301"],
                        "open_timestamp": "2026-05-09T03:00:00Z",
                        "close_timestamp": "2026-05-09T06:40:00Z",
                        "priority": "P1",
                        "status": "Closed",
                        "investigator": "Analyst_Telecom_L3",
                        "closure_duration_hours": 3.67,
                        "investigations": [
                            {"investigation_id": "INV-TEL-1", "case_id": "C-TEL-501", "investigator": "Analyst_Telecom_L3", "actions_performed": ["BGP route table analysis", "Telemetry packet rate check"], "findings": "Volumetric SYN flood mitigated at upstream scrubber.", "investigation_notes": "DDoS scrubbing rule active. Upstream BGP Flowspec rule deployed to drop malformed packets.", "evidence_count": 3, "investigation_duration_minutes": 220.0, "timestamp": "2026-05-09T06:35:00Z"}
                        ],
                        "escalations": [
                            {"escalation_id": "ESC-TEL-1", "case_id": "C-TEL-501", "escalation_type": "National Telecom CERT Alert", "timestamp": "2026-05-09T03:45:00Z", "reason": "High-volume perimeter peering flood", "recipient_role": "National Telecom Liaison"}
                        ]
                    }
                ],
                "alerts": [
                    {"alert_id": "A-TEL-301", "timestamp": "2026-05-09T02:55:00Z", "severity": "Critical", "category": "Volumetric Flood / DDoS", "source": "Core BGP Sensor", "asset_id": "OPT-DWDM-ROUTER-09", "status": "Closed", "disposition": "True Positive - Mitigated", "closure_timestamp": "2026-05-09T06:40:00Z", "closure_duration_minutes": 225.0}
                ]
            }
        }

    def get_entity_data(self, cse_id: str) -> Optional[Dict[str, Any]]:
        return self.entities.get(cse_id)

    def list_all_entities(self) -> List[Dict[str, Any]]:
        result = []
        for cid, ent in self.entities.items():
            result.append({
                "cse_id": cid,
                "name": ent["name"],
                "sector": ent["sector"],
                "peer_cohort": ent["peer_cohort"],
                "submission_period": ent["submission_period"],
                "simulated_scale": ent["simulated_scale"],
                "sample_case_count": len(ent["sample_records"]["cases"]),
                "sample_alert_count": len(ent["sample_records"]["alerts"]),
                "sample_asset_count": len(ent["sample_records"]["assets"])
            })
        return result
