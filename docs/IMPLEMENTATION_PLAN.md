# Sentinel-X: Iterative Looping Implementation Plan

**Project**: Sentinel-X (Supervisory Analytics & Assurance Platform)  
**Authority**: National Critical Information Infrastructure Protection Centre (NCIIPC)  
**Methodology**: Iterative Looping Development Method (Inspect -> Plan -> Implement -> Run -> Test -> Verify -> Fix -> Document -> Check Integration -> Move Next)  

---

## Engineering Phase Breakdown

```
Phase 1: Inspection & Current State Assessment (COMPLETE)
   │
   ▼
Phase 2: Database Layer & Canonical Relational Data Model (SQLAlchemy ORM)
   │
   ▼
Phase 3: Dynamic Data Ingestion Gateway & Negative-Space Safety Gate (/ingestion)
   │
   ▼
Phase 4: Modular Versioned Supervisory Rules Catalog (detection, investigation, escalation, monitoring, negative_space)
   │
   ▼
Phase 5: Advanced Anomaly Analytics (Isolation Forest, Median/MAD, Alert Clustering)
   │
   ▼
Phase 6: Investigation Similarity & Vector Search (Local Qdrant / Embeddings)
   │
   ▼
Phase 7: Grounded Local AI Supervisory Assistant (/api/assistant/query)
   │
   ▼
Phase 8: Security, Local Authentication & Role-Based Access Control (RBAC)
   │
   ▼
Phase 9: Synthetic Dataset 8 Scenarios & Empirical Benchmark Evaluator
   │
   ▼
Phase 10: Frontend Integration (Assistant Chat Drawer, Upload Gateway, Benchmark View)
   │
   ▼
Phase 11: End-to-End Integration, Regression Testing & Docker Orchestration
   │
   ▼
Phase 12: Comprehensive Documentation Deliverables Suite & Final Audit
```

---

## Detailed Task Roadmap

### Phase 2: Database Layer & Canonical Data Model
- **Task 2.1**: Implement SQLAlchemy database connection (`backend/database.py`) supporting PostgreSQL with automatic SQLite local fallback for single-node air-gapped workstations.
- **Task 2.2**: Implement canonical relational ORM models (`backend/db_models.py`):
  - `CSETable`, `AssetTable`, `AlertTable`, `CaseTable`, `InvestigationTable`, `EscalationTable`, `ClosureTable`, `SubmissionTable`, `PeerCohortTable`, `FindingTable`, `EvidenceTable`, `AuditEventTable`.
- **Task 2.3**: Implement database initialization and seed scripts.
- **Task 2.4**: Run unit and migration tests to verify relationship integrity and foreign-key cascading.

### Phase 3: Dynamic Data Ingestion Gateway & Negative-Space Safety Gate
- **Task 3.1**: Build `backend/ingestion/uploader.py` supporting multipart file uploads (CSV, JSON, DB dumps).
- **Task 3.2**: Implement automated schema detection, column normalization, and timestamp parsing.
- **Task 3.3**: Implement the strict **Negative-Space Safety Rule**:
  $$\text{Observed} + \text{Expected} + \text{Data Quality} + \text{Coverage Confidence} = \text{Signal}$$
  If Data Quality $< 85\%$ or coverage is unverified, output `INSUFFICIENT EVIDENCE`.
- **Task 3.4**: Expose `/api/ingestion/upload` and `/api/ingestion/history`.
- **Task 3.5**: Verify with test files and malformed payloads.

### Phase 4: Modular Supervisory Rules Catalog
- **Task 4.1**: Create versioned rule folders:
  - `rules/detection/`, `rules/investigation/`, `rules/escalation/`, `rules/monitoring/`, `rules/negative_space/`.
- **Task 4.2**: Define rule schemas with Unique Rule ID, Name, Description, Version, Parameters, Thresholds, Evidence Requirements, and Explanation Templates.
- **Task 4.3**: Integrate rule catalog into analytical engine with version tracking in findings.

