# Remove somente as duplicatas criadas pelo agente em 2026-11-29, com aprovacao explicita.
# Windows-only (PowerShell 7+), bw CLI no PATH. Sem -Commit ou -ApprovedByUser nada e apagado.
# Uso: pwsh -NoProfile -File .\bitwarden-delete-duplicates.ps1 -ApprovedByUser -Commit
# Nomes fixos e comparacao ordinal: este script nao serve para exclusao generica.

param(
    [switch] $ApprovedByUser,
    [switch] $Commit,
    [string] $CreatedOn = '2026-11-29',
    [string] $StatusPath
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

if ($CreatedOn -notmatch '^\d{4}-\d{2}-\d{2}$') { throw 'invalid_created_on' }
if ([string]::IsNullOrWhiteSpace($StatusPath)) {
    $StatusPath = Join-Path $env:TEMP 'site-setup-orchestrator\bitwarden-delete.status.txt'
}
$statusDir = Split-Path $StatusPath -Parent
if (-not [string]::IsNullOrWhiteSpace($statusDir) -and -not (Test-Path $statusDir)) {
    New-Item -ItemType Directory -Path $statusDir -Force | Out-Null
}
Remove-Item $StatusPath -Force -ErrorAction SilentlyContinue

# Aviso no topo da saida: nunca texto miudo no fim de relatorio longo.
$notice = 'AVISO: excluindo somente pastas duplicatas criadas pelo agente; nenhuma credencial sera apagada.'
Write-Output $notice

function Write-DeleteStatus {
    param([string] $Text)
    $value = 'AVISO ' + $Text
    [IO.File]::WriteAllText($StatusPath, $value, (New-Object Text.UTF8Encoding($false)))
    Write-Output $value
}

$correct = 'Sub products Online accounts/' + ('Laudo Rap' + [char]0x00ED + 'do')
$wrong = 'Sub products Online accounts/' + ('Laudo Rap' + [char]0x00CD + 'do')
$appliedSession = $false

try {
    $token = $env:BW_SESSION
    if ([string]::IsNullOrWhiteSpace($token)) {
        $helper = Join-Path $PSScriptRoot 'bitwarden-session.ps1'
        . $helper
        $token = Get-CachedBitwardenSession
        if ([string]::IsNullOrWhiteSpace($token)) { throw 'no_session' }
        Set-Item Env:\BW_SESSION -Value $token
        $appliedSession = $true
    }
    $token = $null

    $previous = [Console]::OutputEncoding
    [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
    try {
        $rawFolders = (@(bw list folders 2>$null) -join "`n")
        if ($LASTEXITCODE -ne 0) { throw 'list_failed' }
        $folders = @($rawFolders | ConvertFrom-Json)
        $matches = @($folders | Where-Object {
            $name = [string]$_.name
            [string]::Equals($name, $correct, [StringComparison]::Ordinal) -or
            [string]::Equals($name, $wrong, [StringComparison]::Ordinal)
        })
        # O bw local devolve só name/object/id; quando creationDate existe,
        # o PowerShell 7 converte ISO em DateTime.
        $hasDates = $matches.Count -gt 0 -and
            @($matches | Where-Object { $null -ne $_.PSObject.Properties['creationDate'] }).Count -eq $matches.Count
        if ($hasDates) {
            $matches = @($matches | Where-Object {
                $created = if ($_.creationDate -is [datetime]) {
                    $_.creationDate.ToString('yyyy-MM-dd')
                } else {
                    ([string]$_.creationDate).Substring(0, 10)
                }
                $created -eq $CreatedOn
            })
        }
        $correctMatches = @($matches | Where-Object {
            [string]::Equals([string]$_.name, $correct, [StringComparison]::Ordinal)
        })
        $wrongMatches = @($matches | Where-Object {
            [string]::Equals([string]$_.name, $wrong, [StringComparison]::Ordinal)
        })
        if ($correctMatches.Count -ne 3 -or $wrongMatches.Count -ne 2) { throw 'unexpected_state' }

        # Nenhuma credencial e apagada: qualquer item em pasta-alvo bloqueia.
        foreach ($folder in $matches) {
            $rawItems = (@(bw list items --folderid $folder.id 2>$null) -join "`n")
            if ($LASTEXITCODE -ne 0) { throw 'items_query_failed' }
            $items = @($rawItems | ConvertFrom-Json)
            if ($items.Count -gt 0) { throw 'has_items' }
        }

        # Sem data, a original é a primeira ocorrência correta vista no ledger.
        $keep = if ($hasDates) {
            @($correctMatches | Sort-Object -Property creationDate)[0]
        } else {
            $correctMatches[0]
        }
        $targets = @($matches | Where-Object {
            -not [string]::Equals([string]$_.id, [string]$keep.id, [StringComparison]::Ordinal)
        })
        if ($targets.Count -ne 4) { throw 'unexpected_state' }

        if (-not $Commit) {
            Write-DeleteStatus "DRY_RUN candidates=$($targets.Count) kept=1 items=0"
            return
        }
        if (-not $ApprovedByUser) { throw 'approval_required' }

        foreach ($folder in $targets) {
            bw delete folder $folder.id 2>$null | Out-Null
            if ($LASTEXITCODE -ne 0) { throw 'delete_failed' }
        }
        Write-DeleteStatus "DELETED=$($targets.Count) kept=1"
    } finally {
        [Console]::OutputEncoding = $previous
    }
} catch {
    Write-DeleteStatus ('blocked reason=' + $_.Exception.Message)
} finally {
    if ($appliedSession) { Remove-Item Env:\BW_SESSION -ErrorAction SilentlyContinue }
}
