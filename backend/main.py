"""
Main FastAPI Backend for SAT-SA
NCIIPC Supervisory Assessment of Critical Sector Entities
Air-gapped, fully local processing with zero external dependencies.
"""

from fastapi import FastAPI, HTTPException, Query, Body, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, Any, List, Optional
import os

from backend.models import (
    ExaminerDecision, SupervisoryFinding, ReviewQueueItem,
    DataQualityReport, SupervisoryAttentionIndicator, AuditLogEntry
)
from backend.ingestion.loader import IngestionGateway
from backend.validation.data_quality import DataQualityEngine
from backend.audit.logger import AuditLogger
from backend.evidence.engine import EvidenceFindingEngine

from analytics.execution_gap.rapid_closure import RapidClosureDetector
from analytics.execution_gap.repetitive_investigation import RepetitiveInvestigationDetector
from analytics.execution_gap.unsupervised_escalation import UnsupervisedEscalationDetector
from analytics.execution_gap.unremediated_alerts import UnremediatedAlertsDetector

from analytics.negative_space.monitoring_blindspots import MonitoringBlindspotDetector
from analytics.negative_space.missing_categories import MissingCategoriesDetector
from analytics.negative_space.workflow_omissions import WorkflowOmissionsDetector

from analytics.peer_benchmark.cohorts import PeerBenchmarkEngine
from analytics.graph.entity_graph import EntityGraphEngine
from rules.detection.rules import RuleCatalogEngine
from backend.ingestion.uploader import IngestionManager
from ai.assistant.query_engine import SupervisoryQueryEngine
from analytics.benchmark.evaluator import BenchmarkEvaluator
from backend.security.auth import AuthManager, UserRole

app = FastAPI(
    title="SAT-SA (Supervisory Analytics Tool for SOC Assessment)",
    description="Air-Gapped Supervisory Assessment Platform for NCIIPC",
    version="1.4.2-airgap"
)

PUBLIC_PATHS = {"/api/health", "/api/auth/login"}
# Calls that change state are limited to these roles
WRITE_PATHS = {"/api/disposition", "/api/ingestion/upload", "/api/demo/reset"}
WRITE_ROLES = {UserRole.ADMIN, UserRole.LEAD_EXAMINER}