### Phase 5: Advanced Statistical & Anomaly Analytics
- **Task 5.1**: Build `analytics/anomaly/statistical_detector.py` implementing Median/MAD (Median Absolute Deviation) and percentile bounds.
- **Task 5.2**: Build `analytics/anomaly/isolation_forest_detector.py` for multidimensional alert timing and volume anomalies.
- **Task 5.3**: Build `analytics/temporal/trend_shift.py` for quarter-over-quarter operational drift.

### Phase 6: Investigation Similarity & Vector Search
- **Task 6.1**: Implement local vector search integration (`ai/embeddings/local_vectors.py`) utilizing local in-memory Qdrant client or local embedding arrays.
- **Task 6.2**: Implement dense narrative clustering to detect boilerplate investigation copy-pasting across disparate analyst shifts.
- **Task 6.3**: Verify wording safeguards: output "Potential repetitive investigation pattern detected", never defamatory or absolute conclusions.

### Phase 7: Grounded Local AI Supervisory Assistant
- **Task 7.1**: Implement `ai/assistant/query_engine.py` with intent extraction and structured evidence retrieval.
- **Task 7.2**: Expose `/api/assistant/query` supporting the 7 mandatory queries:
  1. "Show me critical alerts closed unusually quickly."
  2. "Why is CSE-017 being highlighted?"
  3. "Which critical assets show possible monitoring gaps?"
  4. "Show repeated investigation patterns."
  5. "Compare CSE-017 against its peer cohort."
  6. "Explain this finding."
  7. "Generate a supervisory summary for this CSE."
- **Task 7.3**: Enforce zero-hallucination safeguards: if evidence is missing, answer "I do not have sufficient evidence to determine this."

### Phase 8: Security & Local RBAC
- **Task 8.1**: Implement local password hashing and JWT / session management (`backend/security/auth.py`).
- **Task 8.2**: Implement Role-Based Access Control (Admin, Lead Examiner, Analyst, Auditor).
- **Task 8.3**: Integrate structured audit logging for all authentication and supervisory actions.

### Phase 9: Synthetic Dataset 8 Scenarios & Benchmark Evaluator
- **Task 9.1**: Embed all 8 mandatory benchmark scenarios:
  - Scenario 1: Rapid critical closure
  - Scenario 2: Critical cases without escalation
  - Scenario 3: Repeated alerts without remediation
  - Scenario 4: Repetitive investigation narratives
  - Scenario 5: Critical asset with missing expected activity
  - Scenario 6: Unexpectedly low alert activity
  - Scenario 7: Peer deviation
  - Scenario 8: Normal behaviour (Negative control: MUST NOT trigger findings!)
- **Task 9.2**: Build `tests/benchmark_evaluator.py` calculating:
  - True Positives, False Positives, True Negatives, False Negatives
  - Precision, Recall, F1 Score, False Positive Rate
  - Processing speed (records/sec) and memory consumption.

### Phase 10: Frontend Integration & Enhancement
- **Task 10.1**: Add Local AI Assistant drawer/chat component in the frontend.
- **Task 10.2**: Add Ingestion Upload portal with live Data Quality score card.
- **Task 10.3**: Add Benchmark Evaluation dashboard.
- **Task 10.4**: Update branding to Sentinel-X styling (Dark navy/blue/neutral grey, security-tech aesthetic).

### Phase 11: End-to-End Testing & Docker Orchestration
- **Task 11.1**: Run complete pytest and E2E test suite.
- **Task 11.2**: Update `docker-compose.yml` for Sentinel-X offline deployment.

### Phase 12: Comprehensive Documentation Deliverables Suite & Final Audit
- **Task 12.1**: Generate all required documentation files:
  - `README.md`, `ARCHITECTURE.md`, `DATA_MODEL.md`, `ANALYTICS_METHODOLOGY.md`, `AI_METHODOLOGY.md`, `SECURITY.md`, `OFFLINE_DEPLOYMENT.md`, `VALIDATION.md`, `API.md`, `DEMO_GUIDE.md`.
- **Task 12.2**: Complete 27-item Final Self-Audit checklist.
