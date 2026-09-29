# Sentinel-X: Current State Assessment

**Project**: Sentinel-X (Supervisory Analytics & Assurance Platform)  
**Authority**: National Critical Information Infrastructure Protection Centre (NCIIPC)  
**Inspection Date**: 2026-09-29  
**Assessment Phase**: Phase 0 — Baseline Repository Inspection  

---

## 1. Existing Architecture & Directory Map

The repository currently contains an initial working prototype structured as:

```
157/
├── backend/
│   ├── main.py                  # FastAPI server with baseline REST endpoints
│   ├── models.py                # Pydantic v2 domain schemas
│   ├── ingestion/loader.py      # Hardcoded multi-entity data loader
│   ├── validation/data_quality.py # Basic data quality scoring engine
│   ├── evidence/engine.py       # Evidence finding & priority scoring logic
│   └── audit/logger.py          # Cryptographic SHA-256 chained audit logger
├── analytics/
│   ├── execution_gap/           # Rapid closure, repetitive text, unescalated, unremediated
│   ├── negative_space/          # Blind spots, missing categories, workflow omissions
│   ├── peer_benchmark/cohorts.py# Sector cohort percentile comparison
│   └── graph/entity_graph.py    # NetworkX-style node-link topology builder
├── ai/
│   └── local_llm/grounded_summary.py # Deterministic offline narrative generator
├── rules/
│   └── detection/rules.py       # Rule catalog dictionary
├── datasets/
│   ├── sample/generator.py      # Synthetic data generator for CSE-017 and peers
│   └── schemas/canonical_schema.json # JSON Schema for submissions
├── frontend/                    # Vite + React + TypeScript web application
│   ├── src/
│   │   ├── components/          # Dashboard views, modals, demo runner, slide deck
│   │   ├── App.tsx              # Root component & tab router
│   │   ├── index.css            # Dark glassmorphic cyber-supervisory styles
│   │   └── types.ts             # TypeScript interface definitions
├── tests/
│   └── test_analytics.py        # Pytest suite with 9 passing tests
├── deployment/
│   └── docker/                  # Dockerfiles and Nginx reverse proxy config
├── docker-compose.yml           # Basic 2-container compose definition
└── docs/                        # Preliminary documentation
```

---

## 2. Technology Inventory

| Layer | Framework / Library | Current Version / Notes |
| :--- | :--- | :--- |
| **Runtime Environment** | Python 3.14.0, Node.js v22.20.0, npm 11.18.0 | Windows host environment |
| **Backend Framework** | FastAPI 0.110.0, Uvicorn 0.30.1 | Asynchronous ASGI REST server |
| **Data Validation** | Pydantic 2.12.0 | Request/response serialization |
| **Database** | In-memory Python dictionary cache | *Technical Debt: Needs PostgreSQL + SQLAlchemy ORM* |
| **Vector Search** | In-memory TF-IDF + Cosine similarity | *Technical Debt: Needs local Qdrant vector engine* |
| **Analytics & ML** | NumPy 2.x, SciPy 1.17, scikit-learn 1.8 | Rapid closure, TF-IDF n-grams |
| **Frontend Framework** | React 19.x, TypeScript 5.9, Vite 8.3 | Bundled cleanly (zero lint/type errors) |
| **Frontend UI/UX** | Custom CSS design system, Lucide React icons | Dark navy glassmorphic supervisory theme |
| **Testing** | Pytest 9.0.3 | 9 unit/integration tests passing in 1.4s |

---

## 3. Existing Working Functionality

1. **Ingestion Gateway**: Pre-loads 4 Critical Sector Entities (CSE-017, CSE-008, CSE-031, CSE-044).
2. **Data Quality Engine**: Evaluates completeness (96%), schema validity (99.7%), duplicate rate (0.4%), timestamp order, and asset mapping.
3. **Execution Gap Analytics**:
   - Rapid closure detection (11 mins vs 4.8h peer median).
   - Repetitive investigation narrative clustering (31 boilerplate cases identified).
   - Critical alert without escalation detection (C-1021, C-1044).
   - Chronic unremediated alerts (DB-SERVER-07 persistent monthly distribution).
4. **Negative Space Analytics**:
   - Total monitoring blind spot detection (SCADA-RTU-TRANS-01 with 0 alerts over 90 days).
   - Suppressed threat categories detection.
