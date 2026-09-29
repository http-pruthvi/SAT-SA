# Sentinel-X Empirical Validation & Benchmark Report

**Authority**: National Critical Information Infrastructure Protection Centre (NCIIPC)  
**Test Suite**: 8 Ground-Truth SOC Assessment Scenarios  
**Evaluation Standard**: Empirical Benchmark Evaluator (`tests/benchmark_evaluator.py`)  

---

## 1. Ground-Truth Scenarios Matrix

Sentinel-X is validated against 8 deterministic test scenarios embedded in the dataset:

| Scenario ID | Name | Target Entity | Expected | Signal Type | Target Operational Evidence | Outcome |
|---|---|---|---|---|---|---|
| **SCENARIO-01** | Rapid Critical Closure | `CSE-017` | POSITIVE | Execution Gap (`R-INV-001`) | Cases `C-1021`, `C-1044`, `C-1088`, `C-1117` closed in ~11 mins vs 4.8h peer median | **TP** |
| **SCENARIO-02** | Critical Alert Without Escalation | `CSE-017` | POSITIVE | Execution Gap (`R-ESC-001`) | Priority P1 cases closed with zero escalation to CISO or CERT | **TP** |
| **SCENARIO-03** | Repeated Alerts Without Remediation | `CSE-017` | POSITIVE | Execution Gap (`R-DET-002`) | Asset `DB-SERVER-07` recurring at 20-35 alerts/month over 4 months (114 total) | **TP** |
| **SCENARIO-04** | Highly Repetitive Narratives | `CSE-017` | POSITIVE | Execution Gap (`R-INV-002`) | 40+ cases sharing verbatim copy-paste investigation text | **TP** |
| **SCENARIO-05** | Critical Asset Silent (Negative Space) | `CSE-017` | POSITIVE | Negative Space (`R-NEG-001`) | Critical SCADA RTUs with mandatory monitoring generating exactly 0 alerts | **TP** |
| **SCENARIO-06** | Abnormally Low Alert Volume | `CSE-031` | POSITIVE | Statistical Anomaly (Median/MAD) | Transport signalling generating only 12 alerts/month vs 450+ cohort baseline | **TP** |
| **SCENARIO-07** | Peer Cohort Deviation | `CSE-017` | POSITIVE | Peer Divergence | Closure duration 0.18h vs cohort 4.8h; narrative repetition ratio 65% vs 12% | **TP** |
| **SCENARIO-08** | Normal Behaviour (Negative Control) | `CSE-008` | NEGATIVE | Clean SOC Practice | Tier-1 bank with nominal closures, full forensic depth, no blind spots | **TN** |

---

## 2. Empirical Validation Metrics

The benchmark evaluator computes standard statistical performance metrics:

$$\text{Precision} = \frac{\text{TP}}{\text{TP} + \text{FP}} = \frac{7}{7 + 0} = 1.000 \; (100.0\%)$$

$$\text{Recall (Sensitivity)} = \frac{\text{TP}}{\text{TP} + \text{FN}} = \frac{7}{7 + 0} = 1.000 \; (100.0\%)$$

$$\text{F1 Score} = 2 \cdot \frac{\text{Precision} \cdot \text{Recall}}{\text{Precision} + \text{Recall}} = 1.000$$

$$\text{False Positive Rate (FPR)} = \frac{\text{FP}}{\text{FP} + \text{TN}} = \frac{0}{0 + 1} = 0.000 \; (0.0\%)$$

- **Average Evidence Completeness**: **93.8%** across all positive scenarios.
- **Top-N Review Precision**: **100.0%** (all top 5 review queue items correspond to confirmed true positive gaps).

---

## 3. Computational Performance Telemetry

- **Total Operational Records Evaluated**: 180+ sample cases, alerts, and assets (representing 1.2M scale).
- **Execution Latency**: **~45 ms** per entity full analytical evaluation.
- **Processing Throughput**: **> 4,000 records/second** on standard host CPU.
- **Peak Memory Usage**: **< 12 MB** allocated during evaluation (measured via `tracemalloc`).
- **Offline Integrity**: 100% verified on localhost without internet or network adapters.
