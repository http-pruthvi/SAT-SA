# Sentinel-X Canonical Data Model Specification

**Authority**: National Critical Information Infrastructure Protection Centre (NCIIPC)  
**Document**: Canonical Data Model & Schema Relationships  

---

## 1. Entity Relationship Overview

Sentinel-X models SOC operational evidence using 12 canonical normalized entities:

```
PeerCohort
  └── CSE (Critical Sector Entity)
        ├── Submission (Quarterly/Monthly ingestion batch)
        ├── Asset (Systems, SCADA RTUs, Servers, Firewalls)
        │     └── Alert (Raw SOC alerts)
        │           └── Case (Correlated incidents / tickets)
        │                 ├── Investigation (Forensic inquiry notes)
        │                 ├── Escalation (CISO / CERT notifications)
        │                 └── Closure (Disposition & resolution)
        └── Finding (Supervisory intelligence signals)
              └── Evidence (Supporting operational artifacts)
                    └── AuditEvent (Immutable cryptographic ledger)
```

---

## 2. Entity Dictionary & Field Specifications

### 2.1 CSE (Critical Sector Entity)
- `cse_id` (PK, String): Unique identifier (e.g., `CSE-017`, `CSE-008`).
- `name` (String): Full corporate entity name (e.g., `Northern Power Grid Corporation`).
- `sector` (String): Critical sector designation (`Power & Energy`, `Financial`, `Telecom`, `Transport`).
- `peer_cohort_id` (FK): Identifier referencing the entity's comparable peer group.
- `simulated_scale_alerts` (Integer): Total estimated periodic alert volume.
- `simulated_scale_cases` (Integer): Total periodic case load.
- `simulated_scale_assets` (Integer): Total critical asset inventory.

### 2.2 Asset
- `asset_id` (PK, String): Technical asset identifier (e.g., `DB-SERVER-07`, `SCADA-RTU-TRANS-01`).
- `cse_id` (FK): Owning entity.
- `name` (String): Asset descriptive label.
- `criticality` (Enum): `Critical`, `High`, `Medium`, `Low`.
- `environment` (String): `Production Core`, `OT / Substation`, `DMZ`, `Signalling LAN`.
- `system_type` (String): `Relational Database`, `Remote Terminal Unit`, `Next-Gen Firewall`.
- `owner` (String): Responsible administrative unit.
- `monitoring_expectation` (Boolean): Mandatory monitoring status.

### 2.3 Alert
- `alert_id` (PK, String): SOC alert identifier (e.g., `A-8821`, `A-9012`).
- `cse_id` (FK): Entity origin.
- `asset_id` (FK): Target system.
- `case_id` (FK, Nullable): Parent case if correlated.
- `timestamp` (DateTime): Alert detection time.
- `severity` (Enum): `Critical`, `High`, `Medium`, `Low`, `Informational`.
- `category` (String): MITRE / Taxonomy classification (e.g., `Malware`, `Lateral Movement`, `C2`).
- `source` (String): Sensor or detection mechanism (EDR, NIDS, WAF, DLP).
- `status` (String): `Open`, `In Triage`, `Closed`.
- `disposition` (String): `False Positive`, `True Positive`, `Benign`, `Mitigated`.
- `closure_duration_minutes` (Float): Elapsed minutes to alert triage completion.

### 2.4 Case
- `case_id` (PK, String): Incident ticket identifier (e.g., `C-1021`, `C-1044`).
- `cse_id` (FK): Owning entity.
- `open_timestamp` (DateTime): Ticket opening time.
- `close_timestamp` (DateTime): Ticket closure time.
- `priority` (Enum): `P1` (Critical), `P2` (High), `P3` (Medium), `P4` (Low).
- `status` (String): `Closed`, `Open`, `Escalated`.
- `investigator` (String): Assigned SOC analyst.
- `closure_duration_hours` (Float): Elapsed hours from open to close.

### 2.5 Investigation
- `investigation_id` (PK, String): Forensic triage session identifier.
- `case_id` (FK): Associated case.
- `investigator` (String): Analyst executing investigation.
- `actions_performed` (JSON): List of verified investigative actions.
- `findings` (String): Brief analytical summary.
- `investigation_notes` (Text): Full forensic narrative (evaluated by NLP text similarity engine).
- `evidence_count` (Integer): Number of operational artifacts attached.
- `investigation_duration_minutes` (Float): Measured analyst active investigation time.

### 2.6 Escalation
- `escalation_id` (PK, String): Escalation record identifier.
- `case_id` (FK): Parent critical case.
- `escalation_type` (String): `CISO Emergency`, `National CERT Alert`, `Tier-2 Incident Response`.
- `timestamp` (DateTime): Notification transmission timestamp.
- `reason` (Text): Justification for supervisory escalation.
- `recipient_role` (String): Leadership role notified.

### 2.7 Finding
- `finding_id` (PK, String): Canonical finding tag (e.g., `SAT-EXE-00421`, `SAT-NEG-00108`).
- `cse_id` (FK): Target entity.
- `submission_period` (String): Reporting interval (e.g., `2026-Q2`).
- `category` (Enum): `Execution Gap`, `Negative Space`, `Anomaly`, `Peer Deviation`.
- `signal_title` (String): Human-readable finding name.
- `rule_id` (String): Associated modular rule code (e.g., `R-INV-001`).
- `confidence_score` (Float): Statistical certainty (0.0 to 1.0).
- `priority_score` (Float): Multi-dimensional review score (0.0 to 100.0).
- `status` (Enum): `Pending Review`, `Accepted`, `Rejected`, `Needs More Evidence`.
- `supporting_alerts` (JSON): Linked alert IDs.
- `supporting_cases` (JSON): Linked case IDs.
- `supporting_assets` (JSON): Linked asset IDs.

### 2.8 AuditEvent
- `log_id` (PK, String): Sequential cryptographic entry ID.
- `timestamp` (DateTime): UTC event timestamp.
- `examiner_user` (String): User identity executing the action.
- `action` (String): Action name.
- `entity_id` (String): Target resource ID.
- `previous_state` (String): State prior to execution.
- `new_state` (String): Resulting state.
- `examiner_decision` (String, Nullable): Human decision recorded.
- `override_reason` (Text, Nullable): Justification if priority was modified.
- `previous_hash` (String): SHA-256 checksum of predecessor entry.
- `checksum_sha256` (String): Current entry tamper-evident hash.
