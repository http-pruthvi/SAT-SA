"""
Execution Gap Module: Repetitive Investigation Detection
Identifies clusters of identical or near-identical investigation notes across unrelated cases.
Uses local text vectorization & cosine similarity matrices to cluster boilerplate narratives.
"""

from typing import List, Dict, Any, Tuple
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

class RepetitiveInvestigationDetector:
    def __init__(self, similarity_threshold: float = 0.85, min_cluster_size: int = 5):
        self.similarity_threshold = similarity_threshold
        self.min_cluster_size = min_cluster_size

    def analyze(self, cases: List[Dict[str, Any]]) -> Dict[str, Any]:
        case_records = []
        for c in cases:
            case_id = c.get("case_id")
            for inv in c.get("investigations", []):
                notes = inv.get("investigation_notes", "").strip()
                if len(notes) > 5:
                    case_records.append({
                        "case_id": case_id,
                        "investigator": inv.get("investigator", "Unknown"),
                        "notes": notes,
                        "actions": inv.get("actions_performed", [])
                    })

        if len(case_records) < 5:
            return {"detected": False, "signal_strength": 0.0}

        texts = [r["notes"] for r in case_records]

        # Use character and word n-grams for robust template detection
        vectorizer = TfidfVectorizer(ngram_range=(1, 3), max_features=1000, lowercase=True)
        try:
            tfidf_matrix = vectorizer.fit_transform(texts)
            sim_matrix = cosine_similarity(tfidf_matrix)
        except Exception:
            return {"detected": False, "signal_strength": 0.0}

        # Find clusters of high pairwise similarity
        n = len(case_records)
        visited = set()
        clusters = []

        for i in range(n):
            if i in visited:
                continue
            current_cluster = [i]
            for j in range(i + 1, n):
                if sim_matrix[i, j] >= self.similarity_threshold:
                    current_cluster.append(j)

            if len(current_cluster) >= self.min_cluster_size:
                for idx in current_cluster:
                    visited.add(idx)
                clusters.append(current_cluster)

        total_flagged_cases = set()
        cluster_details = []

        for c_idx_list in clusters:
            exemplar_idx = c_idx_list[0]
            cluster_cases = [case_records[idx]["case_id"] for idx in c_idx_list]
            cluster_investigators = list({case_records[idx]["investigator"] for idx in c_idx_list})
            total_flagged_cases.update(cluster_cases)

            cluster_details.append({
                "template_sample": case_records[exemplar_idx]["notes"],
                "case_count": len(cluster_cases),
                "case_ids": cluster_cases[:10],
                "investigators": cluster_investigators,
                "avg_internal_similarity": float(np.mean([sim_matrix[exemplar_idx, j] for j in c_idx_list]))
            })

        detected = len(total_flagged_cases) >= self.min_cluster_size
        repetitive_ratio = len(total_flagged_cases) / max(1, len(case_records))
        signal_strength = min(1.0, repetitive_ratio * 1.5)

        return {
            "detected": detected,
            "signal_title": "Potential Repetitive Investigation Pattern",
            "total_analyzed_cases": len(case_records),
            "repetitive_case_count": len(total_flagged_cases),
            "repetitive_ratio_percent": round(repetitive_ratio * 100.0, 1),
            "flagged_case_ids": list(total_flagged_cases),
            "clusters": cluster_details,
            "signal_strength": round(signal_strength, 2),
            "summary": (
                f"{len(total_flagged_cases)} of {len(case_records)} cases contain boilerplate/repetitive "
                f"investigation narratives. Manual supervisory review recommended to assess investigative depth."
            )
        }
