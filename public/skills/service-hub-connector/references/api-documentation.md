# Service Hub Connector - References

## API Documentation

### Local Services

#### Grafana REST API (v13+)

**Base URL:** `http://localhost:3000/api`

**Authentication:**
- Basic Auth: `Authorization: Basic <base64(username:password)>`
- API Key: `Authorization: Bearer <api_key>`

**Key Endpoints:**

```
GET  /health           - Health check
GET  /user             - Current user info
GET  /datasources      - List data sources
POST /datasources      - Create data source
GET  /datasources/:id  - Get data source
PUT  /datasources/:id  - Update data source
DELETE /datasources/:id - Delete data source

GET  /dashboards      - List dashboards
POST /dashboards/db    - Create dashboard
GET  /dashboards/uid/:uid - Get dashboard by UID

GET  /alerts           - List alerts
POST /alerts           - Create alert
```

**Data Source Types:**
- `prometheus` - Prometheus metrics
- `json-api` - HTTP JSON API
- `loki` - Loki logs
- `mysql`, `postgres`, `sqlite` - Databases

**Dashboard JSON Structure:**
```json
{
  "dashboard": {
    "title": "My Dashboard",
    "panels": [],
    "templating": {"list": []},
    "time": {"from": "now-1h", "to": "now"}
  },
  "folderId": 0,
  "overwrite": false
}
```

#### Uptime Kuma Socket.io API

**Base URL:** `http://localhost:3001`

**Connection:**
```javascript
const { io } = require('socket.io-client');
const socket = io('http://localhost:3001', {
  transports: ['polling', 'websocket']
});
```

**Authentication:**
```javascript
socket.emit('login', {
  username: 'admin',
  password: 'password',
  token: ''
}, (response) => {
  if (response.ok) {
    // Logged in
  }
});
```

**Key Events:**

```javascript
// Get monitor list
socket.emit('getMonitorList', (response) => {
  // response.ok = true
});

// Add monitor
socket.emit('add', {
  name: 'My Site',
  url: 'https://example.com',
  type: 'http',
  interval: 60,
  accepted_statuscodes: ['200-299'],
  active: true
}, (response) => {
  // response.ok = true
  // response.monitorID = 123
});

// Edit monitor
socket.emit('editMonitor', {
  id: 123,
  name: 'Updated Name',
  // ... other fields
}, (response) => {
  // response.ok = true
});

// Delete monitor
socket.emit('deleteMonitor', 123, (response) => {
  // response.ok = true
});

// Add status page
socket.emit('addStatusPage', 'My Status Page', 'my-status-page', (response) => {
  // response.ok = true
  // response.slug = 'my-status-page'
});

// Save status page
socket.emit('saveStatusPage', slug, config, imgDataUrl, publicGroupList, (response) => {
  // response.ok = true
});
```

**Monitor Types:**
- `http` - HTTP requests
- `ping` - ICMP ping
- `tcp` - TCP port check
- `steam` - Steam server
- `dns` - DNS resolution
- `docker` - Docker container
- `mysql` - MySQL database
- `postgres` - PostgreSQL database
- `redis` - Redis server
- `mongo` - MongoDB server
- `websocket` - WebSocket connection
- `mqtt` - MQTT broker
- `kafka` - Kafka broker
- `rabbitmq` - RabbitMQ server

**Monitor Configuration:**
```json
{
  "name": "My Site",
  "url": "https://example.com",
  "type": "http",
  "method": "GET",
  "interval": 60,
  "retryInterval": 60,
  "maxretries": 0,
  "accepted_statuscodes": ["200-299"],
  "headers": "{}",
  "body": "",
  "timeout": 10,
  "active": true,
  "notificationIDList": {}
}
```

#### Directus REST API

**Base URL:** `http://localhost:8055`

**Authentication:**
```
POST /auth/login
Content-Type: application/json

{
  "email": "admin@servicehub.dev",
  "password": "password"
}

Response:
{
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIs...",
    "refresh_token": "...",
    "expires": 900000
  }
}

Then use: Authorization: Bearer <access_token>
```

**Key Endpoints:**

