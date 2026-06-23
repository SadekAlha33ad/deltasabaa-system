# Delta Sabaa Tactical Platform

Zero-trust, dynamically configurable security and operations platform built on .NET 8, React 19, and PostgreSQL JSONB.

## Architecture

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Backend | .NET 8 | Dynamic permission engine, form builder API |
| Frontend | React 19 + TypeScript | Permission-guarded UI, dynamic form renderer |
| Database | PostgreSQL 16 | Zero-trust permission matrix, JSONB form schemas |
| Orchestration | Docker Compose | Multi-container deployment with health checks |

## Quick Start

```bash
# 1. Configure
cp .env.example .env
# Edit .env with your secrets

# 2. Deploy
docker-compose up --build -d

# 3. Verify
curl http://localhost:8080/health
curl http://localhost:3000
```

## Endpoints

| Service | URL |
|---------|-----|
| Dashboard UI | http://localhost:3000 |
| API | http://localhost:8080 |
| Health | http://localhost:8080/health |
| Swagger | http://localhost:8080/swagger (dev) |

## Security

- Zero-Trust Authorization: Every request verified against live database
- Permission Caching: 30-second TTL for performance
- Audit Logging: All access attempts logged
- Resource Scoping: Hub-level permissions
- Non-Root Containers: All services run unprivileged
- Network Isolation: Internal Docker bridge

## Dynamic Form Builder

1. Navigate to **Forms > Form Builder** (requires `forms:admin`)
2. Define fields: text, number, date, select, multiselect, textarea
3. Set validation rules, conditional visibility, section grouping
4. Forms render dynamically without code changes
5. Submissions stored in PostgreSQL JSONB with audit trail

## Permission Matrix

| Role | Permissions |
|------|------------|
| System Administrator | All |
| Operations Manager | deployments, personnel, contracts, reports, forms |
| Field Commander | deployments, weapons, personnel, forms |
| Security Officer | deployments, weapons, personnel, forms |
| Logistics Coordinator | deployments, weapons, contracts, reports, forms |
| Analyst | Read-only across all modules |
