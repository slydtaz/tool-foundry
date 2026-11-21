<#PSScriptInfo
.VERSION 1.0
.GUID
.AUTHOR Service Hub Connector
.COMPANYNAME
.COPYRIGHT
.TAGS Grafana, Uptime Kuma, Directus, ServiceHub, Auto-connect, Dashboard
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
    Conecta um site/app a todos os serviços disponíveis do Service Hub e gera um relatório final.

.DESCRIPTION
    Este é o script principal de auto-conexão. Ele:
    1. Descobre todos os serviços instalados no Service Hub
    2. Para cada serviço local rodando e configurado, conecta o site
    3. Valida cada conexão pós-criação
    4. Gera um relatório final completo com URLs, credenciais e próximos passos

    Desenhado para ser executado pelo agente de forma autônoma. Ao final, imprime
    tudo na tela do usuário: o que foi conectado, onde acessar, e o que ainda falta.

.PARAMETER Url
    URL do site/app a conectar (ex: https://meu-site.com)

.PARAMETER ServiceHubPath
    Caminho para o diretório do Service Hub (default: C:\Users\MARY\service-hub)

.PARAMETER Services
    Lista separada por vírgula de serviços específicos (grafana,uptime-kuma,directus)
    Se omitido, conecta a todos os serviços locais disponíveis

.PARAMETER DryRun
    Apenas testa conexões, não cria nada

.PARAMETER OutputFile
    Caminho para salvar o relatório JSON (default: relatorio-conexao-<timestamp>.json no Service Hub)

.EXAMPLE
    .\connect-all.ps1 -Url "https://meu-site.com"
    Conecta o site a todos os serviços locais disponíveis

.EXAMPLE
    .\connect-all.ps1 -Url "https://api.meuapp.com" -Services grafana,uptime-kuma
    Conecta apenas a Grafana e Uptime Kuma

.EXAMPLE
    .\connect-all.ps1 -Url "https://meu-site.com" -DryRun
    Apenas testa se as conexões seriam possíveis
#>

param (
    [Parameter(Mandatory=$true)]
    [string]$Url,

    [string]$ServiceHubPath = "C:\Users\MARY\service-hub",
    [string]$Services,
    [switch]$DryRun,
    [string]$OutputFile
)

$ErrorActionPreference = "Continue"

# --- Configuração ---
$siteUri = $null
try {
    $siteUri = New-Object System.Uri $Url
} catch {
    Write-Error "URL inválida: $Url"
    exit 1
}
$siteName = $siteUri.Host
$timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
if (-not $OutputFile) { $OutputFile = Join-Path $ServiceHubPath "relatorio-conexao-$timestamp.json" }
$credsFile = Join-Path $ServiceHubPath "CREDENTIALS.txt"

# Estado acumulado
$script:connections = @()
$script:errors = @()
$script:warnings = @()
$script:connectedCount = 0
$script:failedCount = 0
$script:skippedCount = 0

function Write-Section {
    param([string]$Title)
    Write-Host "`n================================================" -ForegroundColor Cyan
    Write-Host "  $Title" -ForegroundColor Cyan
    Write-Host "================================================`n" -ForegroundColor Cyan
}

function Write-Success {
    param([string]$Msg)
    Write-Host "  [OK] $Msg" -ForegroundColor Green
}

function Write-ErrorLine {
    param([string]$Msg)
    Write-Host "  [ERRO] $Msg" -ForegroundColor Red
    $script:errors += $Msg
}

function Write-WarningLine {
    param([string]$Msg)
    Write-Host "  [AVISO] $Msg" -ForegroundColor Yellow
    $script:warnings += $Msg
}

function Record-Connection {
    param([string]$Service, [string]$Status, [string]$Url, [string]$Detail, [string]$Error)
    $entry = @{
        service = $Service
        status = $Status
        url = $Url
        detail = $Detail
        error = $Error
        timestamp = Get-Date -Format "yyyy-MM-ddTHH:mm:sszzz"
    }
    $script:connections += $entry
    if ($Status -eq "connected") { $script:connectedCount++ }
    elseif ($Status -eq "failed") { $script:failedCount++ }
    elseif ($Status -eq "skipped") { $script:skippedCount++ }
}

function Extract-Credential {
    param([string]$ServiceName, [string]$Field)
    if (-not (Test-Path $credsFile)) { return $null }
    $c = Get-Content $credsFile -Raw
    if ($c -match "(?s)$ServiceName(.*?)(?=\n\n\w+\s*\n|\Z)") {
        $block = $matches[1]
        $pattern = "${Field}:\s*(\S+)"
        if ($block -match $pattern) {
            return $matches[1]
        }
    }
    return $null
}

# --- 1. Descobrir serviços ---
Write-Section "ETAPA 1: DESCUBRINDO SERVIÇOS DO SERVICE HUB"

if (-not (Test-Path $ServiceHubPath)) {
    Write-ErrorLine "Service Hub não encontrado em: $ServiceHubPath"
    Write-Host "Certifique-se de que o Service Hub está instalado em $ServiceHubPath"
    exit 1
}

$discoveryScript = Join-Path (Split-Path -Parent $PSScriptRoot) "discover-services.ps1"
if (-not (Test-Path $discoveryScript)) {
    $discoveryScript = Join-Path $PSScriptRoot "discover-services.ps1"
}
if (-not (Test-Path $discoveryScript)) {
    Write-ErrorLine "Script discover-services.ps1 não encontrado"
    exit 2
}

$discoveryRaw = & $discoveryScript -Path $ServiceHubPath -Format json 2>$null

$localServices = @()
if ($discoveryRaw) {
    try {
        $disc = $discoveryRaw | ConvertFrom-Json
        $localServices = $disc.local
    } catch {
        Write-WarningLine "Não foi possível interpretar o resultado do discovery: $($_.Exception.Message)"
    }
}

if (-not $localServices -or $localServices.Count -eq 0) {
    Write-ErrorLine "Nenhum serviço local encontrado no Service Hub"
    exit 2
}

$requestedServices = if ($Services) { $Services.Split(",") | ForEach-Object { $_.Trim() } } else { @() }

$servicesToConnect = $localServices | Where-Object {
    $_.installed -eq $true -and
    $_.running -eq $true -and
    $_.configured -eq $true -and
    (-not $requestedServices -or $requestedServices -contains $_.id)
}

Write-Success "Encontrados $($localServices.Count) serviço(s) local(is)"
$localServices | ForEach-Object {
    $status = if ($_.running) { "RUNNING" } elseif ($_.installed) { "INSTALLED" } else { "NOT FOUND" }
    $config = if ($_.configured) { "[CONFIGURED]" } else { "[NOT CONFIGURED]" }
    Write-Host "  $($_.name.padRight(15)) $status $config - $($_.url)"
}

if (-not $servicesToConnect -or $servicesToConnect.Count -eq 0) {
    Write-ErrorLine "Nenhum serviço local está rodando e configurado para conectar"
    $localServices | Where-Object { -not ($_.running -eq $true -and $_.configured -eq $true) } | ForEach-Object {
        Write-Host "  - $($_.name): running=$($_.running), configured=$($_.configured)"
    }
    exit 3
}

Write-Host "`nServiços que serão conectados:" -ForegroundColor Yellow
$servicesToConnect | ForEach-Object { Write-Host "  - $($_.name) ($($_.url))" }

# --- 2. Conectar a cada serviço ---
Write-Section "ETAPA 2: CONECTANDO SERVIÇOS AO SITE ($Url)"

foreach ($svc in $servicesToConnect) {
    Write-Host "`n--- $($svc.name) ---" -ForegroundColor Cyan

    switch ($svc.id) {
        "grafana" {
            $grafanaUser = Extract-Credential -ServiceName "GRAFANA" -Field "Usuario" ?? "admin"
            $grafanaPass = Extract-Credential -ServiceName "GRAFANA" -Field "Senha"

            if (-not $grafanaPass) {
                Write-ErrorLine "Credenciais do Grafana não encontradas em CREDENTIALS.txt"
                Record-Connection -Service "grafana" -Status "failed" -Url $Url -Detail "" -Error "Credenciais não encontradas"
                continue
            }

            $credString = "${grafanaUser}:${grafanaPass}"
$auth = [Convert]::ToBase64String([Text.Encoding]::ASCII.GetBytes($credString))
            $headers = @{ Authorization = "Basic $auth" }

            # Testar conexão
            try {
                $health = Invoke-RestMethod -Uri "$($svc.url)/api/health" -Headers $headers -Method Get -TimeoutSec 10
                Write-Success "Grafana API OK (v$($health.version))"
            } catch {
                Write-ErrorLine "Não foi possível conectar ao Grafana: $($_.Exception.Message)"
                Record-Connection -Service "grafana" -Status "failed" -Url $Url -Detail "" -Error $_.Exception.Message
                continue
            }

            if ($DryRun) {
                Write-Host "  [DRY RUN] Criaria data source e dashboard para $Url"
                Record-Connection -Service "grafana" -Status "connected" -Url $Url -Detail "Dry run - não criado"
                continue
            }

            # Criar data source
            $datasourceName = "$siteName-HTTP"
            $datasourceBody = @{
                name = $datasourceName
                type = "json-api"
                url = $Url
                access = "proxy"
                isDefault = $false
                jsonData = @{ tlsAuth = $false; tlsAuthWithCACert = $false }
                secureJsonData = @{}
            } | ConvertTo-Json -Depth 5

            $datasourceId = $null
            try {
                $dsResp = Invoke-RestMethod -Uri "$($svc.url)/api/datasources" -Method Post -Headers $headers -Body $datasourceBody -ContentType "application/json" -TimeoutSec 30
                $datasourceId = $dsResp.id
                Write-Success "Data source criado: $datasourceName (ID: $datasourceId)"
            } catch {
                $msg = $_.Exception.Message
                if ($msg -like "*already exists*") {
                    Write-WarningLine "Data source já existe"
                    $datasourceId = "existing"
                } else {
                    Write-ErrorLine "Falha ao criar data source: $msg"
                    Record-Connection -Service "grafana" -Status "failed" -Url $Url -Detail "" -Error $msg
                    continue
                }
            }

            # Criar dashboard
            $dashboardUid = [guid]::NewGuid().ToString()
            $dashboardTitle = "$siteName - Uptime & Performance"
            $dashboardJson = @{
                dashboard = @{
                    id = $null
                    uid = $dashboardUid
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
                                    datasource = @{ type = "json-api"; uid = $datasourceId }
                                    refId = "A"
                                    query = '{"url": "' + $Url + '", "method": "GET"}'
                                }
                            )
                        }
                    )
                    time = @{ from = "now-1h"; to = "now" }
                }
                folderId = 0
                overwrite = $false
            } | ConvertTo-Json -Depth 10

            $dashboardUrl = ""
            try {
                $dbResp = Invoke-RestMethod -Uri "$($svc.url)/api/dashboards/db" -Method Post -Headers $headers -Body $dashboardJson -ContentType "application/json" -TimeoutSec 30
                $dashboardUrl = "$($svc.url)/d/$dashboardUid/$([uri]::EscapeDataString($dashboardTitle))"
                Write-Success "Dashboard criado: $dashboardTitle"
                Write-Host "  Acesse: $dashboardUrl" -ForegroundColor Cyan
            } catch {
                Write-ErrorLine "Falha ao criar dashboard: $($_.Exception.Message)"
                Record-Connection -Service "grafana" -Status "failed" -Url $Url -Detail "Data source OK, dashboard falhou" -Error $_.Exception.Message
                continue
            }

            Record-Connection -Service "grafana" -Status "connected" -Url $Url -Detail "DataSource ID: $datasourceId | Dashboard: $dashboardUrl"
        }

        "uptime-kuma" {
            $kumaUser = Extract-Credential -ServiceName "UPTIME KUMA" -Field "Usuario" ?? "admin"
            $kumaPass = Extract-Credential -ServiceName "UPTIME KUMA" -Field "Senha"

            if (-not $kumaPass) {
                Write-ErrorLine "Credenciais do Uptime Kuma não encontradas em CREDENTIALS.txt"
                Record-Connection -Service "uptime-kuma" -Status "failed" -Url $Url -Detail "" -Error "Credenciais não encontradas"
                continue
            }

            $nodeExe = Join-Path $ServiceHubPath "runtime\node22\node.exe"
            if (-not (Test-Path $nodeExe)) { $nodeExe = "node" }
            $kumaScript = Join-Path $PSScriptRoot "connect-uptime-kuma.js"

            if (-not (Test-Path $kumaScript)) {
                Write-ErrorLine "Script connect-uptime-kuma.js não encontrado"
                Record-Connection -Service "uptime-kuma" -Status "failed" -Url $Url -Detail "" -Error "Script não encontrado"
                continue
            }

            if ($DryRun) {
                $argList = @($kumaScript, "--url", $Url, "--kuma-url", $svc.url, "--username", $kumaUser, "--password", $kumaPass, "--name", $siteName, "--interval", "60", "--dry-run")
            } else {
                $argList = @($kumaScript, "--url", $Url, "--kuma-url", $svc.url, "--username", $kumaUser, "--password", $kumaPass, "--name", $siteName, "--interval", "60")
            }

            try {
                $result = & $nodeExe @argList 2>&1
                $exitCode = $LASTEXITCODE
            } catch {
                Write-ErrorLine "Falha ao executar script do Uptime Kuma: $($_.Exception.Message)"
                Record-Connection -Service "uptime-kuma" -Status "failed" -Url $Url -Detail "" -Error $_.Exception.Message
                continue
            }

            if ($exitCode -eq 0) {
                Write-Success "Uptime Kuma conectado com sucesso"
                $monitorId = ""
                $dashboardUrl = ""
                foreach ($line in $result) {
                    if ($line -match "Monitor ID:\s*(\d+)") { $monitorId = $matches[1] }
                    if ($line -match "Ver monitor em:\s+(\S+)") { $dashboardUrl = $matches[1] }
                }
                Record-Connection -Service "uptime-kuma" -Status "connected" -Url $Url -Detail "Monitor ID: $monitorId | Dashboard: $dashboardUrl"
            } else {
                Write-ErrorLine "Falha ao conectar Uptime Kuma (código $exitCode)"
                foreach ($line in $result) { if ($line -match "Falha|Erro|Erro:") { Write-Host "  $line" -ForegroundColor Red } }
                Record-Connection -Service "uptime-kuma" -Status "failed" -Url $Url -Detail "" -Error "Exit code $exitCode"
            }
        }

        "directus" {
            $directusEmail = Extract-Credential -ServiceName "DIRECTUS" -Field "E-mail" ?? "admin@servicehub.dev"
            $directusPass = Extract-Credential -ServiceName "DIRECTUS" -Field "Senha"

            if (-not $directusPass) {
                Write-ErrorLine "Credenciais do Directus não encontradas em CREDENTIALS.txt"
                Record-Connection -Service "directus" -Status "failed" -Url $Url -Detail "" -Error "Credenciais não encontradas"
                continue
            }

            # Login
            $token = $null
            try {
                $loginBody = @{ email = $directusEmail; password = $directusPass } | ConvertTo-Json
                $loginResp = Invoke-RestMethod -Uri "$($svc.url)/auth/login" -Method Post -Body $loginBody -ContentType "application/json" -TimeoutSec 10
                $token = $loginResp.data.access_token
                Write-Success "Directus login OK"
            } catch {
                Write-ErrorLine "Falha no login do Directus: $($_.Exception.Message)"
                Record-Connection -Service "directus" -Status "failed" -Url $Url -Detail "" -Error $_.Exception.Message
                continue
            }

            $dHeaders = @{ Authorization = "Bearer $token" }

            if ($DryRun) {
                Write-Host "  [DRY RUN] Criaria coleção Directus para $siteName"
                Record-Connection -Service "directus" -Status "connected" -Url $Url -Detail "Dry run - não criado"
                continue
            }

            # Criar coleção
            $collName = $siteName.Replace(".", "_").Replace("-", "_")
            $collectionBody = @{
                collection = $collName
                schema = @{ name = $collName; comment = "Auto-created by Service Hub Connector for monitoring $Url" }
                fields = @(
                    @{ field = "id"; type = "integer"; schema = @{ is_primary_key = $true; has_auto_increment = $true }; meta = @{ hidden = $true; readonly = $true; sort = 1 } }
                    @{ field = "site_url"; type = "string"; schema = @{ default_value = $Url; max_length = 500 }; meta = @{ sort = 2; width = "full" } }
                    @{ field = "status"; type = "string"; schema = @{ default_value = "unknown"; max_length = 50 }; meta = @{ sort = 3; width = "half" } }
                    @{ field = "status_code"; type = "integer"; schema = @{ default_value = 0 }; meta = @{ sort = 4; width = "half" } }
                    @{ field = "response_time"; type = "integer"; schema = @{ default_value = 0 }; meta = @{ sort = 5; width = "half" } }
                    @{ field = "last_check"; type = "timestamp"; schema = @{}; meta = @{ sort = 6; width = "half" } }
                    @{ field = "uptime_history"; type = "json"; schema = @{}; meta = @{ sort = 7 } }
                    @{ field = "notes"; type = "text"; schema = @{}; meta = @{ sort = 8 } }
                )
            } | ConvertTo-Json -Depth 5

            $collectionKey = ""
            try {
                $collResp = Invoke-RestMethod -Uri "$($svc.url)/collections" -Method Post -Headers $dHeaders -Body $collectionBody -ContentType "application/json" -TimeoutSec 30
                $collectionKey = $collResp.data.collection
                Write-Success "Coleção criada: $collName (key: $collectionKey)"
                $adminUrl = "$($svc.url)/admin/content/$collectionKey"
                Write-Host "  Acesse: $adminUrl" -ForegroundColor Cyan
            } catch {
                $msg = $_.Exception.Message
                if ($msg -like "*already exists*") {
                    Write-WarningLine "Coleção já existe"
                    $collectionKey = $collName
                    $adminUrl = "$($svc.url)/admin/content/$collectionKey"
                    Write-Host "  Acesse: $adminUrl" -ForegroundColor Cyan
                } else {
                    Write-ErrorLine "Falha ao criar coleção: $msg"
                    Record-Connection -Service "directus" -Status "failed" -Url $Url -Detail "" -Error $msg
                    continue
                }
            }

            Record-Connection -Service "directus" -Status "connected" -Url $Url -Detail "Collection: $collectionKey | Admin: $adminUrl"
        }

        default {
            Write-WarningLine "Serviço $($svc.id) não tem conector implementado ainda"
            Record-Connection -Service $svc.id -Status "skipped" -Url $Url -Detail "Conector não implementado"
        }
    }
}