```
GET  /server/health          - Health check
GET  /users/me              - Current user

GET  /collections            - List collections
POST /collections            - Create collection
GET  /collections/:name      - Get collection
PUT  /collections/:name      - Update collection
DELETE /collections/:name    - Delete collection

GET  /fields                 - List fields
POST /fields                 - Create field
GET  /fields/:id             - Get field
PUT  /fields/:id             - Update field
DELETE /fields/:id           - Delete field

GET  /items/:collection      - List items
POST /items/:collection      - Create item
GET  /items/:collection/:id  - Get item
PATCH /items/:collection/:id - Update item
DELETE /items/:collection/:id - Delete item
```

**Collection Schema:**
```json
{
  "collection": "my_collection",
  "schema": {
    "name": "my_collection",
    "comment": "My collection description"
  },
  "fields": [
    {
      "field": "id",
      "type": "integer",
      "schema": {
        "is_primary_key": true,
        "has_auto_increment": true
      }
    },
    {
      "field": "name",
      "type": "string",
      "schema": {
        "max_length": 255
      }
    }
  ]
}
```

**Field Types:**
- `integer`, `bigInteger` - Numbers
- `float`, `decimal` - Decimals
- `string` - Text (short)
- `text` - Text (long)
- `boolean` - True/False
- `timestamp` - Date/Time
- `dateTime` - Date + Time
- `date` - Date only
- `time` - Time only
- `json` - JSON data
- `uuid` - UUID
- `hash` - Hash
- `binary` - Binary data
- `other` - Other types

### Cloud Services

#### PostHog API

**Base URL:** `https://app.posthog.com/api`

**Authentication:**
```
Authorization: Bearer <personal_api_key>
X-PostHog-Project: <project_id>
```

**Key Endpoints:**

```
GET  /projects              - List projects
POST /projects              - Create project
GET  /projects/:id          - Get project

GET  /events                - Get events
POST /events/batch          - Batch create events

GET  /persons               - List persons
GET  /persons/:id           - Get person

GET  /properties            - List properties
POST /properties            - Create property
```

**Event Format:**
```json
{
  "event": "pageview",
  "distinctId": "user123",
  "properties": {
    "url": "https://example.com/page",
    "title": "Page Title"
  },
  "timestamp": "2026-11-21T10:00:00Z"
}
```

#### Stripe API

**Base URL:** `https://api.stripe.com/v1`

**Authentication:**
```
Authorization: Bearer <secret_key>
```

**Key Endpoints:**

```
GET  /customers             - List customers
POST /customers             - Create customer
GET  /customers/:id         - Get customer
POST /customers/:id         - Update customer

GET  /products              - List products
POST /products              - Create product

GET  /prices                - List prices
POST /prices                - Create price

GET  /subscriptions         - List subscriptions
POST /subscriptions         - Create subscription

GET  /invoices              - List invoices
POST /invoices              - Create invoice

POST /webhooks              - Create webhook endpoint
```

**Webhook Events:**
- `invoice.payment_succeeded`
- `invoice.payment_failed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`

#### Better Stack API

**Base URL:** `https://api.betterstack.com/v2`

**Authentication:**
```
Authorization: Bearer <api_key>
```

**Key Endpoints:**

```
GET  /uptime/heartbeats     - List heartbeats
POST /uptime/heartbeats    - Create heartbeat
GET  /uptime/heartbeats/:id - Get heartbeat
PUT  /uptime/heartbeats/:id - Update heartbeat
DELETE /uptime/heartbeats/:id - Delete heartbeat

GET  /uptime/monitors      - List monitors
POST /uptime/monitors      - Create monitor

GET  /incidents            - List incidents
POST /incidents            - Create incident

GET  /status-pages         - List status pages
POST /status-pages         - Create status page
```

**Monitor Types:**
- `http` - HTTP requests
- `ping` - ICMP ping
- `tcp` - TCP port check
- `ssl` - SSL certificate check
- `heartbeat` - Heartbeat monitoring

**Monitor Configuration:**
```json
{
  "name": "My Website",
  "url": "https://example.com",
  "type": "http",
  "interval": 60,
  "regions": ["us-east-1", "eu-west-1"],
  "request": {
    "method": "GET",
    "headers": {},
    "body": ""
  },
  "expect": {
    "status": 200,
    "responseTime": 5000
  }
}
```

#### Appsmith API

