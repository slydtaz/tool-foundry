# Garante a subpasta por produto no Bitwarden sem duplicatas e sem segredo no modelo.
# Windows-only (PowerShell 7+), bw CLI no PATH. Sem -Commit nada é criado.
# Uso: pwsh -NoProfile -ExecutionPolicy Bypass -File .\bitwarden-ensure-folders.ps1 `
#        -Product '<produto>' [-Parent 'Sub products Online accounts'] [-Commit]
# A leitura é feita por bitwarden-list.ps1; comparação ordinal detecta mojibake.

param(
    [Parameter(Mandatory = $true)][string] $Product,
    [string] $Parent = 'Sub products Online accounts',
    [switch] $Commit,
    [string] $StatusPath
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if ($Product.Length -lt 1 -or $Product.Length -gt 200 -or $Product -match '[\r\n"]') {
    throw 'invalid_product'
}
if ([string]::IsNullOrWhiteSpace($StatusPath)) {
    $StatusPath = Join-Path $env:TEMP 'site-setup-orchestrator\bitwarden-ensure.status.txt'
}
$statusDir = Split-Path $StatusPath -Parent
if (-not [string]::IsNullOrWhiteSpace($statusDir) -and -not (Test-Path $statusDir)) {
    New-Item -ItemType Directory -Path $statusDir -Force | Out-Null
}
Remove-Item $StatusPath -Force -ErrorAction SilentlyContinue

$hadSession = -not [string]::IsNullOrWhiteSpace($env:BW_SESSION)
$listScript = Join-Path $PSScriptRoot 'bitwarden-list.ps1'
$listOut = Join-Path $env:TEMP 'site-setup-orchestrator\bitwarden-ensure-list.json'
$listStatus = Join-Path $env:TEMP 'site-setup-orchestrator\bitwarden-ensure-list.status.txt'
$full = "$Parent/$Product"

function Write-SiteSetupStatus {
    param([string] $Text)
    [IO.File]::WriteAllText($StatusPath, $Text, (New-Object Text.UTF8Encoding($false)))
    Write-Output $Text
}

function Get-SiteSetupFolders {
    & $listScript -OutputPath $listOut -StatusPath $listStatus -KeepSession | Out-Null
    $readStatus = [IO.File]::ReadAllText($listStatus)
    if ($readStatus -like 'AUDIT_FAIL*') { throw 'list_failed' }
    $parsed = [IO.File]::ReadAllText($listOut) | ConvertFrom-Json
    # Sem a vírgula: ela devolveria um array aninhado e quebraria a comparação
    # ordinal quando o cofre tem mais de uma pasta (medido em 2026-11-29).
    return $parsed.names
}

try {
    $names = @(Get-SiteSetupFolders)
    $exact = @($names | Where-Object {
        [string]::Equals([string]$_, $full, [StringComparison]::Ordinal)
    })
    if ($exact.Count -gt 0) {
        Write-SiteSetupStatus 'já existia'
        return
    }

    if (-not $Commit) {
        Write-SiteSetupStatus 'dry-run: pasta não criada'
        return
    }

    # bw create folder recebe JSON base64 por stdin, nunca por argv.
    # \uXXXX mantém o payload ASCII; a decodificação UTF-8 da saída do bw é
    # feita em bitwarden-list.ps1 (medido em 2026-11-29).
    $folderObject = [ordered]@{ name = $full }
    $folderJson = $folderObject | ConvertTo-Json -Compress
    $asciiJson = -join ($folderJson.ToCharArray() | ForEach-Object {
        $code = [int]$_
        if ($code -gt 127) { '\u' + $code.ToString('x4') } else { [string]$_ }
    })
    $encoded = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($asciiJson))
    $folderJson = $null
    $asciiJson = $null
    $encoded | bw create folder 2>$null | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'create_failed' }
    $encoded = $null

    $names = @(Get-SiteSetupFolders)
    $exact = @($names | Where-Object {
        [string]::Equals([string]$_, $full, [StringComparison]::Ordinal)
    })
    if ($exact.Count -eq 0) { throw 'verify_failed' }
    Write-SiteSetupStatus 'presente'
} catch {
    $reason = $_.Exception.Message
    if ($reason -notmatch '^[a-z_]+$') { $reason = 'unexpected' }
    Write-SiteSetupStatus "blocked reason=$reason"
    exit 1
} finally {
    if (-not $hadSession) { Remove-Item Env:\BW_SESSION -ErrorAction SilentlyContinue }
    Remove-Item $listOut, $listStatus -Force -ErrorAction SilentlyContinue
}
