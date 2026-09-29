# SAT-SA: Supervisory Analytics Methodology

**Authority**: National Critical Information Infrastructure Protection Centre (NCIIPC)  
**Document**: Technical Analytics Methodology & Detection Protocols  

---

## 1. Supervisory Paradigm: Beyond Compliance Checklists

Traditional audits rely heavily on self-assessments, static policy documents, and sample screenshots. SAT-SA analyzes **operational ground-truth** across periodic SOC submissions.

### The Supervisory Analytical Stack

```
1. Ground Truth Records (Alerts, Cases, Investigations, Assets)
       ↓
2. Feature Derivation (Durations, Text N-Grams, Graph Degree, Historical Means)
       ↓
3. Dual-Engine Analytical Scrutiny
   ├── Engine A: Execution Gap (Control promised vs operational reality)
   └── Engine B: Negative Space (Expected evidence missing from records)
       ↓
4. Multi-Sector Cohort Normalization (Peer distributions: P25, Median, P75)
       ↓
5. 7-Step Evidence Chain Assembly (Complete Auditability)
       ↓
6. Prioritized Queue Extraction (Capped manual workload for examiners)
```

---

## 2. Execution-Gap Analytics Protocols

### 2.1 Rapid Closure Anomaly (Rule R-INV-002)
- **Mathematical Principle**: Let $T_c$ denote the investigation duration of critical incident $c \in C_{\text{crit}}$. If $\text{Median}(T_c) < \tau_{\text{rapid}}$ (e.g. 30 mins) while $\text{Median}_{\text{peer}} \ge 4.8\text{ hrs}$, the likelihood of adequate memory dump, network packet inspection, and threat actor containment is near zero.
- **Evidential Corroboration**: Checks investigation notes length, evidence count, and analyst ticket counts.

### 2.2 Repetitive Investigation Narratives (Rule R-INV-003)
- **Mathematical Principle**: Construct TF-IDF word & character n-gram vectors $V_i = \text{TFIDF}(\text{Notes}_i)$. Compute pairwise cosine similarity matrix:
  $$S_{ij} = \frac{V_i \cdot V_j}{\|V_i\| \|V_j\|}$$
  Form dense clusters where $S_{ij} \ge 0.85$. Flag clusters whose membership exceeds 5 cases across distinct analyst shifts.

### 2.3 Unsupervised Critical Incident Resolution (Rule R-ESC-004)
- **Detection Logic**:
  $$\text{Flag}(c) = \mathbb{I}(\text{Severity}(c) = \text{Critical}) \land \mathbb{I}(\text{Count}(\text{Escalations}(c)) = 0) \land \mathbb{I}(\text{Status}(c) = \text{Closed})$$
- Traces whether internal Tier-3, CISO, or NCIIPC notifications were suppressed.

### 2.4 Chronic Unremediated Alerts (Rule R-OPS-005)
- Evaluates repeated alert persistence per asset across consecutive months $m_1, m_2, \dots, m_k$. If alert volume fails to abate ($\ge 15$ alerts/month) and text mining reveals no configuration patch or root-cause change, flag as chronic unmitigated operational risk.

---

## 3. Negative-Space Detection Protocols

### 3.1 Critical Asset Monitoring Blind Spots (Rule R-DET-001)
- Let $A_{\text{crit}}$ be registered critical infrastructure assets where $\text{MonitoringExpectation} = \text{True}$.
- Observed alert set: $E = \{a \mid a.\text{asset\_id} \in A\}$.
- If $|E_{\text{asset}}| = 0$ over a 90-day assessment window, the asset is tagged as **Total Monitoring Blind Spot**.
- Corroborates whether log pipelines, forwarders, or syslog agents were disabled or silently dropped.

### 3.2 Category & Telemetry Absence
- Checks for complete absence of canonical threat categories:
  - Identity & Active Directory: Privilege Escalation
  - Network Perimeter: Command & Control (C2)
  - Data Protection: Exfiltration / DLP
  - Industrial OT: SCADA telemetry sequence anomalies

---

## 4. Decomposable Supervisory Attention Indicator

Avoids opaque single "security scores". Presents 6 distinct, clickable supervisory dimensions:
1. **Detection** (0 to 25): Weighted by blind spots and missing attack categories.
2. **Investigation** (0 to 25): Weighted by rapid closure anomalies and boilerplate notes.
3. **Escalation** (0 to 20): Weighted by unescalated critical cases.
4. **Incident Response** (0 to 15): Weighted by unremediated persistent alerts.
5. **Security Operations** (0 to 10): Weighted by shift imbalances and log integrity.
6. **Governance** (0 to 5): Weighted by SLA gaming vs substantive risk reduction.

Total Attention Indicator: **0 to 100** (Higher indicates urgent supervisory attention required).  
Coupled with **Evidence Confidence Rating (%)** grounded in dataset completeness and traceable samples.
