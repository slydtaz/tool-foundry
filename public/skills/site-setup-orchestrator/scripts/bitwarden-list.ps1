# Lista pastas do Bitwarden sem expor senha, token de sessão ou resposta bruta.
# Windows-only (PowerShell 7+), bw CLI no PATH. Somente leitura: nunca chama bw create.
# Uso: pwsh -NoProfile -ExecutionPolicy Bypass -File .\bitwarden-list.ps1 `
#        [-OutputPath <json>] [-StatusPath <txt>]
# O prompt de senha permanece no stderr da janela visível; o token é capturado
# apenas em variável local e nunca é impresso, gravado ou passado por argv.

param(
    [string] $OutputPath,
    [string] $StatusPath,
    [switch] $KeepSession
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

# O bw emite UTF-8; sem isso o PowerShell decodifica com a codepage do console
# (medido: "í" virou "├¡" nesta máquina) e nomes com acento divergem.
$previousOutputEncoding = [Console]::OutputEncoding
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)

$sessionHelper = Join-Path $PSScriptRoot 'bitwarden-session.ps1'
if (-not (Test-Path $sessionHelper)) { throw 'session_helper_missing' }
. $sessionHelper

function Unlock-BitwardenSession {
    # stderr não é redirecionado: o proprietário vê o prompt e digita a senha.
    $lines = @(bw unlock --raw | ForEach-Object { "$_" -replace "\u001b\[[0-9;?]*[ -/]*[@-~]", '' })
    if ($LASTEXITCODE -ne 0) { throw 'unlock_failed' }
    $token = @($lines | Where-Object { $_ -match '\S' } | Select-Object -Last 1)
    if ($token.Count -ne 1 -or [string]::IsNullOrWhiteSpace($token[0])) { throw 'no_session' }
    Set-Item Env:\BW_SESSION -Value $token[0].Trim()
    Set-CachedBitwardenSession
    $token = $null
    $lines = $null
}

if ([string]::IsNullOrWhiteSpace($OutputPath)) {
    $OutputPath = Join-Path $env:TEMP 'site-setup-orchestrator\bitwarden-folders.json'
}
if ([string]::IsNullOrWhiteSpace($StatusPath)) {
    $StatusPath = Join-Path $env:TEMP 'site-setup-orchestrator\bitwarden-folders.status.txt'
}

$outDir = Split-Path $OutputPath -Parent
if (-not [string]::IsNullOrWhiteSpace($outDir) -and -not (Test-Path $outDir)) {
    New-Item -ItemType Directory -Path $outDir -Force | Out-Null
}
Remove-Item $OutputPath, $StatusPath -Force -ErrorAction SilentlyContinue

$sessionFromThisProcess = $false
$fromCache = $false
try {
    if ([string]::IsNullOrWhiteSpace($env:BW_SESSION)) {
        # Cache DPAPI: reutiliza somente o token; a senha mestre nunca é persistida.
        $cached = Get-CachedBitwardenSession
        if (-not [string]::IsNullOrWhiteSpace([string]$cached)) {
            Set-Item Env:\BW_SESSION -Value $cached
            $sessionFromThisProcess = $true
            $fromCache = $true
        }
        $cached = $null
    }
    if ([string]::IsNullOrWhiteSpace($env:BW_SESSION)) {
        Unlock-BitwardenSession
        $sessionFromThisProcess = $true
    }

    $raw = @()
    $retried = $false
    while ($true) {
        $raw = @(bw list folders 2>$null)
        if ($LASTEXITCODE -eq 0) { break }
        if ($fromCache -and -not $retried) {
            # Token revogado: invalida o cache e faz um único unlock visível.
            Clear-CachedBitwardenSession
            Remove-Item Env:\BW_SESSION -ErrorAction SilentlyContinue
            $fromCache = $false
            $retried = $true
            Unlock-BitwardenSession
            continue
        }
        throw 'list_failed'
    }
    try {
        $items = @(($raw -join "`n") | ConvertFrom-Json)
    } catch {
        throw 'invalid_json'
    }

    $names = @($items | ForEach-Object { if ($_ -and $_.name) { [string]$_.name } })
    $payload = @{ names = $names; count = $names.Count } | ConvertTo-Json -Compress -Depth 3
    [IO.File]::WriteAllText($OutputPath, $payload, (New-Object Text.UTF8Encoding($false)))

    $status = "AUDIT_OK count=$($names.Count)"
    [IO.File]::WriteAllText($StatusPath, $status, (New-Object Text.UTF8Encoding($false)))
    Write-Output $status
    $payload = $null
    $raw = $null
    $items = $null
} catch {
    $reason = $_.Exception.Message
    if ($reason -notmatch '^[a-z_]+$') { $reason = 'unexpected' }
    $status = "AUDIT_FAIL reason=$reason"
    [IO.File]::WriteAllText($StatusPath, $status, (New-Object Text.UTF8Encoding($false)))
    Write-Output $status
    exit 1
} finally {
    [Console]::OutputEncoding = $previousOutputEncoding
    # Chamadores com múltiplas etapas (ex.: ensure-folders) precisam da sessão.
    if ($sessionFromThisProcess -and -not $KeepSession) { Remove-Item Env:\BW_SESSION -ErrorAction SilentlyContinue }
}
