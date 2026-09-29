# Sentinel-X Target Architecture Document

**System**: Sentinel-X (Supervisory Analytics & Assurance Platform)  
**Target Authority**: National Critical Information Infrastructure Protection Centre (NCIIPC)  
**Deployment**: 100% Offline / Air-Gapped / Zero External Dependencies  

---

## 1. High-Level Architectural Topology

Sentinel-X is designed as a batch and periodic supervisory decision-support tool. It converts fragmented SOC evidence into explainable supervisory intelligence for human examiners.

```
                    CSE SUBMISSIONS
             (CSV / JSON / Database Exports)
                           │
                           ▼
                ┌──────────────────────┐
                │    DATA INGESTION    │  <-- Multi-format parsing, schema detection
                └──────────┬───────────┘
                           │
                           ▼
                ┌──────────────────────┐
                │  VALIDATION ENGINE   │  <-- DQ Scoring, Negative-Space Safety Gate
                └──────────┬───────────┘
                           │
                           ▼
                ┌──────────────────────┐
                │ CANONICAL DATA MODEL │  <-- 12 Normalized Relational Entities
                └──────────┬───────────┘
                           │
                           ▼
        ┌───────────────────────────────────────────┐
        │        SUPERVISORY ANALYTICS ENGINE       │
        │                                           │
        │  • Deterministic Supervisory Rules        │
        │  • Statistical & Anomaly Detection        │
        │  • Peer Benchmarking (Configurable Cohort)│
        │  • Negative-Space Analysis (Safety-Gated) │
        │  • Text Similarity & Clustering (NLP)     │
        │  • Relationship Graph Analytics           │
        └──────────────────┬────────────────────────┘
                           │
                           ▼
                ┌──────────────────────┐
                │ SIGNAL FUSION ENGINE │  <-- Multi-dimensional Attention Model
                └──────────┬───────────┘
                           │
                           ▼
                ┌──────────────────────┐
                │   EVIDENCE ENGINE    │  <-- Provenance, Audit Linkage & Trace
                └──────────┬───────────┘
                           │
                           ▼
                ┌──────────────────────┐
                │  LOCAL AI / ASSISTANT│  <-- Zero-hallucination Grounded Q&A
                └──────────┬───────────┘
                           │
                           ▼
                ┌──────────────────────┐
                │  SUPERVISOR CONSOLE  │  <-- React 19 + TypeScript + Tailwind
                └──────────┬───────────┘
                           │
                           ▼
                    HUMAN EXAMINER
                           │
                           ▼
              FINAL SUPERVISORY ASSESSMENT
```

---

## 2. Core Architectural Principles

1. **Air-Gapped Operation by Design**:
   - Zero calls to external AI APIs (no OpenAI, no Gemini, no Claude).
   - Zero cloud runtime dependencies (no SaaS, no telemetry, no CDNs).
   - All ML models (Isolation Forest, Median/MAD, Cosine Vector Search) execute locally on host CPU/memory.

2. **Negative-Space Safety Rule**:
   $$\text{Observed Evidence} + \text{Expected Evidence} + \text{Data Quality} + \text{Coverage Confidence} = \text{Negative-Space Signal}$$
   If Data Quality < 85.0%, the system flags `INSUFFICIENT EVIDENCE` and suppresses supervisory findings.

3. **Deterministic Evidence Provenance**:
   - Every finding directly links to source entity records (Alert IDs, Case IDs, Asset IDs, Investigation notes).
   - All state transitions and examiner dispositions are recorded into an immutable SHA-256 chained audit ledger.

4. **Human-in-the-Loop Supervisory Assurance**:
   - Sentinel-X acts as decision-support. It never autonomously declares breach or compliance.
   - Recommended actions and priority scores are presented to examiners with full explanation templates.

---

## 3. Technology Stack Breakdown

| Tier | Component | Technology | Rationale |
|---|---|---|---|
| **Frontend** | UI Framework | React 19 + TypeScript | Type safety, component modularity |
| | Styling | Vanilla CSS + Tailwind-styled tokens | Zero runtime CDN dependency |
| | Icons | Lucide React | Embedded SVG iconography |
| | Build Tool | Vite | Fast offline compilation (built in 1.02s) |
| **Backend** | API Engine | FastAPI + Uvicorn | Async Python 3.14 REST server |
| | Data Validation | Pydantic v2 | Strict schema validation |
| | ORM / Storage | SQLAlchemy + SQLite/PostgreSQL | Dual support: auto-fallback SQLite for air-gap zero-config, PostgreSQL for high-scale |
| **Analytics** | Data Science | NumPy, SciPy, scikit-learn | Median/MAD, Percentiles, Isolation Forest |
| | Graph Analytics | NetworkX (EntityGraphEngine) | Local relationship topology |
| | Vector Engine | Qdrant Client (`:memory:`) | In-process air-gapped cosine search |
| **Security** | Authentication | Salted SHA-256 RBAC | Local session tokens, zero external auth service |
| | Audit Ledger | Cryptographic SHA-256 chain | Tamper-evident ledger verification |