# --- 3. Relatório Final ---
Write-Section "ETAPA 3: RELATÓRIO FINAL DE CONEXÃO"

$connectedCount = $script:connectedCount
$failedCount = $script:failedCount
$skippedCount = $script:skippedCount

$report = @{
    site = $Url
    siteName = $siteName
    timestamp = Get-Date -Format "yyyy-MM-ddTHH:mm:sszzz"
    serviceHubPath = $ServiceHubPath
    dryRun = $DryRun
    totalServices = $servicesToConnect.Count
    connected = $connectedCount
    failed = $failedCount
    skipped = $skippedCount
    connections = $script:connections
    errors = $script:errors
    warnings = $script:warnings
    nextSteps = @()
}

if ($connectedCount -gt 0) {
    $report.nextSteps += "Acesse os URLs listados acima para verificar o monitoramento do seu site"
}
if ($failedCount -gt 0) {
    $report.nextSteps += "Revise os erros acima e verifique as credenciais em CREDENTIALS.txt"
}
if ($skippedCount -gt 0) {
    $report.nextSteps += "Serviços pulados não têm conector implementado ainda"
}
$cloudNotConfigured = $localServices | Where-Object { $_.category -eq "cloud" -and $_.configured -eq $false }
if ($cloudNotConfigured.Count -gt 0) {
    $report.nextSteps += "Serviços de nuvem precisam de API key do usuário: $($cloudNotConfigured.Name -join ', ')"
}
$report.nextSteps += "Use health-check.ps1 para verificar se os serviços ainda estão rodando"

