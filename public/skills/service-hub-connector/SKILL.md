---
name: service-hub-connector
description: Use when connecting any site/app to local service managers (Grafana, Uptime Kuma, Directus) or cloud services (PostHog, Stripe, Better Stack, Appsmith). Discovers installed services from global registry and provides auto-connection workflows.
license: MIT
allowed-tools: Read, Write, Edit, Bash, Grep, Glob
compatibility: Requires OpenCode 2.x, Node.js 20+, PowerShell 7+. Works on Windows. Compatible with any agent harness supporting skill invocation.
metadata:
  opencode/autoinvoke: true
  version: 0.1.0-alpha.1
---

# Service Hub Connector

**Version:** 0.1.0-alpha.1 | **Distribution:** https://tool-foundry-seven.vercel.app/skills/service-hub-connector/SKILL.md

Auto-connect any site or application to your installed service managers. This skill discovers services from your global Service Hub registry and provides one-click connection workflows.

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## When to Use

**Use this skill when:**
- User asks to connect a new site/app to monitoring/analytics/management services
- Need to discover what services are installed locally (Grafana, Uptime Kuma, Directus)
- Need to auto-configure monitors, dashboards, or data sources
- User mentions PostHog, Stripe, Better Stack, Appsmith integration
- User wants to add a new service to their Service Hub

**Do NOT use when:**
- User asks for general development help unrelated to service integration
- User wants to install services from scratch (use installation guides instead)
- Request is about debugging existing connections (use systematic-debugging first)

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Quick Start

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## 1. Discover Installed Services

```powershell
# Run discovery from Service Hub
powershell -ExecutionPolicy Bypass -File "C:\Users\MARY\service-hub\scripts\discover-services.ps1"
```

This scans `C:\Users\MARY\service-hub` and returns:
- Local services: Grafana, Uptime Kuma, Directus
- Cloud services: PostHog, Stripe, Better Stack, Appsmith (if API keys configured)
- Status: running/stopped/configured/not-configured

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## 2. Connect a New Site (Autonomous)

Run the master connector. It discovers services, connects to all available ones,
validates each connection, and prints a final report with URLs and next steps:

```powershell
# Connect a site to all available local services
powershell -ExecutionPolicy Bypass -File "C:\Users\MARY\.config\opencode\skills\service-hub-connector\scripts\connect-all.ps1" -Url "https://meu-site.com"

# Connect to specific services only
powershell -ExecutionPolicy Bypass -File "C:\Users\MARY\.config\opencode\skills\service-hub-connector\scripts\connect-all.ps1" -Url "https://api.meuapp.com" -Services grafana,uptime-kuma

# Dry run: test connections without creating anything
powershell -ExecutionPolicy Bypass -File "C:\Users\MARY\.config\opencode\skills\service-hub-connector\scripts\connect-all.ps1" -Url "https://meu-site.com" -DryRun
```

The script will:
1. Discover all installed services in the Service Hub
2. Filter to services that are installed + running + configured
3. Connect to each service (Grafana: datasource+dashboard, Kuma: monitor, Directus: collection)
4. Validate each connection post-creation
5. Print a final report on screen: what connected, where to access, what failed, next steps
6. Save a JSON report to the Service Hub directory

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## 3. Connect via Skill Invocation

```
@service-hub-connector connect https://meu-site.com
```

The agent will run `connect-all.ps1` autonomously and show you the full report.

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Service Registry

All services are registered in `C:\Users\MARY\service-hub\services.json`:

```json
{
  "local": [
    {
      "id": "grafana",
      "name": "Grafana",
      "type": "monitoring",
      "url": "http://localhost:3000",
      "status": "running",
      "api": {
        "type": "rest",
        "endpoint": "/api",
        "auth": "basic"
      }
    },
    {
      "id": "uptime-kuma",
      "name": "Uptime Kuma", 
      "type": "uptime",
      "url": "http://localhost:3001",
      "status": "running",
      "api": {
        "type": "socket.io",
        "endpoint": "/socket.io",
        "auth": "session"
      }
    },
    {
      "id": "directus",
      "name": "Directus",
      "type": "data",
      "url": "http://localhost:8055",
      "status": "running",
      "api": {
        "type": "rest",
        "endpoint": "/",
        "auth": "bearer"
      }
    }
  ],
  "cloud": [
    {
      "id": "posthog",
      "name": "PostHog",
      "type": "analytics",
      "status": "not-configured",
      "requires": ["api_key", "project_id"]
    },
    {
      "id": "stripe",
      "name": "Stripe",
      "type": "payments", 
      "status": "not-configured",
      "requires": ["api_key", "webhook_secret"]
    },
    {
      "id": "better-stack",
      "name": "Better Stack",
      "type": "monitoring",
      "status": "not-configured", 
      "requires": ["api_key"]
    },
    {
      "id": "appsmith",
      "name": "Appsmith",
      "type": "admin",
      "status": "not-configured",
      "requires": ["api_key"]
    }
  ]
}
```

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Connection Workflows

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Grafana Connection

