"""
Graph Analytics Engine for SAT-SA
Constructs and explores relational topologies:
CSE -> Assets -> Alerts -> Cases -> Investigations -> Escalations
Computes graph centrality, identifies investigative bottlenecks, and outputs
structured graph data for interactive visual rendering.
"""

from typing import List, Dict, Any
from collections import defaultdict

class EntityGraphEngine:
    def __init__(self):
        pass

    def build_subgraph(
        self,
        cse_id: str,
        cse_name: str,
        flagged_case_ids: List[str],
        cases: List[Dict[str, Any]],
        alerts: List[Dict[str, Any]],
        assets: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        nodes = []
        links = []
        node_ids = set()

        def add_node(nid: str, label: str, ntype: str, details: Dict[str, Any]):
            if nid not in node_ids:
                node_ids.add(nid)
                nodes.append({
                    "id": nid,
                    "label": label,
                    "type": ntype,
                    "details": details
                })

        def add_link(source: str, target: str, rel: str):
            links.append({
                "source": source,
                "target": target,
                "relationship": rel
            })

        # 1. CSE Root Node
        add_node(cse_id, cse_name, "CSE", {"id": cse_id, "name": cse_name})

        # Filter cases to flagged subset or first 10 for clean visual clarity
        target_case_set = set(flagged_case_ids[:10])
        case_map = {c["case_id"]: c for c in cases if c.get("case_id") in target_case_set}
        alert_map = {a["alert_id"]: a for a in alerts if "alert_id" in a}
        asset_map = {ast["asset_id"]: ast for ast in assets if "asset_id" in ast}

        involved_assets = set()

        for cid, case in case_map.items():
            # Add Case Node
            add_node(cid, f"Case {cid}", "Case", {
                "priority": case.get("priority", "P2"),
                "investigator": case.get("investigator", "Unknown"),
                "status": case.get("status", "Closed")
            })

            # Connect Case to Alerts
            for aid in case.get("related_alerts", [])[:3]:
                alert = alert_map.get(aid)
                if alert:
                    add_node(aid, f"Alert {aid}", "Alert", {
                        "severity": alert.get("severity", "Medium"),
                        "category": alert.get("category", "General")
                    })
                    add_link(cid, aid, "AGGREGATES_ALERT")

                    # Connect Alert to Asset
                    ast_id = alert.get("asset_id")
                    if ast_id:
                        involved_assets.add(ast_id)
                        add_link(aid, ast_id, "TRIGGERS_ON_ASSET")

            # Connect Case to Investigations
            for inv in case.get("investigations", []):
                invid = inv.get("investigation_id")
                if invid:
                    add_node(invid, f"Inv {invid}", "Investigation", {
                        "investigator": inv.get("investigator", "Analyst"),
                        "duration_mins": inv.get("investigation_duration_minutes", 0),
                        "evidence_count": inv.get("evidence_count", 0)
                    })
                    add_link(cid, invid, "INVESTIGATED_BY")

            # Connect Case to Escalations
            for esc in case.get("escalations", []):
                escid = esc.get("escalation_id")
                if escid:
                    add_node(escid, f"Escalation {escid}", "Escalation", {
                        "type": esc.get("escalation_type", "Tier 3"),
                        "recipient": esc.get("recipient_role", "CISO")
                    })
                    add_link(cid, escid, "ESCALATES_TO")

        # Add Asset Nodes and connect to CSE
        for ast_id in involved_assets:
            ast = asset_map.get(ast_id, {"name": ast_id, "criticality": "Critical"})
            add_node(ast_id, ast.get("name", ast_id), "Asset", {
                "criticality": ast.get("criticality", "Critical"),
                "system_type": ast.get("system_type", "Server")
            })
            add_link(cse_id, ast_id, "OWNS_ASSET")

        return {
            "nodes": nodes,
            "links": links,
            "total_nodes": len(nodes),
            "total_links": len(links)
        }