**Base URL:** `https://api.appsmith.com/v1`

**Authentication:**
```
Authorization: Bearer <api_key>
```

**Key Endpoints:**

```
GET  /applications          - List applications
POST /applications          - Create application
GET  /applications/:id      - Get application
PUT  /applications/:id      - Update application
DELETE /applications/:id    - Delete application

GET  /applications/:id/pages - List pages
POST /applications/:id/pages - Create page

GET  /datasources           - List data sources
POST /datasources           - Create data source

GET  /widgets               - List widgets
POST /widgets               - Create widget
```

**Data Source Types:**
- `mongodb` - MongoDB
- `mysql` - MySQL
- `postgres` - PostgreSQL
- `rest` - REST API
- `graphql` - GraphQL
- `firebase` - Firebase

**Data Source Configuration:**
```json
{
  "name": "My REST API",
  "type": "rest",
  "url": "https://api.example.com",
  "authentication": {
    "type": "bearer",
    "token": "..."
  },
  "headers": {
    "Content-Type": "application/json"
  }
}
```

## Service Configuration Files

### services.json Structure

```json
{
  "local": [
    {
      "id": "grafana",
      "name": "Grafana",
      "type": "monitoring",
      "category": "local",
      "description": "Metrics visualization and dashboards",
      "url": "http://localhost:3000",
      "status": "running",
      "installed": true,
      "configured": true,
      "version": "13.3.1",
      "api": {
        "type": "rest",
        "baseUrl": "http://localhost:3000/api",
        "authType": "basic",
        "authConfig": {
          "username": "admin"
        }
      },
      "healthCheck": {
        "endpoint": "/api/health",
        "interval": 30
      },
      "capabilities": [
        "dashboards",
        "alerts",
        "data-sources",
        "metrics"
      ]
    }
  ],
  "cloud": [
    {
      "id": "posthog",
      "name": "PostHog",
      "type": "analytics",
      "category": "cloud",
      "description": "Product analytics platform",
      "status": "not-configured",
      "configured": false,
      "requires": ["api_key", "project_id"],
      "api": {
        "type": "rest",
        "baseUrl": "https://app.posthog.com/api",
        "authType": "bearer"
      },
      "capabilities": [
        "event-tracking",
        "analytics",
        "session-recording"
      ]
    }
  ]
}
```

### CREDENTIALS.txt Format

```
=== SERVICE HUB - CREDENCIAIS LOCAIS ===
Gerado em: 2026-11-21 10:00:00

DIRECTUS
  URL:      http://localhost:8055
  E-mail:   admin@servicehub.dev
  Senha:    <password>

UPTIME KUMA
  URL:      http://localhost:3001
  Usuario:  admin
  Senha:    <password>

GRAFANA
  URL:      http://localhost:3000
  Usuario:  admin
  Senha:    <password>

=== CLOUD SERVICES (user-provided) ===

POSTHOG
  API Key:   <user_provided>
  Project ID: <user_provided>

STRIPE
  API Key:   <user_provided>
  Webhook Secret: <user_provided>

BETTER STACK
  API Key:   <user_provided>

APPSMITH
  API Key:   <user_provided>
```

## Error Codes

| Code | Service | Meaning | Solution |
|------|---------|---------|----------|
| 401 | Grafana | Unauthorized | Check credentials in CREDENTIALS.txt |
| 401 | Directus | Unauthorized | Check token or login again |
| 404 | Any | Not Found | Verify service is running |
| 500 | Any | Server Error | Check service logs |
| ECONNREFUSED | Any | Connection Refused | Start the service |
| ETIMEDOUT | Any | Connection Timeout | Check network/firewall |
| SOCKET_ERROR | Kuma | Socket.io error | Verify socket.io is enabled |
| LOGIN_FAILED | Kuma | Login failed | Check username/password |

## Rate Limits

| Service | Rate Limit | Notes |
|---------|------------|-------|
| Grafana | 100 req/min | Per API key |
| Uptime Kuma | No limit | Local service |
| Directus | 100 req/min | Per token |
| PostHog | 1000 req/min | Per API key |
| Stripe | 100 req/sec | Per account |
| Better Stack | 60 req/min | Per API key |
| Appsmith | 100 req/min | Per API key |
