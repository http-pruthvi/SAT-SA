# Sentinel-X AI & NLP Methodology: Air-Gapped Intelligence

**Authority**: National Critical Information Infrastructure Protection Centre (NCIIPC)  
**Document**: Local AI Architecture, Embedding Pipelines, Zero-Hallucination Grounding  

---

## 1. Non-Negotiable Air-Gapped AI Principles

1. **Local-Only Inference**:
   - Zero outbound requests to external AI APIs (no OpenAI, Gemini, Claude, Hugging Face Hub runtime).
   - Zero data exfiltration risk: models run strictly on NCIIPC-controlled host hardware.
2. **LLM as Summarizer, Never Source of Truth**:
   - The LLM cannot invent evidence or make autonomous supervisory declarations.
   - Every generated statement must cite retrieved structured operational records (Alert IDs, Case IDs, Asset IDs).
3. **Zero-Hallucination Safe Fallback**:
   - If evidence is missing, contradictory, or below confidence thresholds, the system returns:  
     `"I do not have sufficient evidence to determine this."`

---

## 2. Text Similarity & Repetitive Investigation Detection

### 2.1 The Supervisory Problem
Superficial compliance often manifests as analysts copy-pasting standard boilerplate responses into investigation records without performing real technical analysis.

### 2.2 Local Vector Pipeline

```
Investigation Text Narratives
             │
             ▼
Local Quantized Embedding Model
(e.g., bge-small-en-v1.5, 384 dimensions)
             │
             ▼
Local Qdrant In-Memory Vector Store
(qdrant_client(":memory:"))
             │
             ▼
Pairwise Cosine Similarity Matrix
$$S_{ij} = \frac{\mathbf{u}_i \cdot \mathbf{v}_j}{\|\mathbf{u}_i\| \|\mathbf{v}_j\|}$$
             │
             ▼
Dense Cluster Extraction (Threshold: 0.85, Min Size: 5)
             │
             ▼
"Potential Repetitive Investigation Pattern Detected"
```

### 2.3 Non-Defamatory Advisory Language Policy
Sentinel-X **NEVER** declares an investigation was "fake" or that an analyst committed misconduct. The regulatory standard requires objective, non-prejudicial advisory wording:

> **Compliant Text**: *"Potential repetitive investigation pattern detected across 31 cases sharing identical triage notes. Manual examination recommended to verify investigative depth."*  
> **Prohibited Text**: *"Analyst committed fraud / fake investigations detected."*

---

## 3. Grounded Local AI Assistant Architecture

The assistant enables natural language querying over supervisory evidence using a 5-stage retrieval pipeline:

```
Examiner Question
        │
        ▼
1. Intent Recognition (Regex & Keyword Mapping)
        │
        ▼
2. Structured Evidence Retrieval (SQL / Memory Cache)
        │
        ▼
3. Evidence Grounding & Verification
        │
        ▼
4. Local LLM Narrative Generation
        │
        ▼
5. Output Response + Exact Operational Citations
```

### 3.1 Standard Grounded Queries Supported
1. **Rapid Critical Closure**: Identifies cases closed in minutes, reports observed median vs peer benchmark median, cites Case IDs (`C-1021`, `C-1044`, etc.).
2. **Why CSE is Highlighted**: Breaks down Attention Indicator score, lists top drivers (Execution gaps, Negative space, Repeated alerts), confirms DQ completeness.
3. **Monitoring Blind Spots**: Reports critical systems with 0 alerts, validates data completeness, cites Asset IDs (`SCADA-RTU-TRANS-01`).
4. **Repetitive Investigation Patterns**: Reports narrative similarity clusters and sample case citations.
5. **Peer Cohort Comparison**: Cites cohort name, peer count, statistical deviation in closure times and repetition ratios.
6. **Supervisory Dossier Summary**: Generates executive profile with data quality, key signals, and audit excerpt.
7. **Out-of-Scope / Missing Evidence**: Safeguard activates immediately: *"I do not have sufficient evidence to determine this."*
