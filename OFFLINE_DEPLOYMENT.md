# Sentinel-X Air-Gapped Offline Deployment Guide

**Target Environment**: NCIIPC Secure Offline Facility  
**Network State**: Completely Disconnected / Air-Gapped  

---

## 1. Prerequisites & Media Preparation

Before transferring software packages to the air-gapped facility via approved write-once media (optical disc / encrypted hardware token):

1. **Hardware Requirements**:
   - Host Machine: 8+ CPU cores, 16+ GB RAM, 100+ GB SSD storage.
   - Operating System: Ubuntu 22.04 LTS / RHEL 9 / Windows 11 Enterprise.
2. **Software Bundles (Pre-staged)**:
   - Docker & Docker Compose offline binary installer.
   - Python 3.11+ offline tarball / wheel dependencies (`requirements.txt`).
   - Node.js & built production bundle (`frontend/dist/`).
   - Pre-quantized local model weights (`bge-small-en-v1.5.gguf` or native vector weights).

---

## 2. Docker Offline Deployment

### 2.1 Loading Pre-Built Images
```bash
# Transfer container image tarballs into staging directory
docker load -i sentinel-x-backend.tar.gz
docker load -i sentinel-x-frontend.tar.gz
docker load -i postgres-16-alpine.tar.gz
docker load -i qdrant-offline.tar.gz
```

### 2.2 Environment Configuration
Create or verify `.env`:
```ini
# Zero external connectivity verified
AIRGAP_MODE=true
EXTERNAL_NETWORK_ENABLED=false
DATABASE_URL=postgresql://sentinel_user:SentinelPass2026!@postgres:5432/sentinel_x
# Automatic fallback to sqlite:///./sentinel_x.db supported for zero-config air-gap deployment
LOCAL_AI_ENGINE=llama_cpp_native
```

### 2.3 Starting Services
```bash
docker compose up -d
```

### 2.4 Service Verification
```bash
# Check service health
curl -s http://127.0.0.1:8000/api/health | jq .
```
Expected output:
```json
{
  "status": "OPERATIONAL",
  "system": "SAT-SA (Supervisory Analytics Tool for SOC Assessment)",
  "agency": "National Critical Information Infrastructure Protection Centre (NCIIPC)",
  "deployment_model": "Air-Gapped / Fully Offline / Local Processing",
  "internet_connectivity": "DISABLED (VERIFIED)",
  "cloud_services": "DISABLED (VERIFIED)",
  "local_ai_runtime": "llama.cpp / Native Local Engine Active",
  "entities_loaded": 4,
  "audit_chain_valid": true
}
```

---

## 3. Direct Native Deployment (Without Docker)

For secured bare-metal workstations:

### 3.1 Backend Service
```bash
# Launch FastAPI server
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

### 3.2 Frontend Service
```bash
# Serve static production build via Python native HTTP server
cd frontend/dist
python -m http.server 3000 --bind 127.0.0.1
# Or in development mode:
cd frontend && npm run dev -- --host 127.0.0.1 --port 3000
```

---

## 4. Backup & Restore Procedures

### 4.1 Database Backup
```bash
# SQLite Air-Gap Mode:
cp sentinel_x.db /media/secure_backup/sentinel_x_$(date +%Y%m%d).db

# PostgreSQL Mode:
docker compose exec postgres pg_dump -U sentinel_user sentinel_x > /media/secure_backup/sentinel_backup.sql
```

### 4.2 Restoring from Backup
```bash
# SQLite:
cp /media/secure_backup/sentinel_x_20260515.db sentinel_x.db

# PostgreSQL:
docker compose exec -T postgres psql -U sentinel_user sentinel_x < /media/secure_backup/sentinel_backup.sql
```

---

## 5. Graceful Shutdown
```bash
docker compose down
```
For bare-metal: Terminate the Python and Node processes via `SIGTERM` or `Ctrl+C`.
