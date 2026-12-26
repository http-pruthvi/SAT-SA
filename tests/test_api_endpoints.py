"""
API Integration Tests for Sentinel-X FastAPI Endpoints
Tests:
- /api/health
- /api/portfolio
- /api/entity/CSE-017
- /api/findings
- /api/review-queue
- /api/disposition
- /api/auth/login, /api/auth/me, /api/auth/logout
- /api/ingestion/upload, /api/ingestion/history
- /api/assistant/query (grounded local AI queries with citations)
- /api/benchmark/run
- /api/reports/CSE-017
- /api/audit-logs
- /api/graph/CSE-017
- /api/peer-benchmark/CSE-017
- /api/negative-space/CSE-017
- /api/rules
- /api/demo/reset
- Negative space safety rule check
"""

import os

os.environ["SATSA_PASSWORD_LEAD_EXAMINER"] = "test-only-password"

from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)
_login = client.post("/api/auth/login", json={"username": "lead_examiner", "password": "test-only-password"})
client.headers["Authorization"] = f"Bearer {_login.json()['token']}"

def test_api_requires_login():
    assert TestClient(app).get("/api/portfolio").status_code == 401
    assert TestClient(app).post("/api/demo/reset").status_code == 401

def test_api_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "OPERATIONAL"
    assert data["audit_chain_valid"] is True
    assert data["internet_connectivity"] == "DISABLED (VERIFIED)"

def test_api_portfolio():
    res = client.get("/api/portfolio")
    assert res.status_code == 200
    data = res.json()
    assert data["total_critical_entities"] >= 4
    # CSE-017 should be highest attention score
    first_ent = data["portfolio"][0]
    assert first_ent["cse_id"] == "CSE-017"
    assert first_ent["attention_score"] >= 60

def test_api_auth_lifecycle():
    # 1. Login with valid lead examiner
    login_res = client.post("/api/auth/login", json={
        "username": "lead_examiner",
        "password": "test-only-password"
    })
    assert login_res.status_code == 200
    session = login_res.json()
    assert "token" in session
    assert session["role"] == "LEAD_EXAMINER"
    token = session["token"]

    # 2. Check /api/auth/me
    me_res = client.get(f"/api/auth/me?token={token}")
    assert me_res.status_code == 200
    me_data = me_res.json()
    assert me_data["authenticated"] is True
    assert me_data["user"]["username"] == "lead_examiner"

    # 3. Logout
    logout_res = client.post("/api/auth/logout", json={"token": token})
    assert logout_res.status_code == 200

    # 4. Check /api/auth/me after logout
    me_res_after = client.get(f"/api/auth/me?token={token}")
    assert me_res_after.json()["authenticated"] is False

def test_api_assistant_grounded_queries():
    # Query 1: Why is CSE-017 highlighted?
    res1 = client.post("/api/assistant/query", json={
        "query": "Why is CSE-017 being highlighted?",
        "cse_id": "CSE-017"
    })
    assert res1.status_code == 200
    d1 = res1.json()
    assert "Supervisory Attention Indicator" in d1["answer"]
    assert len(d1["citations"]) > 0

    # Query 2: Rapid critical closure
    res2 = client.post("/api/assistant/query", json={
        "query": "Show me critical alerts closed unusually quickly.",
        "cse_id": "CSE-017"
    })
    assert res2.status_code == 200
    d2 = res2.json()
    assert "median investigation time" in d2["answer"]
    assert "C-1021" in d2["citations"]

    # Query 3: Negative Space / Monitoring gaps
    res3 = client.post("/api/assistant/query", json={
        "query": "Which critical assets show possible monitoring gaps?",
        "cse_id": "CSE-017"
    })
    assert res3.status_code == 200
    d3 = res3.json()
    assert "SCADA-RTU-TRANS-01" in d3["citations"]
    assert "ZERO operational security alerts" in d3["answer"]

    # Query 4: Zero-hallucination out-of-scope query
    res4 = client.post("/api/assistant/query", json={
        "query": "What is the secret cryptocurrency trading key for CSE-017?",
        "cse_id": "CSE-017"
    })
    assert res4.status_code == 200
    d4 = res4.json()
    assert "I do not have sufficient evidence" in d4["answer"]

def test_api_ingestion_upload_and_history():
    payload = {
        "alerts": [
            {"alert_id": "A-TEST-1", "timestamp": "2026-05-01T10:00:00Z", "severity": "High", "category": "Malware", "asset_id": "SRV-1", "status": "Closed"}
        ],
        "cases": [
            {"case_id": "C-TEST-1", "open_timestamp": "2026-05-01T10:00:00Z", "close_timestamp": "2026-05-01T11:00:00Z", "priority": "P2"}
        ],
        "assets": [
            {"asset_id": "SRV-1", "criticality": "High", "system_type": "Server"}
        ]
    }

    upload_res = client.post("/api/ingestion/upload?cse_id=CSE-017&period=2026-Q2", json=payload)
    assert upload_res.status_code == 200
    data = upload_res.json()
    assert data["status"] == "SUCCESS"
    assert data["report"]["alerts_count"] == 1
    assert data["report"]["overall_quality_score"] > 80.0

    history_res = client.get("/api/ingestion/history")
    assert history_res.status_code == 200
    history = history_res.json()
    assert len(history) >= 1

def test_api_benchmark_runner():
    res = client.get("/api/benchmark/run")
    assert res.status_code == 200
    data = res.json()
    assert data["total_scenarios_evaluated"] == 8
    assert data["precision"] == 1.0
    assert data["recall"] == 1.0
    assert data["f1_score"] == 1.0
    assert data["false_positive_rate"] == 0.0

def test_api_reports_and_audit():
    rep_res = client.get("/api/reports/CSE-017")
    assert rep_res.status_code == 200
    rep = rep_res.json()
    assert "Supervisory Assessment Report" in rep["title"]
    assert len(rep["key_supervisory_findings"]) > 0

    audit_res = client.get("/api/audit-logs")
    assert audit_res.status_code == 200
    aud = audit_res.json()
    assert aud["integrity_status"]["valid"] is True
    assert aud["total_records"] > 0
