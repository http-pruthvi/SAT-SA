# Sentinel-X Analytics Methodology & Mathematical Formulation

**Authority**: National Critical Information Infrastructure Protection Centre (NCIIPC)  
**Document**: Supervisory Analytics Methodology, Statistical Formulations & Negative-Space Logic  

---

## 1. Robust Statistical Baselines & Anomaly Detection

Traditional mean and standard deviation metrics are vulnerable to severe distortion in SOC environments due to heavy-tailed incident distributions and burst traffic. Sentinel-X uses non-parametric robust statistics:

### 1.1 Median and Median Absolute Deviation (MAD)
For a distribution of operational metrics $X = \{x_1, x_2, \dots, x_n\}$ (e.g., ticket closure durations):

$$\tilde{X} = \text{median}(X)$$

$$\text{MAD} = \text{median}(|x_i - \tilde{X}|)$$

### 1.2 Modified Z-Score (Outlier Detection)
To detect anomalous outliers (such as closure speeds far below peer norms or abnormally suppressed alert volume):

$$M_i = \frac{0.6745 \cdot (x_i - \tilde{X})}{\text{MAD}}$$

- If $M_i < -2.5$: Severe speed outlier (indicates rapid superficial closure without investigation).
- If $M_i < -2.0$ on volume: Statistically significant suppression / log outage.

### 1.3 Percentile Bounding
The system computes $P_5, P_{25}, P_{50}, P_{75}, P_{95}$ bounds to model normal operational dispersion across peer entities without parametric distribution assumptions.

---

## 2. Negative-Space Detection & Safety Gating

### 2.1 The Mathematical Safety Rule
A core supervisory vulnerability is misdiagnosing missing records as control failures when the data submission itself was incomplete. Sentinel-X enforces:

$$\text{Observed Evidence} + \text{Expected Evidence} + \text{Data Quality Score} + \text{Coverage Confidence} = \text{Signal}$$

### 2.2 Safety Gating Thresholds
1. **Completeness Gate**:
   $$\text{Data Quality Score} \ge 85.0\%$$
2. **Coverage Confidence Gate**:
   $$\text{Asset Inventory Mapping} \ge 70.0\%$$

**Evaluation Matrix**:
- **Condition A**: Critical Asset + Monitoring Expected + Valid Submission ($\ge 85\%$) + 0 Security Alerts = **POTENTIAL MONITORING BLIND SPOT (R-NEG-001)**
- **Condition B**: Critical Asset + Incomplete Dataset ($< 85\%$) + 0 Security Alerts = **INSUFFICIENT EVIDENCE (SIGNAL SUPPRESSED)**

---

## 3. Modular Supervisory Rules Engine

Rules are stored in decoupled, versioned modules under `rules/`:
- `rules/detection/`: Unremediated repeat alerts (`R-DET-002`), detection volume drift.
- `rules/investigation/`: Rapid critical closure (`R-INV-001`), boilerplate narratives (`R-INV-002`), shallow evidence (`R-INV-003`).
- `rules/escalation/`: Critical alerts without escalation (`R-ESC-001`), delayed notification (`R-ESC-002`).
- `rules/monitoring/`: Peripheral silence (`R-MON-001`), missing telemetry categories (`R-MON-002`).
- `rules/negative_space/`: Monitoring blind spots (`R-NEG-001`), omitted workflow stages (`R-NEG-002`).

Every rule exposes: Rule ID, version, mathematical threshold, evidence requirements, confidence score calculation, and explanation template.

---

## 4. Peer Benchmarking & Cohort Normalization

Never compare an energy utility against an online retailer. Sentinel-X groups entities into configurable cohorts based on:
1. **Critical Sector** (Power & Energy, Banking, Telecom, Transport).
2. **Operational Scale** (High: >1M alerts/quarter, Medium: 300k–1M, Low: <300k).
3. **Environment Complexity** (OT/SCADA vs Cloud vs Enterprise IT).

### Peer Alignment Score Formula:
$$\text{Peer Alignment} = 100 - \sum_{k=1}^{K} w_k \cdot \min(100, |\text{Deviation}_k|)$$

Where weights $w_k$ reflect supervisory significance:
- Closure time divergence ($w = 0.25$)
- Escalation rate divergence ($w = 0.25$)
- Narrative similarity ratio ($w = 0.20$)
- Critical asset coverage ($w = 0.20$)
- Repeat alert persistence ($w = 0.10$)

---

## 5. Multi-Dimensional Review Prioritization Formula

To eliminate opaque risk scores, review queue items are prioritized using transparent multi-criteria evaluation:

$$\text{Priority Score} = \left( \sum_{i} \alpha_i \cdot S_i \right) \times 100$$

Where:
- Signal Strength ($\alpha = 0.25$)
- Evidence Confidence ($\alpha = 0.20$)
- Supervisory Relevance ($\alpha = 0.20$)
- Anomaly Novelty ($\alpha = 0.15$)
- Asset Criticality / Potential Impact ($\alpha = 0.10$)
- Data Reliability ($\alpha = 0.10$)

Examiners can override any calculated priority, but must submit an immutable justification recorded into the audit trail.