Auto-creates:
- Data source for the site
- Dashboard with uptime, response time, status codes
- Alerts for downtime

**Required:** Grafana admin credentials in `CREDENTIALS.txt`

**API:** REST API v13+ at `/api`

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Uptime Kuma Connection  

Auto-creates:
- HTTP monitor for the site
- Status page entry
- Notification rules

**Required:** Uptime Kuma admin session (socket.io)

**API:** Socket.io events: `add`, `login`, `getMonitorList`

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Directus Connection

Auto-creates:
- Collection for site data
- Fields for metrics and status
- API endpoints for data ingestion

**Required:** Directus admin token

**API:** REST API at `/`

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## PostHog Connection

Auto-configures:
- Project for the site
- API key for tracking
- Event tracking setup

**Required:** PostHog API key and project ID from user

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Stripe Connection

Auto-configures:
- Webhook endpoint
- Product/customer tracking
- Payment monitoring

**Required:** Stripe API key and webhook secret from user

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Better Stack Connection

Auto-creates:
- Uptime monitor
- Incident management
- Status page

**Required:** Better Stack API key from user

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Appsmith Connection

Auto-creates:
- Application for site management
- Data sources
- Pages and widgets

**Required:** Appsmith API key from user

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Commands Reference

| Command | Description | Example |
|---|---|---|
| `discover` | List all installed services | `@service-hub-connector discover` |
| `connect <url>` | Connect site to all services | `@service-hub-connector connect https://myapp.com` |
| `connect <url> --services grafana,kuma` | Connect to specific services | `@service-hub-connector connect https://myapp.com --services grafana,uptime-kuma` |
| `status` | Check connection status | `@service-hub-connector status` |
| `add-service <id>` | Register new service | `@service-hub-connector add-service newrelic` |
| `test` | Test all connections | `@service-hub-connector test` |

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## PowerShell Scripts

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## connect-all.ps1 (Master - Autonomous)

Orchestrates full connection: discovery → connect → validate → final report.
Run this for end-to-end auto-connection.

**Usage:**
```powershell
.\scripts\connect-all.ps1 -Url "https://meu-site.com"
.\scripts\connect-all.ps1 -Url "https://api.meuapp.com" -Services grafana,uptime-kuma
.\scripts\connect-all.ps1 -Url "https://meu-site.com" -DryRun
```

**Output:** Prints a full report on screen (what connected, URLs, failures, next steps)
and saves a JSON report to the Service Hub directory.

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## discover-services.ps1

Scans Service Hub directory and returns service registry.

**Usage:**
```powershell
.\scripts\discover-services.ps1 [-Path "C:\Users\MARY\service-hub"]
```

**Output:** JSON with all services and their status

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## connect-grafana.ps1

Creates Grafana data source and dashboard for a site (standalone).

**Usage:**
```powershell
.\scripts\connect-grafana.ps1 -Url "http://myapp.com" -GrafanaUrl "http://localhost:3000" -ApiKey "..."
```

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## connect-uptime-kuma.js

Creates Uptime Kuma monitor via socket.io (standalone).

**Usage:**
```powershell
node .\scripts\connect-uptime-kuma.js --url "http://myapp.com" --kumaUrl "http://localhost:3001" --username admin --password ...
```

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## connect-directus.ps1

Creates Directus collection for site data (standalone).

**Usage:**
```powershell
.\scripts\connect-directus.ps1 -Url "http://myapp.com" -DirectusUrl "http://localhost:8055" -Token "..."
```

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## API Reference

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Service Discovery

**Endpoint:** `GET /api/services` (future REST API)

**Response:**
```json
{
  "services": [
    {"id": "grafana", "type": "monitoring", "status": "running"},
    {"id": "uptime-kuma", "type": "uptime", "status": "running"}
  ]
}
```

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Connection Status

**Endpoint:** `GET /api/connections`

