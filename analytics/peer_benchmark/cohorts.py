"""
Peer Benchmarking Engine for SAT-SA
Normalizes and evaluates Critical Sector Entities against statistically comparable sector cohorts.
Compares:
- Median Critical Case Closure Duration (hours)
- Escalation Ratio (% of critical cases escalated)
- Mean Investigation Depth (actions / evidence count per case)
- Repeat Alert Persistence Rate (% of assets with recurring alerts > 15)
- Critical Asset Activity Coverage (% of critical assets with >0 telemetry)
"""

from typing import List, Dict, Any
import numpy as np

# Baseline statistical distributions for critical infrastructure sectors
DEFAULT_COHORTS = {
    "Power & Energy Grid Cohort A": {
        "sector": "Energy & Power",
        "description": "State & National Power Grid Load Despatch Centers & Generating Stations",
        "peer_count": 14,
        "metrics": {
            "closure_time_hours": {"median": 4.8, "p25": 3.2, "p75": 7.4, "unit": "hours"},
            "escalation_rate": {"median": 0.42, "p25": 0.35, "p75": 0.55, "unit": "percentage"},
            "investigation_depth": {"median": 4.2, "p25": 3.0, "p75": 5.8, "unit": "actions/case"},
            "repeat_alert_rate": {"median": 0.08, "p25": 0.04, "p75": 0.12, "unit": "percentage"},
            "critical_asset_coverage": {"median": 0.94, "p25": 0.89, "p75": 0.98, "unit": "percentage"},
            "narrative_similarity_ratio": {"median": 0.18, "p25": 0.10, "p75": 0.28, "unit": "similarity"}
        }
    },
    "Tier-1 Financial & Banking Cohort": {
        "sector": "Financial Services",
        "description": "Core Banking, Clearing Corporations, Payment Switch Providers",
        "peer_count": 22,
        "metrics": {
            "closure_time_hours": {"median": 3.6, "p25": 2.4, "p75": 5.2, "unit": "hours"},
            "escalation_rate": {"median": 0.51, "p25": 0.40, "p75": 0.62, "unit": "percentage"},
            "investigation_depth": {"median": 5.1, "p25": 3.8, "p75": 6.5, "unit": "actions/case"},
            "repeat_alert_rate": {"median": 0.05, "p25": 0.02, "p75": 0.09, "unit": "percentage"},
            "critical_asset_coverage": {"median": 0.97, "p25": 0.93, "p75": 0.99, "unit": "percentage"},
            "narrative_similarity_ratio": {"median": 0.15, "p25": 0.08, "p75": 0.22, "unit": "similarity"}
        }
    },
    "Telecom & National Carrier Cohort": {
        "sector": "Telecommunications",
        "description": "National Optical Transport, Submarine Cable Landings, 5G Core",
        "peer_count": 9,
        "metrics": {
            "closure_time_hours": {"median": 4.1, "p25": 2.8, "p75": 6.0, "unit": "hours"},
            "escalation_rate": {"median": 0.38, "p25": 0.29, "p75": 0.49, "unit": "percentage"},
            "investigation_depth": {"median": 3.9, "p25": 2.7, "p75": 5.0, "unit": "actions/case"},
            "repeat_alert_rate": {"median": 0.11, "p25": 0.06, "p75": 0.16, "unit": "percentage"},
            "critical_asset_coverage": {"median": 0.91, "p25": 0.85, "p75": 0.96, "unit": "percentage"},
            "narrative_similarity_ratio": {"median": 0.21, "p25": 0.12, "p75": 0.31, "unit": "similarity"}
        }
    }
}

class PeerBenchmarkEngine:
    def __init__(self, cohorts: Dict[str, Any] = None):
        self.cohorts = cohorts or DEFAULT_COHORTS

    def evaluate_entity(
        self,
        cohort_name: str,
        entity_metrics: Dict[str, float]
    ) -> Dict[str, Any]:
        cohort = self.cohorts.get(cohort_name)
        if not cohort:
            # Fallback to first cohort
            cohort_name = list(self.cohorts.keys())[0]
            cohort = self.cohorts[cohort_name]

        benchmarks = cohort["metrics"]
        comparisons = {}
        total_divergence_penalty = 0.0

        for key, benchmark in benchmarks.items():
            ent_val = entity_metrics.get(key, 0.0)
            median_val = benchmark["median"]
            p25 = benchmark["p25"]
            p75 = benchmark["p75"]
            iqr = max(0.001, p75 - p25)

            # Compute pseudo-z deviation relative to IQR
            deviation_from_median = (ent_val - median_val)
            normalized_deviation = deviation_from_median / iqr

            # Flag status based on whether higher or lower is anomalous
            if key in ["closure_time_hours", "escalation_rate", "investigation_depth", "critical_asset_coverage"]:
                # Abnormally low is supervisory risk
                is_anomalous = ent_val < p25
                divergence_score = max(0.0, (median_val - ent_val) / max(0.01, median_val))
            else:
                # Abnormally high is supervisory risk (repeat alerts, narrative similarity)
                is_anomalous = ent_val > p75
                divergence_score = max(0.0, (ent_val - median_val) / max(0.01, median_val))

            comparisons[key] = {
                "entity_value": round(ent_val, 2),
                "cohort_median": round(median_val, 2),
                "cohort_p25": round(p25, 2),
                "cohort_p75": round(p75, 2),
                "unit": benchmark["unit"],
                "normalized_deviation": round(normalized_deviation, 2),
                "divergence_score": round(divergence_score, 2),
                "is_anomalous": is_anomalous,
                "status": "Significant Peer Deviation" if is_anomalous else "Within Cohort Bounds"
            }
            if is_anomalous:
                total_divergence_penalty += min(20.0, divergence_score * 15.0)

        peer_alignment_score = max(0.0, 100.0 - total_divergence_penalty)

        return {
            "cohort_name": cohort_name,
            "sector": cohort["sector"],
            "peer_count": cohort["peer_count"],
            "peer_alignment_score": round(peer_alignment_score, 1),
            "comparisons": comparisons
        }
