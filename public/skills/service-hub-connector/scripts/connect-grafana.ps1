<#PSScriptInfo
.VERSION 1.0
.GUID
.AUTHOR Service Hub Connector
.COMPANYNAME
.COPYRIGHT
.TAGS Grafana, Directus, ServiceHub, Monitoring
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
    Creates a Grafana data source and dashboard for a site.

.DESCRIPTION
    Connects a website or API to Grafana by creating:
    - HTTP data source
    - Dashboard with uptime and performance metrics
    - Alerts for downtime

.PARAMETER Url
    The URL of the site to monitor

.PARAMETER GrafanaUrl
    Grafana base URL (default: http://localhost:3000)

.PARAMETER ApiKey
    Grafana API key (optional, falls back to basic auth)

.PARAMETER Username
    Grafana username for basic auth

.PARAMETER Password
    Grafana password for basic auth

.PARAMETER DashboardTitle
    Title for the new dashboard

.PARAMETER DryRun
    Test connection without creating resources

.EXAMPLE
    .\connect-grafana.ps1 -Url "https://myapp.com" -Username admin -Password secret

.EXAMPLE
    .\connect-grafana.ps1 -Url "https://api.myapp.com" -ApiKey "eyJrIjoi..."

.EXAMPLE
    .\connect-grafana.ps1 -Url "https://myapp.com" -DryRun
#>

param (
    [Parameter(Mandatory=$true)]
    [string]$Url,
    
    [string]$GrafanaUrl = "http://localhost:3000",
    [string]$ApiKey,
    [string]$Username = "admin",
    [string]$Password,
    [string]$DashboardTitle,
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

# Validate URL
if (-not [uri]::TryCreate($Url, [uri]::Kind::Absolute, [ref]$null)) {
    Write-Error "Invalid URL: $Url"
    exit 1
}

$siteName = if ($DashboardTitle) { $DashboardTitle } else { (New-Object Uri $Url).Host }

# Get credentials from environment or parameters
if (-not $ApiKey -and -not $Password) {
    $credsFile = "$env:SERVICE_HUB_PATH\CREDENTIALS.txt"
    if (-not $env:SERVICE_HUB_PATH) { $credsFile = "C:\Users\MARY\service-hub\CREDENTIALS.txt" }
    
    if (Test-Path $credsFile) {
        $credsContent = Get-Content $credsFile -Raw
        if ($credsContent -match "GRAFANA(.*?)(\n\n|$)") {
            $grafanaBlock = $matches[1]
            if ($grafanaBlock -match "Usuario:\s*(\S+)") { $Username = $matches[1] }
            if ($grafanaBlock -match "Senha:\s*(\S+)") { $Password = $matches[1] }
        }
    }
}

# Authentication headers
$headers = @{}
if ($ApiKey) {
    $headers["Authorization"] = "Bearer $ApiKey"
} elseif ($Username -and $Password) {
    $auth = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes("$Username:$Password"))
    $headers["Authorization"] = "Basic $auth"
} else {
    Write-Error "Grafana credentials required. Provide -ApiKey, -Username/-Password, or configure CREDENTIALS.txt"
    exit 2
}

# Test Grafana connection
try {
    $healthUrl = "$GrafanaUrl/api/health"
    $healthResponse = Invoke-RestMethod -Uri $healthUrl -Headers $headers -Method Get -TimeoutSec 10
    Write-Host "[INFO] Grafana connection OK (v$($healthResponse.version))" -ForegroundColor Green
} catch {
    Write-Error "Cannot connect to Grafana at $GrafanaUrl : $($_.Exception.Message)"
    exit 3
}

if ($DryRun) {
    Write-Host "[DRY RUN] Connection test passed. Would create:" -ForegroundColor Yellow
    Write-Host "  - Data source for $Url"
    Write-Host "  - Dashboard: $siteName"
    exit 0
}

# Create data source
$datasourceName = "$siteName-HTTP"
$datasourceType = "prometheus"  # Using HTTP API, but Grafana uses prometheus for HTTP checks

# For HTTP API monitoring, we use the JSON API datasource
$datasourceBody = @{
    name = $datasourceName
    type = "json-api"
    url = $Url
    access = "proxy"
    isDefault = $false
    jsonData = @{
        tlsAuth = $false
        tlsAuthWithCACert = $false
    }
    secureJsonData = @{}
} | ConvertTo-Json -Depth 5

try {
    $datasourceUrl = "$GrafanaUrl/api/datasources"
    $datasourceResponse = Invoke-RestMethod -Uri $datasourceUrl -Method Post -Headers $headers -Body $datasourceBody -ContentType "application/json" -TimeoutSec 30
    
    $datasourceId = $datasourceResponse.id
    Write-Host "[SUCCESS] Data source created: $datasourceName (ID: $datasourceId)" -ForegroundColor Green
} catch {
    Write-Error "Failed to create data source: $($_.Exception.Message)"
    exit 4
}

# Create dashboard
$dashboardTitle = "$siteName - Uptime & Performance"

# Simple dashboard JSON with HTTP checks
$dashboardJson = @{
    dashboard = @{
        id = $null
        uid = $null
        title = $dashboardTitle
        tags = @("service-hub", "auto-generated")
        timezone = "browser"
        schemaVersion = 37
        version = 1
        refresh = "30s"
        panels = @(
            @{
                id = 1
                title = "HTTP Status"
                type = "stat"
                gridPos = @{ x = 0; y = 0; w = 6; h = 4 }
                targets = @(
                    @{
                        datasource = @{ type = "json-api"; uid = "$datasourceId" }
                        editorMode = "code"
                        format = "time_series"
                        rawQuery = $true
                        refId = "A"
                        query = "{\"url\": \"$Url\", \"method\": \"GET\"}"
                    }
                )
                fieldConfig = @{
                    defaults = @{
                        mappings = @()
                        thresholds = @{
                            mode = "absolute"
                            steps = @(
                                @{ color = "green"; value = $null }
                                @{ color = "red"; value = 80 }
                            )
                        }
                    }
                }
            },
            @{
                id = 2
                title = "Response Time"
                type = "timeseries"
                gridPos = @{ x = 6; y = 0; w = 6; h = 4 }
                targets = @(
                    @{
                        datasource = @{ type = "json-api"; uid = "$datasourceId" }
                        refId = "A"
                    }
                )
            },
            @{
                id = 3
                title = "Uptime History"
                type = "timeseries"
                gridPos = @{ x = 12; y = 0; w = 12; h = 4 }
                targets = @(
                    @{
                        datasource = @{ type = "json-api"; uid = "$datasourceId" }
                        refId = "A"
                    }
                )
            }
        )
        templating = @{
            list = @()
        }
        time = @{
            from = "now-1h"
            to = "now"
        }
        timepicker = @{}
        timezone = ""
        uid = [guid]::NewGuid().ToString()
    }
    folderId = 0
    overwrite = $false
} | ConvertTo-Json -Depth 10

try {
    $dashboardUrl = "$GrafanaUrl/api/dashboards/db"
    $dashboardResponse = Invoke-RestMethod -Uri $dashboardUrl -Method Post -Headers $headers -Body $dashboardJson -ContentType "application/json" -TimeoutSec 30
    
    $dashboardUid = $dashboardResponse.uid
    $dashboardUrl = "$GrafanaUrl/d/$dashboardUid/$([uri]::EscapeDataString($dashboardTitle))"
    
    Write-Host "[SUCCESS] Dashboard created: $dashboardTitle" -ForegroundColor Green
    Write-Host "  View at: $dashboardUrl" -ForegroundColor Cyan
} catch {
    Write-Error "Failed to create dashboard: $($_.Exception.Message)"
    exit 5
}

# Create alert (optional)
try {
    $alertBody = @{
        name = "$siteName - HTTP Down"
        condition = "A"
        noDataState = "NoData"
        execErrState = "Alerting"
        for = "5m"
        annotations = @{
            description = "$siteName is down"
            summary = "HTTP check failed"
        }
        labels = @{
            severity = "critical"
        }
        isPaused = $false
        datasourceUid = $datasourceId
        model = @{
            conditions = @(
                @{
                    evaluator = @{
                        params = @(1; 0)
                        type = "gt"
                    }
                    operator = @{ type = "and" }
                    query = @{
                        params = @("A"; "5m"; "now")
                    }
                    reducer = @{ params = @(); type = "last" }
                    type = "query"
                }
            )
            datasource = @{ type = "json-api"; uid = $datasourceId }
            expression = "A"
            hide = $false
            refId = "A"
            relativeTimeRange = @{
                from = 600
                to = 0
            }
        }
    } | ConvertTo-Json -Depth 10
    
    $alertUrl = "$GrafanaUrl/api/v1/alerts"
    $alertResponse = Invoke-RestMethod -Uri $alertUrl -Method Post -Headers $headers -Body $alertBody -ContentType "application/json" -TimeoutSec 30
    
    Write-Host "[SUCCESS] Alert created: $siteName - HTTP Down" -ForegroundColor Green
} catch {
    Write-Warning "Could not create alert (may require Grafana 10+): $($_.Exception.Message)"
}

Write-Host "`n[COMPLETE] Grafana connection established for $Url" -ForegroundColor Green
Write-Host "  Data source: $datasourceName (ID: $datasourceId)" -ForegroundColor Cyan
Write-Host "  Dashboard: $dashboardUrl" -ForegroundColor Cyan
