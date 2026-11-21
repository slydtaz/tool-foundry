<#
.SYNOPSIS
    Discovers all installed services in the Service Hub and returns their status.

.DESCRIPTION
    Scans the Service Hub directory for installed services (Grafana, Uptime Kuma, Directus)
    and cloud services (PostHog, Stripe, Better Stack, Appsmith). Returns a JSON object
    with service details and connection status.

.PARAMETER Path
    Path to the Service Hub directory. Default: C:\Users\MARY\service-hub

.PARAMETER Format
    Output format: json (default) or table

.EXAMPLE
    .\discover-services.ps1
    Discovers services in default Service Hub location

.EXAMPLE
    .\discover-services.ps1 -Path "D:\my-service-hub"
    Discovers services in custom location

.EXAMPLE
    .\discover-services.ps1 -Format table
    Returns output in table format
#>

param (
    [string]$Path = "C:\Users\MARY\service-hub",
    [string]$Format = "json"
)

$ErrorActionPreference = "Stop"

# Service definitions
$serviceDefinitions = @{
    "grafana" = @{
        name = "Grafana"
        type = "monitoring"
        category = "local"
        defaultPort = 3000
        healthEndpoint = "/api/health"
        apiType = "rest"
        authType = "basic"
        requires = @("Usuario", "Senha")
    }
    "uptime-kuma" = @{
        name = "Uptime Kuma"
        type = "uptime"
        category = "local"
        defaultPort = 3001
        healthEndpoint = "/"
        apiType = "socket.io"
        authType = "session"
        requires = @("Usuario", "Senha")
    }
    "directus" = @{
        name = "Directus"
        type = "data"
        category = "local"
        defaultPort = 8055
        healthEndpoint = "/server/health"
        apiType = "rest"
        authType = "bearer"
        requires = @("E-mail", "Senha")
    }
    "posthog" = @{
        name = "PostHog"
        type = "analytics"
        category = "cloud"
        healthEndpoint = $null
        apiType = "rest"
        authType = "api_key"
        requires = @("api_key", "project_id")
    }
    "stripe" = @{
        name = "Stripe"
        type = "payments"
        category = "cloud"
        healthEndpoint = $null
        apiType = "rest"
        authType = "api_key"
        requires = @("api_key", "webhook_secret")
    }
    "better-stack" = @{
        name = "Better Stack"
        type = "monitoring"
        category = "cloud"
        healthEndpoint = $null
        apiType = "rest"
        authType = "api_key"
        requires = @("api_key")
    }
    "appsmith" = @{
        name = "Appsmith"
        type = "admin"
        category = "cloud"
        healthEndpoint = $null
        apiType = "rest"
        authType = "api_key"
        requires = @("api_key")
    }
}

# Check if service directory exists
function Test-ServiceDirectory {
    param($serviceId, $basePath)
    $servicePath = Join-Path $basePath $serviceId
    return (Test-Path $servicePath -PathType Container)
}

# Check if service is running
function Test-ServiceHealth {
    param($serviceId, $baseUrl)
    try {
        $healthEndpoint = $serviceDefinitions[$serviceId].healthEndpoint
        if (-not $healthEndpoint) { return $null }
        
        $url = $baseUrl + $healthEndpoint
        $response = Invoke-RestMethod -Uri $url -Method Get -TimeoutSec 5 -ErrorAction SilentlyContinue
        if ($response) {
            return $true
        }
        return $false
    } catch {
        return $false
    }
}

# Check if credentials are configured
function Test-CredentialsConfigured {
    param($serviceId, $basePath)
    $credsFile = Join-Path $basePath "CREDENTIALS.txt"
    if (-not (Test-Path $credsFile)) { return $false }
    
    $credsContent = Get-Content $credsFile -Raw -ErrorAction SilentlyContinue
    $serviceName = $serviceDefinitions[$serviceId].name
    
    # Extract the block for this service
    if ($credsContent -match "(?s)$($serviceName)(.*?)(?=\n\n\w+\s*\n|\Z)") {
        $serviceBlock = $matches[1]
        $requires = $serviceDefinitions[$serviceId].requires
        
        foreach ($req in $requires) {
            if ($serviceBlock -notmatch $req) {
                return $false
            }
        }
        return $true
    }
    return $false
}