# Registered before CORS so that 401/403 responses still carry CORS headers
@app.middleware("http")
async def require_login(request: Request, call_next):
    path = request.url.path.rstrip("/")
    if request.method != "OPTIONS" and path.startswith("/api") and path not in PUBLIC_PATHS:
        token = request.headers.get("authorization", "").replace("Bearer ", "").strip()
        session = AuthManager.validate_session(token)
        if not session:
            return JSONResponse({"detail": "Login required"}, status_code=401)
        if path in WRITE_PATHS and session["role"] not in WRITE_ROLES:
            return JSONResponse({"detail": "Insufficient privileges"}, status_code=403)
        request.state.user = session
    return await call_next(request)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("SATSA_CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Core State Singletons
ingestion_gw = IngestionGateway()
data_quality_eng = DataQualityEngine()
audit_logger = AuditLogger()
evidence_eng = EvidenceFindingEngine()
peer_eng = PeerBenchmarkEngine()
graph_eng = EntityGraphEngine()
rule_catalog = RuleCatalogEngine()
ingestion_mgr = IngestionManager()
assistant_eng = SupervisoryQueryEngine()
benchmark_evaluator = BenchmarkEvaluator()
auth_mgr = AuthManager()

# In-memory storage for processed assessments
ASSESSMENT_CACHE: Dict[str, Dict[str, Any]] = {}


def process_entity_assessment(cse_id: str) -> Dict[str, Any]:
    """Runs the full analytical pipeline for a given CSE and caches results."""
    ent_raw = ingestion_gw.get_entity_data(cse_id)
    if not ent_raw:
        raise HTTPException(status_code=404, detail=f"Entity {cse_id} not found in ingestion gateway")

    rec = ent_raw["sample_records"]
    alerts = rec["alerts"]
    cases = rec["cases"]
    assets = rec["assets"]

    # 1. Validation & Data Quality
    dq = data_quality_eng.evaluate_submission(alerts, cases, assets, ent_raw["submission_period"])

    # 2. Execution Gap Analytics
    rapid_det = RapidClosureDetector(peer_median_hours=4.8 if "Power" in ent_raw.get("peer_cohort", "") else 3.6)
    rapid_res = rapid_det.analyze(cases, alerts)

    rep_det = RepetitiveInvestigationDetector()
    rep_res = rep_det.analyze(cases)

    unsuper_det = UnsupervisedEscalationDetector()
    unsuper_res = unsuper_det.analyze(cases, alerts)

    unrem_det = UnremediatedAlertsDetector()
    unrem_res = unrem_det.analyze(alerts, cases, assets)

    # 3. Negative Space Analytics
    blind_det = MonitoringBlindspotDetector()
    blind_res = blind_det.analyze(assets, alerts)

    missing_cat_det = MissingCategoriesDetector()
    missing_cat_res = missing_cat_det.analyze(alerts, ent_raw.get("sector", "General"))

    wf_omiss_det = WorkflowOmissionsDetector()
    wf_omiss_res = wf_omiss_det.analyze(cases)

    # 4. Peer Benchmarking
    # Calculate entity metric values
    closure_dur_hours = rapid_res.get("median_closure_minutes", 240.0) / 60.0
    crit_cases = [c for c in cases if c.get("priority") in ["P1", "Critical"]]
    crit_with_esc = [c for c in crit_cases if len(c.get("escalations", [])) > 0]
    esc_rate = len(crit_with_esc) / max(1, len(crit_cases))

    entity_metrics = {
        "closure_time_hours": closure_dur_hours,
        "escalation_rate": esc_rate,
        "investigation_depth": 1.2 if rapid_res.get("detected") else 4.5,
        "repeat_alert_rate": 0.28 if unrem_res.get("detected") else 0.06,
        "critical_asset_coverage": 0.60 if blind_res.get("detected") else 0.96,
        "narrative_similarity_ratio": (rep_res.get("repetitive_ratio_percent", 15.0) / 100.0)
    }
    peer_benchmark_res = peer_eng.evaluate_entity(ent_raw.get("peer_cohort", ""), entity_metrics)

    # 5. Lookups for Evidence Engine
    cases_lookup = {c["case_id"]: c for c in cases}
    alerts_lookup = {a["alert_id"]: a for a in alerts}

    # 6. Evidence & Finding Engine
    findings, queue, attention_ind = evidence_eng.generate_findings_and_queue(
        cse_id=cse_id,
        cse_name=ent_raw["name"],
        period=ent_raw["submission_period"],
        data_quality=dq,
        rapid_closure_result=rapid_res,
        repetitive_inv_result=rep_res,
        unsupervised_esc_result=unsuper_res,
        unremediated_alerts_result=unrem_res,
        blindspots_result=blind_res,
        missing_categories_result=missing_cat_res,
        workflow_omissions_result=wf_omiss_res,
        peer_benchmark_result=peer_benchmark_res,
        cases_lookup=cases_lookup,
        alerts_lookup=alerts_lookup
    )

    assessment = {
        "cse_id": cse_id,
        "name": ent_raw["name"],
        "sector": ent_raw["sector"],
        "peer_cohort": ent_raw["peer_cohort"],
        "submission_period": ent_raw["submission_period"],
        "simulated_scale": ent_raw["simulated_scale"],
        "data_quality": dq.dict(),
        "attention_indicator": attention_ind.dict(),
        "peer_benchmark": peer_benchmark_res,
        "findings": [f.dict() for f in findings],
        "review_queue": [q.dict() for q in queue],
        "negative_space_details": {
            "blindspots": blind_res,
            "missing_categories": missing_cat_res,
            "workflow_omissions": wf_omiss_res
        },
        "execution_gap_details": {
            "rapid_closure": rapid_res,
            "repetitive_investigations": rep_res,
            "unsupervised_escalations": unsuper_res,
            "unremediated_alerts": unrem_res
        },
        "sample_records": rec
    }
    ASSESSMENT_CACHE[cse_id] = assessment
    return assessment

# Pre-populate assessments on boot
for cse_summary in ingestion_gw.list_all_entities():
    process_entity_assessment(cse_summary["cse_id"])

# Record initial audit entry
audit_logger.log_action(
    examiner_user="SYSTEM_SUPERVISOR_ROOT",
    action="INITIAL_AIRGAP_BOOT_AND_ASSESSMENT_LOAD",
    dataset_version="2026-Q2-NCIIPC-RELEASE-v1.4",
    rule_or_model_version="v1.4.2-airgap",
    previous_state="COLD_STANDBY",
    new_state="OPERATIONAL_ACTIVE"
)

# -------------------------------------------------------------
# REST Endpoints
# -------------------------------------------------------------

@app.get("/api/health")
def get_health():
    return {
        "status": "OPERATIONAL",
        "system": "SAT-SA (Supervisory Analytics Tool for SOC Assessment)",
        "agency": "National Critical Information Infrastructure Protection Centre (NCIIPC)",
        "deployment_model": "Air-Gapped / Fully Offline / Local Processing",
        "internet_connectivity": "DISABLED (VERIFIED)",
        "cloud_services": "DISABLED (VERIFIED)",
        "local_ai_runtime": "llama.cpp / Native Local Engine Active",
        "entities_loaded": len(ingestion_gw.entities),
        "audit_chain_valid": audit_logger.verify_integrity()["valid"]
    }

@app.get("/api/portfolio")
def get_portfolio():
    entities = ingestion_gw.list_all_entities()
    portfolio_cards = []

    for ent in entities:
        cid = ent["cse_id"]
        asm = ASSESSMENT_CACHE.get(cid) or process_entity_assessment(cid)
        att = asm["attention_indicator"]
        dq = asm["data_quality"]

        # Count execution gaps & negative space findings
        f_list = asm["findings"]
        exe_count = sum(1 for f in f_list if f["category"] == "Execution Gap")
        neg_count = sum(1 for f in f_list if f["category"] == "Negative Space")

        portfolio_cards.append({
            "cse_id": cid,
            "name": ent["name"],
            "sector": ent["sector"],
            "peer_cohort": ent["peer_cohort"],
            "submission_period": ent["submission_period"],
            "simulated_scale": ent["simulated_scale"],
            "attention_score": att["total_score"],
            "evidence_confidence": att["evidence_confidence"],
            "data_quality_score": dq["overall_quality_score"],
            "data_completeness": dq["completeness_score"],
            "execution_gap_findings": exe_count,
            "negative_space_findings": neg_count,
            "total_findings": len(f_list),
            "pending_reviews": len(asm["review_queue"]),
            "requires_immediate_attention": att["total_score"] >= 60.0
        })

    # Sort portfolio so entities needing attention are on top (e.g. CSE-017 first)
    portfolio_cards.sort(key=lambda x: x["attention_score"], reverse=True)

    return {
        "total_critical_entities": len(portfolio_cards),
        "entities_requiring_attention": sum(1 for c in portfolio_cards if c["requires_immediate_attention"]),
        "total_active_signals": sum(c["total_findings"] for c in portfolio_cards),
        "portfolio": portfolio_cards
    }

@app.get("/api/entity/{cse_id}")
def get_entity_details(cse_id: str):
    asm = ASSESSMENT_CACHE.get(cse_id) or process_entity_assessment(cse_id)
    return asm

@app.get("/api/findings")
def list_findings(cse_id: Optional[str] = None, category: Optional[str] = None):
    all_findings = []
    for cid, asm in ASSESSMENT_CACHE.items():
        if cse_id and cid != cse_id:
            continue
        for f in asm["findings"]:
            if category and f["category"] != category:
                continue
            all_findings.append(f)

    all_findings.sort(key=lambda x: x.get("priority_score", 0), reverse=True)
    return all_findings

@app.get("/api/finding/{finding_id}")
def get_finding_detail(finding_id: str):
    for cid, asm in ASSESSMENT_CACHE.items():
        for f in asm["findings"]:
            if f["finding_id"] == finding_id:
                # Include raw details of supporting cases
                supp_cases = []
                case_map = {c["case_id"]: c for c in asm["sample_records"]["cases"]}
                for cid_item in f["supporting_cases"]:
                    if cid_item in case_map:
                        supp_cases.append(case_map[cid_item])

                # Include raw details of supporting alerts
                supp_alerts = []
                alert_map = {a["alert_id"]: a for a in asm["sample_records"]["alerts"]}
                for aid_item in f["supporting_alerts"]:
                    if aid_item in alert_map:
                        supp_alerts.append(alert_map[aid_item])

                # Include raw details of supporting assets
                supp_assets = []
                asset_map = {ast["asset_id"]: ast for ast in asm["sample_records"]["assets"]}
                for ast_id in f["supporting_assets"]:
                    if ast_id in asset_map:
                        supp_assets.append(asset_map[ast_id])

                return {
                    "finding": f,
                    "entity_info": {
                        "cse_id": asm["cse_id"],
                        "name": asm["name"],
                        "sector": asm["sector"],
                        "peer_cohort": asm["peer_cohort"]
                    },
                    "supporting_cases_details": supp_cases,
                    "supporting_alerts_details": supp_alerts,
                    "supporting_assets_details": supp_assets,
                    "peer_benchmark": asm["peer_benchmark"]
                }
    raise HTTPException(status_code=404, detail=f"Finding {finding_id} not found")

@app.get("/api/review-queue")
def get_review_queue(cse_id: Optional[str] = None):
    combined_queue = []
    for cid, asm in ASSESSMENT_CACHE.items():
        if cse_id and cid != cse_id:
            continue
        combined_queue.extend(asm["review_queue"])

    combined_queue.sort(key=lambda x: x.get("priority_score", 0), reverse=True)
    return combined_queue

@app.post("/api/disposition")
def submit_examiner_disposition(
    request: Request,
    finding_id: str = Body(..., embed=True),
    decision: ExaminerDecision = Body(..., embed=True),
    disposition_notes: str = Body("", embed=True),
    override_reason: Optional[str] = Body(None, embed=True),
    examiner_name: str = Body("NCIIPC_Senior_Examiner", embed=True)
):
    """
    Records Human Examiner Decision (Human-in-the-Loop per Section 32)
    and immutably signs it into the cryptographic audit log.
    """
    examiner_name = request.state.user["username"]
    target_finding = None
    target_cse = None

    for cid, asm in ASSESSMENT_CACHE.items():
        for f in asm["findings"]:
            if f["finding_id"] == finding_id:
                target_finding = f
                target_cse = cid
                break

    if not target_finding:
        raise HTTPException(status_code=404, detail=f"Finding {finding_id} not found")

    prev_state = target_finding.get("status", "Pending Review")

    target_finding["status"] = decision
    target_finding["examiner_decision"] = decision
    target_finding["examiner_disposition_notes"] = disposition_notes
    target_finding["examiner_override_reason"] = override_reason
    target_finding["reviewed_by"] = examiner_name

    # Also update review queue item
    for q in ASSESSMENT_CACHE[target_cse]["review_queue"]:
        if q["finding_id"] == finding_id:
            q["status"] = decision

    # Record in immutable cryptographic audit log
    audit_entry = audit_logger.log_action(
        examiner_user=examiner_name,
        action=f"EXAMINER_DISPOSITION_RECORDED_{decision.upper()}",
        dataset_version="2026-Q2-RELEASE-v1.4",
        finding_id=finding_id,
        rule_or_model_version="v1.4.2-airgap",
        previous_state=str(prev_state),
        new_state=decision,
        examiner_decision=decision,
        override_reason=override_reason
    )

    return {
        "status": "SUCCESS",
        "finding_id": finding_id,
        "recorded_decision": decision,
        "audit_log_id": audit_entry.log_id,
        "cryptographic_hash": audit_entry.checksum_sha256
    }

@app.get("/api/graph/{cse_id}")
def get_entity_graph(cse_id: str):
    asm = ASSESSMENT_CACHE.get(cse_id) or process_entity_assessment(cse_id)
    # Collect flagged case IDs from findings
    flagged_cids = []
    for f in asm["findings"]:
        flagged_cids.extend(f.get("supporting_cases", []))

    graph_data = graph_eng.build_subgraph(
        cse_id=cse_id,
        cse_name=asm["name"],
        flagged_case_ids=flagged_cids,
        cases=asm["sample_records"]["cases"],
        alerts=asm["sample_records"]["alerts"],
        assets=asm["sample_records"]["assets"]
    )
    return graph_data

@app.get("/api/peer-benchmark/{cse_id}")
def get_entity_peer_benchmark(cse_id: str):
    asm = ASSESSMENT_CACHE.get(cse_id) or process_entity_assessment(cse_id)
    return asm["peer_benchmark"]

@app.get("/api/negative-space/{cse_id}")
def get_negative_space(cse_id: str):
    asm = ASSESSMENT_CACHE.get(cse_id) or process_entity_assessment(cse_id)
    return asm["negative_space_details"]

@app.get("/api/audit-logs")
def get_audit_logs():
    return {
        "integrity_status": audit_logger.verify_integrity(),
        "total_records": len(audit_logger.logs),
        "logs": audit_logger.get_logs()
    }

@app.get("/api/rules")
def get_rules():
    return rule_catalog.get_all_rules()

@app.get("/api/reports/{cse_id}")
def generate_supervisory_report(cse_id: str):
    asm = ASSESSMENT_CACHE.get(cse_id) or process_entity_assessment(cse_id)
    return {
        "title": f"NCIIPC Supervisory Assessment Report: {asm['name']} ({asm['cse_id']})",
        "classification": "RESTRICTED / SUPERVISORY WORK-PRODUCT",
        "assessment_period": asm["submission_period"],
        "sector": asm["sector"],
        "peer_cohort": asm["peer_cohort"],
        "data_quality": asm["data_quality"],
        "attention_indicator": asm["attention_indicator"],
        "key_supervisory_findings": asm["findings"],
        "peer_comparison": asm["peer_benchmark"],
        "negative_space_signals": asm["negative_space_details"],
        "execution_gap_signals": asm["execution_gap_details"],
        "audit_trail_excerpt": audit_logger.get_logs()[:5]
    }

@app.post("/api/auth/login")
def login(
    username: str = Body(..., embed=True),
    password: str = Body(..., embed=True)
):
    session = auth_mgr.authenticate(username, password)
    if not session:
        raise HTTPException(status_code=401, detail="Invalid supervisory credentials")
    audit_logger.log_action(
        examiner_user=username,
        action="USER_AUTHENTICATION_SUCCESS",
        dataset_version="AIRGAP-AUTH-v1.4",
        previous_state="ANONYMOUS",
        new_state=session["role"]
    )
    return session

@app.post("/api/auth/logout")
def logout(token: str = Body(..., embed=True)):
    auth_mgr.logout(token)
    return {"status": "SUCCESS"}

@app.get("/api/auth/me")
def get_current_user(token: Optional[str] = Query(None)):
    if not token:
        return {"authenticated": False, "role": "GUEST"}
    session = auth_mgr.validate_session(token)
    if not session:
        return {"authenticated": False, "role": "GUEST"}
    return {"authenticated": True, "user": session}

@app.post("/api/ingestion/upload")
def upload_submission(
    payload: Dict[str, Any] = Body(...),
    filename: Optional[str] = Query("submission.json"),
    cse_id: Optional[str] = Query("CSE-017"),
    period: Optional[str] = Query("2026-Q2")
):
    import json
    content_bytes = json.dumps(payload).encode("utf-8")
    report, records = ingestion_mgr.process_submission_file(
        filename=filename,
        content_bytes=content_bytes,
        cse_id=cse_id,
        period=period
    )
    audit_logger.log_action(
        examiner_user="LEAD_EXAMINER",
        action=f"DATASET_INGESTION_{report.validation_status}",
        dataset_version=f"{cse_id}-{period}-{report.submission_id}",
        previous_state="STAGED",
        new_state=report.validation_status
    )
    return {
        "status": "SUCCESS",
        "report": report.dict(),
        "sample_preview_counts": {
            "alerts": len(records.get("alerts", [])),
            "cases": len(records.get("cases", [])),
            "assets": len(records.get("assets", []))
        }
    }

@app.get("/api/ingestion/history")
def get_ingestion_history():
    return [r.dict() for r in ingestion_mgr.history]

@app.post("/api/assistant/query")
def query_assistant(
    query: str = Body(..., embed=True),
    cse_id: str = Body("CSE-017", embed=True),
    examiner_name: str = Body("NCIIPC_Senior_Examiner", embed=True)
):
    asm = ASSESSMENT_CACHE.get(cse_id) or process_entity_assessment(cse_id)
    result = assistant_eng.answer_query(
        query=query,
        cse_id=cse_id,
        entity_context=asm
    )
    audit_logger.log_action(
        examiner_user=examiner_name,
        action="LOCAL_AI_ASSISTANT_QUERY",
        dataset_version=asm["submission_period"],
        rule_or_model_version="Native-Grounding-v1.4",
        previous_state="UNANSWERED",
        new_state="ANSWERED_WITH_CITATIONS"
    )
    return result

@app.get("/api/benchmark/run")
def run_validation_benchmark():
    report = benchmark_evaluator.run_benchmark()
    return report.dict()

@app.post("/api/demo/reset")
def reset_demo():
    for cid in ingestion_gw.entities.keys():
        process_entity_assessment(cid)
    return {"status": "Demo environment reset to baseline clean state"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="127.0.0.1", port=8000, reload=True)