**Response:**
```json
{
  "connections": [
    {
      "site": "http://myapp.com",
      "service": "grafana",
      "status": "connected",
      "dashboardUrl": "http://localhost:3000/d/..."
    }
  ]
}
```

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `SERVICE_HUB_PATH` | Path to Service Hub | `C:\Users\MARY\service-hub` |
| `GRAFANA_URL` | Grafana base URL | `http://localhost:3000` |
| `KUMA_URL` | Uptime Kuma base URL | `http://localhost:3001` |
| `DIRECTUS_URL` | Directus base URL | `http://localhost:8055` |

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## File Locations

| File | Purpose |
|---|---|
| `C:\Users\MARY\service-hub\services.json` | Service registry |
| `C:\Users\MARY\service-hub\CREDENTIALS.txt` | Local service credentials |
| `C:\Users\MARY\service-hub\scripts\*.ps1` | Connection scripts |
| `C:\Users\MARY\.config\opencode\skills\service-hub-connector\` | Skill files |

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Security

**Never expose credentials in chat.** All sensitive data is:
- Stored locally in `CREDENTIALS.txt` (not committed to git)
- Passed via environment variables
- Cleaned from command history

**Cloud services require user-provided API keys.** The skill never:
- Creates accounts on user's behalf
- Stores cloud API keys
- Makes unauthorized API calls

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Common Issues

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## "Service not found" error

**Cause:** Service Hub not at expected path

**Fix:** Set `SERVICE_HUB_PATH` environment variable or pass `-Path` parameter

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## "Login failed" error

**Cause:** Incorrect credentials in `CREDENTIALS.txt`

**Fix:** Verify credentials and restart services

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## "Connection timeout" error

**Cause:** Service not running

**Fix:** Run `start-all.ps1` and verify with `health-check.ps1`

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## "API key required" error

**Cause:** Cloud service not configured

**Fix:** Provide API key when prompted or configure in service settings

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Integration with Other Skills

- **autonomous-product-founder:** Use for end-to-end product development, then invoke this skill for service integration
- **systematic-debugging:** Use when connections fail to diagnose issues
- **writing-plans:** Use to plan service architecture before implementation

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Examples

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Example 1: Connect New Website

```
User: I just deployed my website at https://my-website.com. Connect it to all my monitoring services.

Agent: @service-hub-connector connect https://my-website.com

Skill: 
1. Discovers Grafana, Uptime Kuma, Directus running
2. Creates Grafana dashboard for https://my-website.com
3. Creates Uptime Kuma monitor
4. Creates Directus collection
5. Returns: All connections established. View at:
   - Grafana: http://localhost:3000/d/my-website
   - Uptime Kuma: http://localhost:3001/status/my-website
   - Directus: http://localhost:8055/collections/my_website
```

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Example 2: Check Service Status

```
User: Are my services running?

Agent: @service-hub-connector discover

Skill: 
- Grafana: running at http://localhost:3000
- Uptime Kuma: running at http://localhost:3001  
- Directus: running at http://localhost:8055
- PostHog: not configured
- Stripe: not configured
```

### Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Example 3: Connect to Specific Services

```
User: Connect my API to Grafana and Uptime Kuma only.

Agent: @service-hub-connector connect https://api.myapp.com --services grafana,uptime-kuma

Skill:
1. Creates Grafana data source and dashboard
2. Creates Uptime Kuma monitor
3. Skips Directus and cloud services
4. Returns connection details
```

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Version History

| Version | Date | Changes |
|---|---|---|
| 0.1.0-alpha.1 | 2026-11-21 | Initial release. Local services discovery and connection. Cloud services placeholder. |

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Future Enhancements

- REST API for remote discovery
- Webhook-based auto-connection
- Service health dashboard
- Multi-user support
- Cloud sync for service registry
- Plugin system for custom services

## Quando NÃO usar esta skill

- O serviço já está conectado e funcionando corretamente.
- O usuário quer apenas verificar o status de um serviço já conectado.
- Não há serviços instalados no Service Hub registry.
- O objetivo é criar um novo serviço, não conectar um existente.
## Compatibilidade multi-agent

Esta skill segue o padrão aberto Agent Skills e funciona em Claude Code, Codex, Cursor, Copilot e OpenCode.

- **Descoberta:** .agents/skills/service-hub-connector/ (Codex, Cursor, Copilot, OpenCode) ou .claude/skills/service-hub-connector/ (Claude Code).
- **Invocação:** $service-hub-connector (Codex), /service-hub-connector (Claude Code), @service-hub-connector (OpenCode).
- **Frontmatter:** apenas campos padrão para máxima portabilidade.
- **Qualidade:** ver eferences/quality-gates.md para critérios de aprovação de etapas.
- **Comunicação:** ver eferences/communication-modes.md para modos simplificado/desenvolvedor.
