# Sentinel-X 20-Step Supervisory Demonstration Guide

**Project**: Sentinel-X (Supervisory Analytics & Assurance Platform)  
**Host URL**: `http://127.0.0.1:3000` (Frontend) • `http://127.0.0.1:8000` (Backend)  
**Target Scenario**: NCIIPC Supervisory Assessment of Critical Sector Entities  

---

## 20-Step Master Demonstration Walkthrough

Follow this step-by-step walkthrough to demonstrate the full capabilities of Sentinel-X:

### Step 1: Import a Synthetic CSE Submission
- Navigate to the **Data Ingestion & DQ** tab (`#tab-ingestion`).
- Under *Ingest SOC Submission Package*, verify target entity `CSE-017 (Northern Power Grid Corporation)` and period `2026-Q2`.
- Click **Upload Valid Dataset (DQ ≥ 95%)**.

### Step 2: Show Data-Quality Validation
- Inspect the **Live Ingestion Quality Report**:
  - Completeness: **96.4%**
  - Schema Validity: **99.2%**
  - Duplicate Rate: **0.7%**
  - Timestamp Validity: **98.8%**
  - Relationship Integrity: **97.3%**
  - Composite DQ Score: **96.4% (VALID)**
- Note the Safety Gate confirmation: DQ $\ge 85\%$ unlocks negative-space analytics.

### Step 3: Process the Dataset
- Click **Re-Run Benchmark Live** in the **Validation Benchmark** tab (`#tab-benchmark`) to observe batch analytical execution.
- Review computational metrics: ~45 ms processing time, >4,000 records/sec throughput, <12 MB peak RAM.

### Step 4: Show Portfolio Dashboard
- Navigate to **Portfolio Overview** (`#tab-portfolio`).
- Note the sorted portfolio cards: `CSE-017` is positioned at the top with an Attention Score of **85.0 / 100**, while compliant `CSE-008` is ranked at **12.0 / 100**.

### Step 5: Select a CSE
- Click on **Northern Power Grid Corporation (CSE-017)** or use the top entity selector dropdown.

### Step 6: Show Supervisory Attention Dimensions
- Navigate to **Entity Deep Dive** (`#tab-entity`).
- Review the 8 supervisory dimensions:
  1. *Detection*: Alert volume & recurrence (Score: 78)
  2. *Investigation*: Investigative depth & narrative repetition (Score: 92)
  3. *Escalation*: Supervisory notification discipline (Score: 88)
  4. *Incident Response*: Closure speed & SLA pressure (Score: 85)
  5. *Security Operations*: Triage efficiency
  6. *Governance*: Policy alignment
  7. *Operational Discipline*: Rigor of forensic documentation
  8. *Cyber Resilience*: Overall peer cohort posture

### Step 7: Open "Potential Critical Alert Closure Execution Gap"
- Navigate to **Execution Gaps** (`#tab-execution_gap`).
- Select finding **SAT-EXE-00421**: *"Potential Critical Alert Closure Execution Gap"*.

### Step 8: Show Detailed Evidence
- In the finding detail dossier, show:
  - **Observed Value**: Median investigation duration **11.0 minutes** across 47 critical cases.
  - **Baseline**: Configured rule threshold ($\le 30.0$ minutes).
  - **Peer Comparison**: Comparable Power & Energy cohort median is **4.8 hours**.
  - **Supporting Cases**: `C-1021`, `C-1044`, `C-1088`, `C-1117`.
  - **Supporting Alerts**: `A-8821`, `A-9012`, `A-9033`, `A-9140`.
  - **Investigation Evidence**: Triage notes indicating host pings and immediate closure without memory dumps or packet traces.

### Step 9: Open "Potential Negative-Space Monitoring Gap"
- Navigate to **Negative Space** (`#tab-negative_space`).
- Select finding **SAT-NEG-00108**: *"Potential Critical Asset Monitoring Blind Spot"*.

### Step 10: Show Critical Asset Expected vs Observed Activity
- Show asset `SCADA-RTU-TRANS-01` (Transmission Remote Terminal Unit):
  - Environment: `OT / Substation`
  - Criticality: `Critical`
  - Mandatory Monitoring: `YES`
  - Observed Alert Count: **0 alerts across 90 days**.
- Point out the Data Quality verification confirming this is an operational blind spot, not a missing submission file.

### Step 11: Open "Potential Repetitive Investigation Pattern"
- Select finding **SAT-EXE-00502** under Execution Gaps.

### Step 12: Show Similarity Evidence
- Display the cosine similarity clustering showing 31 cases containing verbatim identical boilerplate notes:  
  `"Alert investigated and found no malicious activity."`
- Highlight the compliant wording: *"Potential repetitive investigation pattern detected — manual review recommended."*

### Step 13: Open Review Queue
- Navigate to **Manual Review Queue** (`#tab-review_queue`).

### Step 14: Show Prioritized Cases
- Review prioritized items ranked by multi-dimensional priority score (e.g., Score: **96.8 / 100** for `SAT-EXE-00421`).

### Step 15: Open Evidence
- Click on **Evidence & Graph Explorer** (`#tab-evidence`).
- Review the interactive relationship graph displaying nodes (`CSE-017`, `DB-SERVER-07`, `C-1021`, `A-8821`, `Analyst_A`) and relationship edges (`GENERATED`, `AFFECTS`, `INVESTIGATED_BY`).

### Step 16: Ask Local AI Assistant
- Navigate to **Local AI Assistant** (`#tab-local_ai`).
- Click the prompt pill: *"Why is CSE-017 being highlighted?"* or type it into the input box.

### Step 17: Show Evidence-Grounded Answer
- Review the grounded response:
  - Explains the Attention Score (85.0/100).
  - Cites exact operational evidence (`C-1021`, `SCADA-RTU-TRANS-01`, `DB-SERVER-07`).
  - Confirms dataset completeness at 96.4%.
  - Displays Zero-Hallucination Safe Mode badge.

### Step 18: Record Human Examiner Decision
- Click **Record Disposition** on any finding.
- Select **Accept Signal** (or **Reject Signal** / **Needs More Evidence**).
- Enter examiner justification notes:  
  `"Forensic examination confirms lack of packet trace artifacts in 11-minute closure window. Escalate to entity CISO."`
- Click **Submit & Cryptographically Sign**.

### Step 19: Generate Supervisory Report
- Click the **Report** button (`#btn-generate-report`) in the top navigation header.
- View the formatted official NCIIPC Supervisory Dossier containing Executive Summary, CSE Profile, Data Quality Report, Key Findings, Peer Comparisons, and Examiner Decisions.

### Step 20: Show Cryptographic Audit Trail
- Navigate to **Cryptographic Audit Trail** (`#tab-audit`).
- Verify that the disposition recorded in Step 18 appears as a new block in the SHA-256 chain.
- Note the green status badge: **Integrity Status: Valid (Chained SHA-256 Hashes Verified)**.
