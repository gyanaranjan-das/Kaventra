# Security Policy - KAVENTRA

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Security Architecture Principles (TVQ-TLD-001)

1. **PostgreSQL Row-Level Security (RLS):**
   - Multi-tenant boundary isolation enforced at the PostgreSQL database engine level using transaction-local context (`app.workspace_id`).
   - Ordinary API and worker database connections do not bypass RLS.
2. **Hardware-Grade Authentication:**
   - WebAuthn FIDO2 biometric and hardware passkeys (`identity.passkeys`).
   - Argon2id memory-hard password hashing.
   - Opaque session verifier hashes (SHA-256) with HttpOnly, Secure, SameSite=Lax cookies.
3. **Dual-Custody Support Access:**
   - Platform operator access to customer tenant environments is capped at a strict maximum duration of 120 minutes.
   - All support grants are permanently audited into `audit.audit_records`.
4. **Private Storage & Quarantine:**
   - Files are stored in private S3/R2 object storage.
   - Direct multipart uploads land in `quarantine/` and are promoted only after checksum and virus scanning.

## Reporting a Vulnerability

If you discover a security vulnerability within KAVENTRA, please do not disclose it publicly in an open GitHub issue. Instead, report it privately to:
`security@ediyrex.com`

Please include:
- Description of the vulnerability and attack vector.
- Steps to reproduce or proof-of-concept payload.
- Affected components or API endpoints.

We will acknowledge receipt within 48 hours and provide a coordinated remediation timeline.