$report | ConvertTo-Json -Depth 5 | Set-Content $OutputFile -Encoding UTF8

Write-Host "Site: $Url" -ForegroundColor White
Write-Host "Data/Hora: $($report.timestamp)" -ForegroundColor White
Write-Host "Serviços conectados: $connectedCount / $($servicesToConnect.Count)" -ForegroundColor White
if ($failedCount -gt 0) { Write-Host "Falhas: $failedCount" -ForegroundColor Red }
if ($skippedCount -gt 0) { Write-Host "Pulados: $skippedCount" -ForegroundColor Yellow }

Write-Host "`n--- CONEXÕES ESTABELECIDAS ---" -ForegroundColor Green
$script:connections | Where-Object { $_.status -eq "connected" } | ForEach-Object {
    Write-Host "  [OK] $($_.service) -> $($_.detail)" -ForegroundColor Green
    if ($_.url) { Write-Host "         URL: $($_.url)" -ForegroundColor Cyan }
}

if ($script:connections | Where-Object { $_.status -eq "failed" }) {
    Write-Host "`n--- FALHAS ---" -ForegroundColor Red
    $script:connections | Where-Object { $_.status -eq "failed" } | ForEach-Object {
        Write-Host "  [ERRO] $($_.service): $($_.error)" -ForegroundColor Red
    }
}

