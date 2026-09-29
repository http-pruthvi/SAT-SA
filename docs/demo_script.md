# SAT-SA: 2-Minute Prototype Demonstration Flow Script

**For**: NCIIPC Leadership & Technical Evaluation Board  
**Target Duration**: 120 Seconds (0:00 to 2:00)  

---

### Step 1 (0:00 – 0:15): Ingestion & Data Quality Gateway
- **Action**: Load CSE-017 dataset (Northern Power Grid Corporation).
- **Display**: Ingestion Summary:
  - 1.2M Ingested Alerts
  - 42,000 Cases
  - 8,400 Registered Infrastructure Assets
  - **96.0% Data Completeness** (Validates prerequisite data reliability before running analytics).
- **Voiceover/Note**: *"SAT-SA ingests periodic operational data from Critical Sector Entities in a completely air-gapped environment. It validates data quality first, ensuring absence of evidence is not mistaken for evidence of absence."*

---

### Step 2 (0:15 – 0:30): Portfolio Supervisory Dashboard
- **Action**: Navigate to Portfolio Overview.
- **Display**: Sector Cohorts Heatmap, Entities Requiring Attention.
  - CSE-017 flagged with Supervisory Attention Indicator: **78 / 100** (Evidence Confidence: **93%**).
  - Comparison with compliant peers (Apex Reserve Financial: 24/100).
- **Voiceover/Note**: *"The portfolio view immediately highlights entities where operational practices diverge from self-assessments. CSE-017 requires urgent supervisory scrutiny."*

---

### Step 3 (0:30 – 0:55): Execution-Gap Deep Dive: Critical Alerts Without Escalation
- **Action**: Open Finding `SAT-EXE-00423` (Critical Alert Closed Without Expected Escalation).
- **Display**: Traceable records: Cases C-1021, C-1044, C-1088, C-1117.
  - Priority: Critical / P1.
  - Escalation count: 0.
  - Median closure time: 11 minutes (vs 4.8 hr peer median).
  - Local AI Grounded Narrative explaining the governance gap.
- **Voiceover/Note**: *"SAT-SA detects critical incidents marked closed in 11 minutes with zero escalation to the CISO or NCIIPC. The examiner sees the exact supporting records and grounded explanation."*

---

### Step 4 (0:55 – 1:20): Negative-Space Analytics: Monitoring Blind Spot
- **Action**: Open Negative Space Dashboard and Finding `SAT-NEG-00108`.
- **Display**: Critical OT/SCADA Asset Telemetry Comparison:
  - Asset: `SCADA-RTU-TRANS-01` (Core Grid Transmission RTU).
  - Monitoring Expectation: **YES (Mandatory)**.
  - Observed Operational Activity: **0 Alerts over 90 Days (Total Blind Spot)**.
- **Voiceover/Note**: *"The negative space engine detects what should exist but is absent. While corporate firewalls produce thousands of alerts, core transmission RTUs have been completely silent—revealing a severe monitoring blind spot."*

---

### Step 5 (1:20 – 1:40): Peer Benchmarking Matrix
- **Action**: Open Peer Comparison View.
- **Display**: Distribution curves and percentile plots comparing CSE-017 against *Power & Energy Grid Cohort A*:
  - Closure Duration: 0.18h vs 4.8h median (P5 outlier).
  - Escalation Rate: 5% vs 42% median.
  - Narrative Similarity: 65% vs 18% median.
- **Voiceover/Note**: *"SAT-SA avoids generic benchmarks, evaluating CSE-017 against its specific peer cohort of 14 power grid operators to confirm that the observed behaviour is a true statistical anomaly."*

---

### Step 6 (1:40 – 1:55): 7-Step Evidence Chain & Human-in-the-Loop Disposition
- **Action**: Open Evidence Drilldown for Case C-1021.
- **Display**: Interactive 7-step chain:
  `Source Record (A-8821) -> Derived Feature (10m duration) -> Detected Signal -> Analytical Reason -> Supervisory Finding -> Confidence (91%) -> Examiner Disposition`
- **Action**: Examiner clicks `[Escalate for Inspection]`, enters supervisor justification note, and submits. The decision is recorded in the cryptographically chained audit ledger.
- **Voiceover/Note**: *"The examiner can trace every signal down to the raw packet hash and record a binding supervisory disposition backed by an immutable cryptographic audit trail."*

---

### Step 7 (1:55 – 2:00): Closing Supervisory Principle
- **Display**: Final Screen:
  > **"SAT-SA does not replace supervisory judgement.**  
  > **It identifies where expert attention is most valuable and provides the evidence required to support that judgement."**