5. **Peer Benchmarking**:
   - Compares CSE against sector cohort distributions (Power Sector Cohort A).
6. **Evidence Chain & Priority Scoring**:
   - 7-step evidence traceability (`Record -> Feature -> Signal -> Reason -> Finding -> Confidence -> Action`).
   - Priority score calculation using weighted formula ($0-100$).
7. **Immutable Audit Logger**:
   - Chained SHA-256 block ledger logging examiner actions and verifiably checking chain integrity.
8. **Frontend Interface**:
   - Portfolio Dashboard, Entity Deep Dive, Execution Gaps, Negative Space, Peer Benchmarks, Evidence & Graph Explorer, Review Queue, Audit Ledger, Printable Supervisory Dossier, Interactive 2-Minute Demo Stepper, and 5-Slide Presentation Deck.

---

## 4. Known Deficiencies & Gaps against Sentinel-X Specifications

1. **Database Layer Missing**:
   - The platform relies on in-memory state in `backend/main.py`. It requires a proper SQLAlchemy database layer supporting PostgreSQL (with SQLite for local air-gapped zero-configuration runs) with relational tables for all canonical entities.
2. **Canonical Data Model Incomplete**:
   - Missing formal entities for `Submission`, `Closure`, `PeerCohort`, `Evidence`, `AuditEvent` as distinct relational tables with foreign-key provenance.
3. **Dynamic Ingestion API Missing**:
   - The current `/ingestion` loader is static; it needs an active file-upload endpoint accepting CSV and JSON files with automated schema detection, column mapping, timestamp normalization, and dynamic data-quality reports.
4. **Negative-Space Safety Rule Incomplete**:
   - Must implement the exact safety formula:
     $$\text{Observed Evidence} + \text{Expected Evidence} + \text{Data Quality} + \text{Coverage Confidence} = \text{Signal}$$
     If data quality is deficient, the system must declare `INSUFFICIENT EVIDENCE` rather than erroneously flagging a negative space blind spot.
5. **Rules Organization**:
   - Rules are in a single dictionary in `rules/detection/rules.py`. Sentinel-X requires organized rule subdirectories: `rules/detection/`, `rules/investigation/`, `rules/escalation/`, `rules/monitoring/`, `rules/negative_space/` with versioned rule definitions.
6. **Advanced Anomaly Analytics**:
   - Missing Isolation Forest, Median Absolute Deviation (MAD), and clustering on multidimensional alert frequencies.
7. **Vector Similarity & Local NLP**:
   - Needs embedded/local vector database (Qdrant client) and sentence similarity for semantic narrative clustering.
8. **Interactive Local AI Assistant Missing**:
   - Needs an active `/api/assistant/query` endpoint that accepts supervisor natural language questions, extracts relevant evidence, and returns strictly grounded, zero-hallucination answers with citation links.
9. **Authentication & RBAC Missing**:
   - Endpoints currently have no local authentication or role verification (Admin, Lead Examiner, Analyst, Auditor).
10. **Synthetic Dataset Needs Scenario 8 (Negative Control)**:
    - Must formalize all 8 deterministic benchmark test cases (including normal behavior that must NOT be flagged).
11. **Comprehensive Validation Benchmark Engine**:
    - Needs an empirical benchmark evaluator calculating True Positive, False Positive, True Negative, False Negative, Precision, Recall, F1, and processing throughput metrics.
12. **Complete Documentation Suite**:
    - Missing required separate documents: `ARCHITECTURE.md`, `DATA_MODEL.md`, `ANALYTICS_METHODOLOGY.md`, `AI_METHODOLOGY.md`, `SECURITY.md`, `OFFLINE_DEPLOYMENT.md`, `VALIDATION.md`, `API.md`, `DEMO_GUIDE.md`.

---

## 5. Security & Architectural Risks

- **Air-Gap Preservation**: Ensure all dependencies, model weights, and assets remain 100% offline with zero runtime CDN/cloud references.
- **Data Integrity**: Incomplete CSE data must never trigger false-positive compliance violations (enforce negative-space safety gate).
- **Hallucination Prevention**: Local LLM/NLP assistant must be strictly constrained to retrieved evidence citations.
