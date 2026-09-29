"""
Local Vector Search & Narrative Similarity Engine for Sentinel-X
Integrates Local Qdrant (:memory: air-gapped deployment) and Dense Text Similarity
to cluster repetitive investigation narratives.
Enforces non-negotiable supervisory wording:
'Potential repetitive investigation pattern detected — manual review recommended.'
"""

from typing import List, Dict, Any, Tuple
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import qdrant_client
from qdrant_client.models import Distance, VectorParams, PointStruct

class LocalVectorSearchEngine:
    def __init__(self, collection_name: str = "investigation_narratives", vector_dim: int = 128):
        self.collection_name = collection_name
        self.vector_dim = vector_dim
        # 100% offline in-memory Qdrant client
        self.client = qdrant_client.QdrantClient(":memory:")
        self._init_collection()

    def _init_collection(self):
        try:
            self.client.recreate_collection(
                collection_name=self.collection_name,
                vectors_config=VectorParams(size=self.vector_dim, distance=Distance.COSINE)
            )
        except Exception:
            pass

    def compute_local_embedding(self, text: str, vectorizer: TfidfVectorizer) -> np.ndarray:
        """Projects text into local dense vector representation."""
        sparse_vec = vectorizer.transform([text]).toarray()[0]
        # Pad or project to vector_dim
        if len(sparse_vec) >= self.vector_dim:
            dense_vec = sparse_vec[:self.vector_dim]
        else:
            dense_vec = np.pad(sparse_vec, (0, self.vector_dim - len(sparse_vec)))
        # Normalize
        norm = np.linalg.norm(dense_vec)
        if norm > 0:
            dense_vec = dense_vec / norm
        return dense_vec

    def index_and_cluster_investigations(
        self,
        investigations: List[Dict[str, Any]],
        similarity_threshold: float = 0.85,
        min_cluster_size: int = 5
    ) -> Dict[str, Any]:
        """
        Indexes investigation records in local Qdrant, identifies repetitive clusters,
        and constructs supervisory signals.
        """
        if len(investigations) < 5:
            return {"detected": False, "signal_strength": 0.0, "clusters": []}

        texts = [inv.get("notes", "") for inv in investigations]
        vectorizer = TfidfVectorizer(max_features=self.vector_dim, ngram_range=(1, 3), lowercase=True)
        try:
            vectorizer.fit(texts)
        except Exception:
            return {"detected": False, "signal_strength": 0.0, "clusters": []}

        # Index points into Qdrant
        points = []
        for idx, inv in enumerate(investigations):
            vec = self.compute_local_embedding(inv.get("notes", ""), vectorizer)
            points.append(PointStruct(
                id=idx + 1,
                vector=vec.tolist(),
                payload={
                    "case_id": inv.get("case_id"),
                    "investigator": inv.get("investigator"),
                    "notes": inv.get("notes")
                }
            ))

        self.client.upsert(collection_name=self.collection_name, points=points)

        # Pairwise search for dense similarity clusters
        n = len(investigations)
        sim_matrix = cosine_similarity(vectorizer.transform(texts))

        visited = set()
        clusters = []

        for i in range(n):
            if i in visited:
                continue
            group = [i]
            for j in range(i + 1, n):
                if sim_matrix[i, j] >= similarity_threshold:
                    group.append(j)

            if len(group) >= min_cluster_size:
                for idx in group:
                    visited.add(idx)
                clusters.append(group)

        flagged_cases = set()
        cluster_summaries = []

        for grp in clusters:
            exemplar_idx = grp[0]
            cluster_cids = [investigations[i]["case_id"] for i in grp]
            investigators = list({investigations[i]["investigator"] for i in grp})
            flagged_cases.update(cluster_cids)

            cluster_summaries.append({
                "cluster_exemplar": investigations[exemplar_idx]["notes"],
                "case_count": len(cluster_cids),
                "case_ids": cluster_cids,
                "investigators": investigators,
                "average_similarity": float(np.mean([sim_matrix[exemplar_idx, j] for j in grp]))
            })

        detected = len(flagged_cases) >= min_cluster_size
        rep_ratio = len(flagged_cases) / max(1, len(investigations))

        return {
            "detected": detected,
            "signal_title": "Potential Repetitive Investigation Pattern",
            "total_investigations_analyzed": len(investigations),
            "repetitive_case_count": len(flagged_cases),
            "repetitive_ratio_percent": round(rep_ratio * 100.0, 1),
            "clusters": cluster_summaries,
            "qdrant_vectors_indexed": len(points),
            "signal_strength": round(min(1.0, rep_ratio * 1.5), 2),
            "supervisory_advisory": (
                f"Potential repetitive investigation pattern detected across {len(flagged_cases)} cases. "
                f"Manual supervisory review recommended to determine if substantive forensic triage was performed."
            )
        }