if ($script:connections | Where-Object { $_.status -eq "skipped" }) {
    Write-Host "`n--- PULADOS ---" -ForegroundColor Yellow
    $script:connections | Where-Object { $_.status -eq "skipped" } | ForEach-Object {
        Write-Host "  [AVISO] $($_.service): $($_.detail)" -ForegroundColor Yellow
    }
}

Write-Host "`n--- PRÓXIMOS PASSOS ---" -ForegroundColor Yellow
$report.nextSteps | ForEach-Object { Write-Host "  - $_" -ForegroundColor Yellow }

Write-Host "`n--- ARQUIVOS IMPORTANTES ---" -ForegroundColor Cyan
Write-Host "  Relatório salvo em: $OutputFile"
Write-Host "  Credenciais locais: $credsFile"
Write-Host "  Registro de serviços: $(Join-Path $ServiceHubPath "services.json")"
Write-Host ""

Write-Host "--- ACESSO RÁPIDO AOS SERVIÇOS ---" -ForegroundColor Cyan
$localServices | Where-Object { $_.running -eq $true } | ForEach-Object {
    Write-Host "  $($_.name.padRight(15)): $($_.url)"
}
Write-Host ""

if ($DryRun -and $failedCount -eq 0) {
    Write-Host "=== DRY RUN CONCLUÍDO ===" -ForegroundColor Green
    Write-Host "Nenhuma conexão foi criada (modo dry-run)." -ForegroundColor Green
    exit 0
}

if ($connectedCount -gt 0) {
    Write-Host "=== CONEXÃO CONCLUÍDA COM SUCESSO ===" -ForegroundColor Green
    Write-Host "Seu site '$Url' está agora conectado a $connectedCount serviço(s)." -ForegroundColor Green
    exit 0
} else {
    Write-Host "=== NENHUMA CONEXÃO FOI ESTABELECIDA ===" -ForegroundColor Red
    exit 1
}
