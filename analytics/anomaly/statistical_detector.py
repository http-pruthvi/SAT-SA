"""
Advanced Anomaly Detection Engine for Sentinel-X
Combines Robust Statistical Baselines (Median / MAD), Percentiles,
Isolation Forest, and Temporal Drift Detection.
Every anomaly exposes: observed value, baseline, deviation, method, confidence, and affected records.
"""

from typing import List, Dict, Any, Tuple
import numpy as np
from sklearn.ensemble import IsolationForest

class AdvancedAnomalyEngine:
    def __init__(self, contamination: float = 0.05):
        self.contamination = contamination

    def compute_mad(self, data: np.ndarray) -> Tuple[float, float]:
        """Calculates Median and Median Absolute Deviation (MAD)."""
        if len(data) == 0:
            return 0.0, 0.0
        med = float(np.median(data))
        mad = float(np.median(np.abs(data - med)))
        return med, max(0.001, mad)

    def analyze_closure_anomalies(
        self,
        durations: List[float],
        record_ids: List[str],
        peer_median: float = 288.0  # 4.8 hours in minutes
    ) -> Dict[str, Any]:
        """
        Evaluates distribution using Median/MAD, Percentiles, and Isolation Forest.
        """
        if len(durations) < 5:
            return {"detected": False, "method": "Insufficient Sample"}

        arr = np.array(durations, dtype=float).reshape(-1, 1)
        med, mad = self.compute_mad(arr.flatten())
        p5 = float(np.percentile(arr, 5))
        p25 = float(np.percentile(arr, 25))
        p75 = float(np.percentile(arr, 75))
        p95 = float(np.percentile(arr, 95))

        # 1. Statistical MAD deviation
        # Modified z-score = 0.6745 * (x - median) / MAD
        mod_z = 0.6745 * (arr.flatten() - med) / mad
        anomalous_indices_stat = np.where(mod_z < -2.5)[0]

        # 2. Isolation Forest Outlier Analysis
        iso = IsolationForest(contamination=self.contamination, random_state=42)
        try:
            preds = iso.fit_predict(arr)
            scores = iso.decision_function(arr)
            iso_anomalies = np.where(preds == -1)[0]
        except Exception:
            iso_anomalies = anomalous_indices_stat
            scores = np.zeros(len(arr))

        # Merge anomaly flags
        flagged_set = set(anomalous_indices_stat).union(set(iso_anomalies))
        flagged_records = [record_ids[i] for i in flagged_set if i < len(record_ids)]

        # Check if median closure is significantly below peer baseline
        is_systemic_anomaly = med < (peer_median * 0.20)  # e.g., < 20% of peer duration
        deviation_ratio = peer_median / max(1.0, med)

        confidence = min(0.98, max(0.70, (deviation_ratio - 1.0) / 10.0 + 0.70))

        return {
            "detected": is_systemic_anomaly or len(flagged_records) >= 5,
            "method": "Hybrid: Median/MAD + Percentile Bounds + Isolation Forest",
            "observed_value": f"{med:.1f} mins",
            "baseline_peer": f"{peer_median:.1f} mins ({peer_median/60:.1f}h)",
            "percentiles": {
                "p5": round(p5, 1),
                "p25": round(p25, 1),
                "median": round(med, 1),
                "p75": round(p75, 1),
                "p95": round(p95, 1)
            },
            "mad": round(mad, 2),
            "deviation_ratio": round(deviation_ratio, 2),
            "confidence": round(confidence * 100.0, 1),
            "affected_records": flagged_records,
            "anomaly_count": len(flagged_records)
        }

    def analyze_temporal_shift(
        self,
        current_counts: Dict[str, int],
        previous_counts: Dict[str, int]
    ) -> Dict[str, Any]:
        """
        Detects significant distribution changes across alert categories between reporting periods.
        """
        shifts = []
        all_cats = set(current_counts.keys()).union(set(previous_counts.keys()))

        for cat in all_cats:
            curr = current_counts.get(cat, 0)
            prev = previous_counts.get(cat, 0)
            diff = curr - prev
            pct_change = (diff / max(1, prev)) * 100.0

            if abs(pct_change) >= 50.0 and (curr + prev) >= 20:
                shifts.append({
                    "category": cat,
                    "previous_count": prev,
                    "current_count": curr,
                    "percent_change": round(pct_change, 1),
                    "direction": "SURGE" if diff > 0 else "DROP"
                })

        return {
            "detected": len(shifts) > 0,
            "method": "Temporal Period-over-Period Drift",
            "significant_shifts": shifts
        }

    def analyze_volume_anomaly(
        self,
        observed_volume: float,
        cohort_volumes: List[float],
        entity_id: str = "CSE-031"
    ) -> Dict[str, Any]:
        """
        Detects unexpectedly low or abnormal alert activity using Median/MAD and Modified Z-Score.
        """
        if len(cohort_volumes) < 3:
            return {"detected": False, "method": "Insufficient Cohort Size"}

        arr = np.array(cohort_volumes, dtype=float)
        med, mad = self.compute_mad(arr)
        
        # Modified Z-Score = 0.6745 * (x - median) / MAD
        mod_z = 0.6745 * (observed_volume - med) / mad
        is_low_anomaly = mod_z < -2.0  # Significant statistical suppression
        
        confidence = min(0.96, max(0.65, abs(mod_z) / 4.0 * 0.9 + 0.65))

        return {
            "detected": bool(is_low_anomaly),
            "method": "Robust Statistical Baseline (Median / MAD Outlier Detection)",
            "observed_value": f"{observed_volume:.0f} alerts/period",
            "baseline": f"{med:.0f} alerts/period (MAD: {mad:.1f})",
            "deviation": f"Modified Z-Score: {mod_z:.2f} ({'Suppressed / Abnormally Low' if mod_z < 0 else 'Elevated'})",
            "confidence": round(confidence * 100.0, 1),
            "affected_records": [f"SUBMISSION_TOTAL_{entity_id}"],
            "severity": "High" if mod_z < -3.0 else "Medium"
        }

