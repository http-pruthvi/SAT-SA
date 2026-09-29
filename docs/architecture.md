# SAT-SA: Solution Architecture & Technical Design Document

**System**: Supervisory Analytics Tool for SOC Assessment (SAT-SA)  
**Authority**: National Critical Information Infrastructure Protection Centre (NCIIPC)  
**Scope**: Supervisory Assessment of Critical Sector Entities (CSEs)  
**Deployment Model**: 100% Air-Gapped / Fully Offline / Local Processing  
**Classification**: OFFICIAL / RESTRICTED SUPERVISORY WORK-PRODUCT  

---

## 1. Executive & Supervisory Positioning

SAT-SA is an air-gapped, evidence-driven supervisory analytics platform designed to empower NCIIPC examiners to evaluate the operational cyber resilience of Critical Sector Entities (Power & Energy Grids, Financial Banks, Telecommunications, Nuclear, and Transport).

### Crucial Distinction
- **SAT-SA is NOT**: A SOC, SIEM, real-time monitoring tool, or national sensor network.
- **SAT-SA IS**: An analytical decision-support system that answers:
  > *"Where should expert supervisory attention be focused, and what operational evidence supports that attention?"*

The system adheres strictly to a **Human-in-the-Loop** model: automated signals identify execution gaps and negative space, but the human examiner retains the final supervisory judgement.

---

## 2. End-to-End Pipeline

```
CSE Periodic Submission (CSV, JSON, DB Exports)
       │
       ▼
[1] Ingestion Gateway (Integrity Verification & Schema Check)
       │
       ▼
[2] Validation & Data Quality Engine
    (Enforces: Absence of evidence != Evidence of absence if data incomplete)
       │
       ▼
[3] Canonical Data Normalization (Alerts, Cases, Investigations, Escalations, Assets)
       │
       ▼
[4] Hybrid Supervisory Analytics Layer
    ├── Execution-Gap Detection (Rapid Closures, Boilerplate Clustering, Unsupervised Escalations)
    ├── Negative-Space Detection (Silent Critical Assets, Missing Threat Categories)
    ├── Statistical Anomaly & Isolation Forest Detection
    ├── Peer Cohort Benchmarking (Sector & Scale Cohorts)
    ├── Sequence & Workflow Stage Analysis
    └── Graph Analytics (CSE -> Asset -> Alert -> Case -> Investigation -> Escalation)
       │
       ▼
[5] Evidence & Finding Engine (7-Step Evidence Traceability Chain)
       │
       ▼
[6] Local AI / Grounded NLP Engine (Local Quantized LLM + Vector Search, Zero Cloud Calls)
       │
       ▼
[7] Entity Supervisory Attention Indicator (6 Decomposable Dimensions)
       │
       ▼
[8] Prioritized Manual Review Queue (Multi-factor Priority Scoring)
       │
       ▼
[9] Human Examiner Disposition Console (Accept, Override, Dismiss, Escalate for Inspection)
       │
       ▼
[10] Cryptographic Tamper-Evident Audit Trail (SHA-256 Chained Ledger)
```

---

## 3. Core Architectural Modules

### 3.1 Ingestion & Validation Engine
- **Supported Formats**: CSV, JSON, Relational DB extracts, structured exports.
- **Data Quality Scoring**: Evaluates 5 mathematical vectors:
  1. Mandatory field completeness (0.35 weight)
  2. Schema validity & severity domain adherence (0.25 weight)
  3. Timestamp chronological integrity (0.20 weight)
  4. Duplicate record frequency (0.10 weight)
  5. Asset inventory relationship mapping (0.10 weight)

### 3.2 Canonical Data Model
Heterogeneous inputs are normalized to strict canonical entities:
- **`Alert`**: `alert_id`, `timestamp`, `severity`, `category`, `source`, `asset_id`, `disposition`, `closure_timestamp`.
- **`Case`**: `case_id`, `related_alerts`, `open_timestamp`, `close_timestamp`, `priority`, `status`, `investigator`.
- **`Investigation`**: `investigation_id`, `actions_performed`, `findings`, `investigation_notes`, `evidence_count`, `duration_minutes`.
- **`Escalation`**: `escalation_id`, `escalation_type`, `timestamp`, `reason`, `recipient_role`.
- **`Asset`**: `asset_id`, `name`, `criticality`, `environment`, `system_type`, `owner`, `monitoring_expectation`.
- **`CSE`**: `cse_id`, `name`, `sector`, `peer_cohort`, `submission_period`.

### 3.3 The Two Pillars of Supervisory Intelligence
1. **Execution-Gap Intelligence**:
   Detects divergence between documented controls and actual operational behavior:
   - *Rapid Closure Anomaly*: Critical alerts closed with median duration of 11 minutes vs peer median of 4.8 hours.
   - *Repetitive Investigations*: Clusters of identical narratives ("Alert investigated and found no malicious activity.") indicating superficial checklist compliance.
   - *Critical Alerts Without Escalation*: P1 incidents closed without notifying CISO or infrastructure leads.
   - *Repeated Alerts Without Remediation*: Assets (e.g. DB-SERVER-07) experiencing chronic recurring alerts over 4 months without root-cause resolution.

2. **Negative-Space Intelligence**:
   Detects what **should** exist in operational evidence but is missing:
   - *Critical Asset Monitoring Blind Spots*: Tier-1 SCADA RTUs or Core Databases where `monitoring_expectation = YES` but observed security activity = 0.
   - *Missing Threat Categories*: Zero privilege escalation or lateral movement telemetry over 90 days across enterprise AD.
   - *Workflow Omissions*: Cases closed with zero investigations, zero evidence artifacts, or bypassed lifecycle stages.

### 3.4 Local Air-Gapped AI & Explainability Engine
- Strictly offline operation (`llama.cpp` runtime, quantized local model weights).
- Deterministic, evidence-grounded summary generation: every claim is directly cited from extracted records with SHA-256 verification signatures.
- Cosine similarity matrix using TF-IDF and local embeddings to cluster boilerplate investigation texts.
- **Zero internet access, zero cloud telemetry, zero SaaS dependencies.**

### 3.5 Prioritized Manual Review Queue Formula
```
Review Priority Score = 
  (Signal Strength × 0.25) +
  (Evidence Confidence × 0.20) +
  (Supervisory Relevance × 0.20) +
  (Anomaly / Novelty × 0.10) +
  (Potential Impact × 0.15) +
  (Data Reliability × 0.10)
```
Normalized to a 0–100 score to curate top-N samples for examiners.

---

## 4. Hardware & Infrastructure Requirements

| Specification | Development / Prototype | NCIIPC Production Baseline |
| :--- | :--- | :--- |
| **CPU** | 8+ x86_64 Cores | 16–32 Enterprise Cores |
| **RAM** | 16–32 GB DDR4/DDR5 | 64–128 GB ECC Registered |
| **Storage** | 256 GB NVMe SSD | 2–4 TB Enterprise PCIe 4.0 NVMe |
| **GPU (Optional)** | None required | 16–24 GB VRAM (RTX 4090 / A4000) for high-throughput batch NLP |
| **Network** | Loopback only (Air-Gapped) | Air-Gapped Subnet (Isolated VLAN, No Default Gateway) |
| **OS** | Windows 10/11 or Ubuntu 22.04 LTS | RHEL 9 / Rocky Linux 9 / Hardened Windows Server |
