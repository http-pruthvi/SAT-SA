# Sentinel-X REST API Specification

**Base URL**: `http://127.0.0.1:8000/api`  
**API Specification**: OpenAPI 3.0 / Swagger accessible locally at `/docs`  
**Security**: Bearer Session Tokens / Local RBAC Middleware  

---

## 1. System Health & Portfolio

### `GET /api/health`
Returns node operational status, air-gap verification, and audit chain state.
```json
{
  "status": "OPERATIONAL",
  "system": "SAT-SA (Supervisory Analytics Tool for SOC Assessment)",
  "agency": "National Critical Information Infrastructure Protection Centre (NCIIPC)",
  "deployment_model": "Air-Gapped / Fully Offline / Local Processing",
  "internet_connectivity": "DISABLED (VERIFIED)",
  "cloud_services": "DISABLED (VERIFIED)",
  "entities_loaded": 4,
  "audit_chain_valid": true
}
```

### `GET /api/portfolio`
Returns portfolio summary across all assessed Critical Sector Entities.
- Includes: Attention score, Data quality score, Execution gap count, Negative space count.

---

## 2. Entity Assessment & Analytical Details

### `GET /api/entity/{cse_id}`
Returns complete analytical profile for a given CSE (`CSE-017`, `CSE-008`, `CSE-031`, `CSE-044`).
- Output: Data quality breakdown, Attention indicators, Findings list, Review queue, Negative-space signals, Sample records.

### `GET /api/findings`
Returns all findings across the portfolio or filtered by `?cse_id=...` and `?category=...`.

### `GET /api/finding/{finding_id}`
Returns granular evidence dossier for a specific finding (supporting alerts, cases, assets, and peer context).

### `GET /api/review-queue`
Returns prioritized review queue items ordered by calculated priority score.

### `POST /api/disposition`
Records human supervisory judgement and signs the transaction into the cryptographic audit ledger.
```json
{
  "finding_id": "SAT-EXE-00421",
  "decision": "Accept Signal",
  "disposition_notes": "Forensic review confirms lack of packet trace artifacts in 11-minute closure window.",
  "override_reason": null,
  "examiner_name": "NCIIPC_Senior_Examiner"
}
```

---

## 3. Local Authentication & RBAC

### `POST /api/auth/login`
Authenticates local credentials against salted SHA-256 hashes.
```json
{
  "username": "lead_examiner",
  "password": "<value of SATSA_PASSWORD_LEAD_EXAMINER>"
}
```
Returns session token, role, and expiry timestamp.

### `POST /api/auth/logout`
Revokes active session token.

### `GET /api/auth/me`
Validates session token via query parameter `?token=...`.

---

## 4. Ingestion & Validation Gateway

### `POST /api/ingestion/upload`
Uploads a periodic submission payload (CSV or JSON).
- Query params: `?cse_id=...&period=...&filename=...`
- Payload: Canonical JSON structure or multi-part form.
- Returns: `IngestionReport` with completeness, schema validity, duplicate rate, timestamp validity, and overall DQ score.

### `GET /api/ingestion/history`
Lists all historical submissions and SHA-256 integrity checksums.

---

## 5. Local AI Assistant & Grounded Queries

### `POST /api/assistant/query`
Natural language inquiry over operational evidence with zero hallucination safeguards.
```json
{
  "query": "Show me critical alerts closed unusually quickly.",
  "cse_id": "CSE-017",
  "examiner_name": "NCIIPC_Senior_Examiner"
}
```
Returns:
```json
{
  "answer": "Sentinel-X detected that Northern Power Grid Corporation closed critical alerts with an observed median investigation time of 11.0 minutes (comparable peer benchmark median: 4.8 hours). Supporting cases include C-1021, C-1044, C-1088, C-1117...",
  "citations": ["C-1021", "C-1044", "C-1088", "C-1117"],
  "intent": "RAPID_CLOSURE_QUERY"
}
```

---

## 6. Empirical Benchmark Evaluator

### `GET /api/benchmark/run`
Executes empirical validation benchmark across all 8 ground-truth scenarios.
- Returns: Precision, Recall, F1, False Positive Rate, Evidence Completeness, Throughput, and Scenario outcome cards.

---

## 7. Reports, Audit & Analytics

- `GET /api/reports/{cse_id}`: Compiles official supervisory assessment report.
- `GET /api/audit-logs`: Retrieves immutable cryptographic audit trail and verifies hash chain integrity.
- `GET /api/graph/{cse_id}`: Returns NetworkX relationship subgraph nodes and edges.
- `GET /api/peer-benchmark/{cse_id}`: Returns cohort distributions and statistical deviations.
- `GET /api/negative-space/{cse_id}`: Returns monitoring blindspots, missing categories, and workflow omissions.
- `GET /api/rules`: Returns modular supervisory rules catalog.
- `POST /api/demo/reset`: Resets demo state to initial clean baseline.
