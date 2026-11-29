# Abre comando local em janela visível e devolve apenas status sanitizado ao agente.
# Windows-only (PowerShell 7+). Nunca imprime argumentos, senha ou token de sessão.
# Uso: pwsh -NoProfile -ExecutionPolicy Bypass -File .\agent-command-runner.ps1 `
#        -ScriptPath <path> [-ArgumentList @('args nao-secretos')] [-StatusPath <txt>]
#   ou: pwsh ... -OpenUrl 'https://vault.bitwarden.com/#/folders' [-StatusPath <txt>]
# O proprietário digita senha/2FA na janela aberta; o agente lê só o arquivo de status.

param(
    [string] $ScriptPath,
    [string[]] $ArgumentList = @(),
    [string] $StatusPath,
    [string] $OpenUrl
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if ([string]::IsNullOrWhiteSpace($StatusPath)) {
    $StatusPath = Join-Path $env:TEMP 'site-setup-orchestrator\runner.status.txt'
}
$statusDir = Split-Path $StatusPath -Parent
if (-not [string]::IsNullOrWhiteSpace($statusDir) -and -not (Test-Path $statusDir)) {
    New-Item -ItemType Directory -Path $statusDir -Force | Out-Null
}
Remove-Item $StatusPath -Force -ErrorAction SilentlyContinue

function Write-RunnerStatus {
    param([string] $Text)
    [IO.File]::WriteAllText($StatusPath, $Text, (New-Object Text.UTF8Encoding($false)))
    Write-Output $Text
}

try {
    if (-not [string]::IsNullOrWhiteSpace($OpenUrl)) {
        if ($OpenUrl -notmatch '^https?://') { throw 'invalid_url' }
        Start-Process -FilePath $OpenUrl | Out-Null
        Write-RunnerStatus "BROWSER_OPENED url=$OpenUrl"
        return
    }

    if ([string]::IsNullOrWhiteSpace($ScriptPath) -or -not (Test-Path $ScriptPath)) {
        throw 'script_not_found'
    }

    $pwshPath = (Get-Command pwsh -CommandType Application -ErrorAction Stop).Source
    if ($pwshPath -like '*WindowsApps*') {
        $packaged = 'C:\Program Files\WindowsApps\Microsoft.PowerShell_7.7.0.0_x64__8wekyb3d8bbwe\pwsh.exe'
        if (Test-Path $packaged) { $pwshPath = $packaged }
    }
    if (-not (Test-Path $pwshPath)) { throw 'pwsh_not_found' }

    $shim = Join-Path $env:TEMP ('site-setup-orchestrator\runner-' + [guid]::NewGuid().ToString('N') + '.cmd')
    $resolvedScript = (Resolve-Path $ScriptPath).Path
    $line = '"' + $pwshPath + '" -NoProfile -ExecutionPolicy Bypass -NoExit -File "' + $resolvedScript + '"'
    foreach ($arg in @($ArgumentList)) {
        if ($null -ne $arg -and "$arg" -ne '') {
            $line += ' "' + ("$arg" -replace '"', '\"') + '"'
        }
    }
    $shimText = "@echo off`r`n$line`r`n"
    [IO.File]::WriteAllText($shim, $shimText, (New-Object Text.UTF8Encoding($false)))

    $proc = Start-Process -FilePath 'cmd.exe' -ArgumentList @('/c', '"' + $shim + '"') -WindowStyle Normal -PassThru
    Write-RunnerStatus "RUNNER_STARTED pid=$($proc.Id)"
} catch {
    $reason = $_.Exception.Message
    if ($reason -notmatch '^[a-z_]+$') { $reason = 'unexpected' }
    Write-RunnerStatus "RUNNER_BLOCKED reason=$reason"
    exit 1
}
