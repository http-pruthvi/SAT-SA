# Sentinel-X Security Architecture & Controls

**Authority**: National Critical Information Infrastructure Protection Centre (NCIIPC)  
**Classification**: STRICTLY CONFIDENTIAL / AIR-GAPPED SECURITY SPECIFICATION  

---

## 1. Threat Model & Air-Gapped Security Posture

Sentinel-X is designed to operate in high-assurance, air-gapped environments controlling evaluations of national critical sector entities. The threat model assumes:
- Total absence of Internet connectivity.
- Prevention of accidental telemetry egress.
- Defense against malicious / manipulated dataset imports.
- Protection against unauthorized alteration of supervisory findings.

---

## 2. Role-Based Access Control (RBAC)

Sentinel-X enforces role separation across four pre-configured tiers:

| Role | Permissions | Typical Assignment |
|---|---|---|
| **ADMIN** | System configuration, user account provisioning, backup/restore | Systems Security Officer |
| **LEAD_EXAMINER** | Full assessment access, record dispositions, override review priorities, sign reports | Senior NCIIPC Examiner |
| **ANALYST** | View findings, review queue inspection, local AI querying, graph exploration | Technical Assessment Analyst |
| **AUDITOR** | Read-only access to cryptographic audit logs and validation reports | Independent Oversight Officer |

### Authentication Mechanism
- Passwords hashed using cryptographic SHA-256 with unique 16-byte random salts.
- Session tokens generated using 32-byte URL-safe cryptographic entropy.
- Auto-expiring session windows (default: 12 hours) with in-memory validation.

---

## 3. Cryptographic Tamper-Evident Audit Ledger

Every sensitive operational action is immutably recorded into a chained SHA-256 audit ledger:

### 3.1 Hash Chaining Equation
For event $k$ at timestamp $T_k$:

$$H_k = \text{SHA-256}(H_{k-1} \,\|\, T_k \,\|\, U_k \,\|\, A_k \,\|\, E_k \,\|\, S_{\text{prev}} \,\|\, S_{\text{new}} \,\|\, R_{\text{override}})$$

Where:
- $H_{k-1}$: Checksum of previous log entry (Genesis entry uses verified initial seed).
- $T_k$: UTC ISO8601 timestamp.
- $U_k$: Examiner identity.
- $A_k$: Action descriptor.
- $E_k$: Target entity ID.
- $S_{\text{prev}}, S_{\text{new}}$: State transition payload.
- $R_{\text{override}}$: Mandatory human override justification.

### 3.2 Audit Ledger Verification
Any modification or deletion of a historical entry breaks the hash chain. The integrity status is continually verifiable via `/api/audit-logs` and displayed on the UI.

---

## 4. Input & File Validation Safeguards

1. **Ingestion Restrictions**:
   - Only `.json`, `.csv`, or approved local export structures permitted.
   - Rejects unparseable timestamps, duplicate IDs, or missing critical relational fields.
   - Max file upload size bounded to host system memory limits.
2. **SQL Injection Defense**:
   - All persistence queries utilize parameterized SQLAlchemy ORM models.
   - Zero raw dynamic string concatenation for SQL execution.
3. **Secrets Management**:
   - No hardcoded production passwords or signing keys.
   - Environment variables (`DATABASE_URL`, `SENTINEL_SECRET_KEY`) used for environment-specific parameters.
