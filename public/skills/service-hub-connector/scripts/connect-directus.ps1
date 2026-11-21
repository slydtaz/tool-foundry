<#PSScriptInfo
.VERSION 1.0
.GUID
.AUTHOR Service Hub Connector
.COMPANYNAME
.COPYRIGHT
.TAGS Directus, ServiceHub, Data
.LICENSEURI
.PROJECTURI
.ICONURI
.EXTERNALMODULEDEPENDENCIES
.REQUIREDSCRIPTS
.EXTERNALSCRIPTDEPENDENCIES
.RELEASENOTES
.PRIVATEDATA
#>

<#
.SYNOPSIS
    Creates a Directus collection for site monitoring data.

.DESCRIPTION
    Connects a website or API to Directus by creating:
    - Collection for storing site metrics
    - Fields for status, response time, uptime history
    - API endpoints for data ingestion

.PARAMETER Url
    The URL of the site to monitor

.PARAMETER DirectusUrl
    Directus base URL (default: http://localhost:8055)

.PARAMETER Token
    Directus admin token (optional, will login if not provided)

.PARAMETER Email
    Directus admin email for login

.PARAMETER Password
    Directus admin password for login

.PARAMETER CollectionName
    Name for the new collection (default: derived from URL)

.PARAMETER DryRun
    Test connection without creating resources

.EXAMPLE
    .\connect-directus.ps1 -Url "https://myapp.com" -Token "eyJhbGciOiJIUzI1NiIs..."

.EXAMPLE
    .\connect-directus.ps1 -Url "https://myapp.com" -Email admin@servicehub.dev -Password secret

.EXAMPLE
    .\connect-directus.ps1 -Url "https://myapp.com" -DryRun
#>

param (
    [Parameter(Mandatory=$true)]
    [string]$Url,
    
    [string]$DirectusUrl = "http://localhost:8055",
    [string]$Token,
    [string]$Email = "admin@servicehub.dev",
    [string]$Password,
    [string]$CollectionName,
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

# Validate URL
if (-not [uri]::TryCreate($Url, [uri]::Kind::Absolute, [ref]$null)) {
    Write-Error "Invalid URL: $Url"
    exit 1
}

$siteHost = (New-Object Uri $Url).Host
$collectionName = if ($CollectionName) { $CollectionName } else { $siteHost.Replace(".", "_").Replace("-", "_") }

# Get credentials from environment or parameters
if (-not $Token) {
    $credsFile = "$env:SERVICE_HUB_PATH\CREDENTIALS.txt"
    if (-not $env:SERVICE_HUB_PATH) { $credsFile = "C:\Users\MARY\service-hub\CREDENTIALS.txt" }
    
    if (Test-Path $credsFile) {
        $credsContent = Get-Content $credsFile -Raw
        if ($credsContent -match "DIRECTUS(.*?)(\n\n|$)") {
            $directusBlock = $matches[1]
            if ($directusBlock -match "E-mail:\s*(\S+)") { $Email = $matches[1] }
            if ($directusBlock -match "Senha:\s*(\S+)") { $Password = $matches[1] }
        }
    }
}

# Get or create token
if (-not $Token -and $Email -and $Password) {
    try {
        $loginUrl = "$DirectusUrl/auth/login"
        $loginBody = @{ email = $Email; password = $Password } | ConvertTo-Json
        $loginResponse = Invoke-RestMethod -Uri $loginUrl -Method Post -Body $loginBody -ContentType "application/json" -TimeoutSec 10
        $Token = $loginResponse.data.access_token
        Write-Host "[INFO] Directus login successful" -ForegroundColor Green
    } catch {
        Write-Error "Directus login failed: $($_.Exception.Message)"
        exit 2
    }
}

if (-not $Token) {
    Write-Error "Directus token required. Provide -Token, -Email/-Password, or configure CREDENTIALS.txt"
    exit 3
}

# Test Directus connection
try {
    $healthUrl = "$DirectusUrl/server/health"
    $healthResponse = Invoke-RestMethod -Uri $healthUrl -Headers @{ "Authorization" = "Bearer $Token" } -Method Get -TimeoutSec 10
    Write-Host "[INFO] Directus connection OK" -ForegroundColor Green
} catch {
    Write-Error "Cannot connect to Directus at $DirectusUrl : $($_.Exception.Message)"
    exit 4
}

if ($DryRun) {
    Write-Host "[DRY RUN] Connection test passed. Would create:" -ForegroundColor Yellow
    Write-Host "  - Collection: $collectionName"
    Write-Host "  - Fields: status, response_time, last_check, uptime_history"
    exit 0
}

# Create collection
$collectionBody = @{
    collection = $collectionName
    schema = @{
        name = $collectionName
        comment = "Auto-created by Service Hub Connector for monitoring $Url"
    }
    fields = @(
        @{
            field = "id"
            type = "integer"
            schema = @{ is_primary_key = $true; has_auto_increment = $true }
            meta = @{ hidden = $true; readonly = $true; sort = 1 }
        },
        @{
            field = "site_url"
            type = "string"
            schema = @{ default_value = $Url; max_length = 500 }
            meta = @{ sort = 2; width = "full" }
        },
        @{
            field = "status"
            type = "string"
            schema = @{ default_value = "unknown"; max_length = 50 }
            meta = @{ sort = 3; width = "half" }
        },
        @{
            field = "status_code"
            type = "integer"
            schema = @{ default_value = 0 }
            meta = @{ sort = 4; width = "half" }
        },
        @{
            field = "response_time"
            type = "integer"
            schema = @{ default_value = 0 }
            meta = @{ sort = 5; width = "half"; interface = "input-rich-text-md" }
        },
        @{
            field = "last_check"
            type = "timestamp"
            schema = @{}
            meta = @{ sort = 6; width = "half" }
        },
        @{
            field = "uptime_history"
            type = "json"
            schema = @{}
            meta = @{ sort = 7; interface = "input-rich-text-json" }
        },
        @{
            field = "notes"
            type = "text"
            schema = @{}
            meta = @{ sort = 8; interface = "input-rich-text-md" }
        }
    )
} | ConvertTo-Json -Depth 5

try {
    $collectionsUrl = "$DirectusUrl/collections"
    $collectionResponse = Invoke-RestMethod -Uri $collectionsUrl -Method Post -Headers @{ "Authorization" = "Bearer $Token" } -Body $collectionBody -ContentType "application/json" -TimeoutSec 30
    
    $collectionKey = $collectionResponse.data.key
    Write-Host "[SUCCESS] Collection created: $collectionName (key: $collectionKey)" -ForegroundColor Green
} catch {
    Write-Error "Failed to create collection: $($_.Exception.Message)"
    exit 5
}

# Create items (seed data)
$seedItem = @{
    site_url = $Url
    status = "unknown"
    status_code = 0
    response_time = 0
    last_check = $null
    uptime_history = @()
    notes = "Created by Service Hub Connector"
} | ConvertTo-Json -Depth 3

try {
    $itemsUrl = "$DirectusUrl/items/$collectionKey"
    $itemResponse = Invoke-RestMethod -Uri $itemsUrl -Method Post -Headers @{ "Authorization" = "Bearer $Token" } -Body $seedItem -ContentType "application/json" -TimeoutSec 30
    
    $itemId = $itemResponse.data.id
    Write-Host "[SUCCESS] Seed item created (ID: $itemId)" -ForegroundColor Green
} catch {
    Write-Warning "Could not create seed item: $($_.Exception.Message)"
}

# Create API endpoint info
$apiInfo = @{
    collection = $collectionKey
    baseUrl = $DirectusUrl
    endpoints = @{
        list = "$DirectusUrl/items/$collectionKey"
        create = "$DirectusUrl/items/$collectionKey"
        read = "$DirectusUrl/items/$collectionKey/{id}"
        update = "$DirectusUrl/items/$collectionKey/{id}"
        delete = "$DirectusUrl/items/$collectionKey/{id}"
    }
    token = "Use admin token from CREDENTIALS.txt"
    exampleCreate = @{
        method = "POST"
        url = "$DirectusUrl/items/$collectionKey"
        headers = @{ "Authorization" = "Bearer <TOKEN>" }
        body = @{
            site_url = "https://example.com"
            status = "up"
            status_code = 200
            response_time = 150
            last_check = "2026-11-21T10:00:00Z"
        }
    }
}

Write-Host "`n[COMPLETE] Directus connection established for $Url" -ForegroundColor Green
Write-Host "  Collection: $collectionName (key: $collectionKey)" -ForegroundColor Cyan
Write-Host "  API Base: $DirectusUrl/items/$collectionKey" -ForegroundColor Cyan
Write-Host "  Admin UI: $DirectusUrl/admin/content/$collectionKey" -ForegroundColor Cyan