# Check if cloud service is configured
function Test-CloudConfigured {
    param($serviceId, $basePath)
    $configFile = Join-Path $basePath "integrations\$($serviceId).md"
    if (Test-Path $configFile) {
        $content = Get-Content $configFile -Raw -ErrorAction SilentlyContinue
        $requires = $serviceDefinitions[$serviceId].requires
        foreach ($req in $requires) {
            if ($content -notmatch $req) {
                return $false
            }
        }
        return $true
    }
    return $false
}

# Main discovery
$results = @{
    local = @()
    cloud = @()
    discoveredAt = Get-Date -Format "yyyy-MM-ddTHH:mm:sszzz"
    serviceHubPath = $Path
}

# Check local services
foreach ($serviceId in $serviceDefinitions.Keys | Where-Object { $serviceDefinitions[$_].category -eq "local" }) {
    $servicePath = Join-Path $Path $serviceId
    $isInstalled = Test-ServiceDirectory -serviceId $serviceId -basePath $Path
    
    $port = $serviceDefinitions[$serviceId].defaultPort
    $baseUrl = "http://localhost:$port"
    $isRunning = if ($isInstalled) { Test-ServiceHealth -serviceId $serviceId -baseUrl $baseUrl } else { $false }
    $isConfigured = if ($isInstalled) { Test-CredentialsConfigured -serviceId $serviceId -basePath $Path } else { $false }
    
    $result = @{
        id = $serviceId
        name = $serviceDefinitions[$serviceId].name
        type = $serviceDefinitions[$serviceId].type
        category = "local"
        installed = $isInstalled
        running = $isRunning
        configured = $isConfigured
        url = if ($isInstalled) { $baseUrl } else { $null }
        healthEndpoint = $serviceDefinitions[$serviceId].healthEndpoint
        api = @{
            type = $serviceDefinitions[$serviceId].apiType
            endpoint = if ($serviceDefinitions[$serviceId].healthEndpoint) { $serviceDefinitions[$serviceId].healthEndpoint } else { "/" }
            auth = $serviceDefinitions[$serviceId].authType
        }
        requires = $serviceDefinitions[$serviceId].requires
    }
    
    $results.local += $result
}

# Check cloud services
foreach ($serviceId in $serviceDefinitions.Keys | Where-Object { $serviceDefinitions[$_].category -eq "cloud" }) {
    $isConfigured = Test-CloudConfigured -serviceId $serviceId -basePath $Path
    
    $result = @{
        id = $serviceId
        name = $serviceDefinitions[$serviceId].name
        type = $serviceDefinitions[$serviceId].type
        category = "cloud"
        installed = $false
        running = $null
        configured = $isConfigured
        url = $null
        healthEndpoint = $null
        api = @{
            type = $serviceDefinitions[$serviceId].apiType
            endpoint = "/api"
            auth = $serviceDefinitions[$serviceId].authType
        }
        requires = $serviceDefinitions[$serviceId].requires
    }
    
    $results.cloud += $result
}

# Output
if ($Format -eq "json") {
    $results | ConvertTo-Json -Depth 5
} else {
    Write-Host "`n=== SERVICE HUB DISCOVERY REPORT ==="
    Write-Host "Generated: $($results.discoveredAt)"
    Write-Host "Service Hub: $($results.serviceHubPath)`n"
    
    Write-Host "`n--- LOCAL SERVICES ---`n"
    $results.local | Sort-Object { $_.id } | ForEach-Object {
        $status = if ($_.running) { "RUNNING" } elseif ($_.installed) { "INSTALLED" } else { "NOT FOUND" }
        $config = if ($_.configured) { "[CONFIGURED]" } else { "[NOT CONFIGURED]" }
        Write-Host "$($_.name.padRight(15)) $status $config"
        Write-Host "  URL: $($_.url)"
        Write-Host "  Type: $($_.type)"
        Write-Host "  API: $($_.api.type) ($($_.api.auth))"
        Write-Host ""
    }
    
    Write-Host "`n--- CLOUD SERVICES ---`n"
    $results.cloud | Sort-Object { $_.id } | ForEach-Object {
        $config = if ($_.configured) { "[CONFIGURED]" } else { "[NOT CONFIGURED]" }
        Write-Host "$($_.name.padRight(15)) CLOUD $config"
        Write-Host "  Type: $($_.type)"
        Write-Host "  Requires: $($_.requires -join ', ')"
        Write-Host ""
    }
    
    Write-Host "`n=== END REPORT ===`n"
}
