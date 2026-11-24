# Validacao estatica complementar do SKILL.md (Fase 5)
# O harness canonico e tests/static.mjs; este script e um smoke test legivel.
$ErrorActionPreference = 'Stop'
$skillPath = Join-Path $PSScriptRoot '..\SKILL.md'
if (-not (Test-Path $skillPath)) { Write-Host 'ERRO: SKILL.md nao encontrado'; exit 1 }

$content = Get-Content $skillPath -Raw
$pass = 0; $fail = 0; $warn = 0
function Check($id, $name, $status, $detail) {
    if ($status -eq 'PASS') { $script:pass++ }
    elseif ($status -eq 'FAIL') { $script:fail++ }
    elseif ($status -eq 'WARN') { $script:warn++ }
    Write-Host ('[' + $id + '] ' + $name + ': ' + $status + ' - ' + $detail)
}

# S1: frontmatter
$hasName = $content -match '(?m)^name:\s*autonomous-product-founder\s*$'
$hasDesc = $content -match '(?m)^description:\s*\S'
$hasVersion = $content -match '(?m)^  version:\s*(\S+)'
$version = if ($hasVersion) { $matches[1] } else { '' }
if ($hasName -and $hasDesc -and $hasVersion) {
    Check 'S1' 'Frontmatter valido' 'PASS' "name, description e version=$version"
} else { Check 'S1' 'Frontmatter valido' 'FAIL' "name=$hasName description=$hasDesc version=$version" }

# S2: versao igual a do catalogo publico
$catalogPath = Join-Path $PSScriptRoot '..\..\public\catalog\tools.json'
if (Test-Path $catalogPath) {
    $catalog = Get-Content $catalogPath -Raw | ConvertFrom-Json
    $catalogVersion = $catalog.tools[0].version
    if ($version -eq $catalogVersion) {
        Check 'S2' 'Versao SKILL = catalogo' 'PASS' $version
    } else { Check 'S2' 'Versao SKILL = catalogo' 'FAIL' "$version != $catalogVersion" }
} else { Check 'S2' 'Versao SKILL = catalogo' 'WARN' 'catalogo local ausente' }

# S3: links relativos resolvem
$baseDir = Split-Path $skillPath
$refs = [regex]::Matches($content, '\]\(([^)]+)\)') | ForEach-Object { $_.Groups[1].Value } |
    Where-Object { $_ -notmatch '^https?://' -and $_ -notmatch '^#' } | Select-Object -Unique
$missing = @()
foreach ($ref in $refs) {
    if (-not (Test-Path (Join-Path $baseDir ($ref -replace '#.*$', '')))) { $missing += $ref }
}
if ($missing.Count -eq 0) { Check 'S3' 'Links relativos' 'PASS' "$($refs.Count) verificados" }
else { Check 'S3' 'Links relativos' 'FAIL' ($missing -join ', ') }

# S4: textos obsoletos
$stale = @('Fase 4.3', 'Fase 5.2', 'avisos,canonical', '565763914', 'pub-1903855512494155', 'GTM-WLRH4RGN')
$found = @($stale | Where-Object { $content -match [regex]::Escape($_) })
if ($found.Count -eq 0) { Check 'S4' 'Textos obsoletos' 'PASS' 'nenhum encontrado' }
else { Check 'S4' 'Textos obsoletos' 'FAIL' ($found -join ', ') }

# S5: modulos obrigatorios
foreach ($module in @('skill-router-by-area.md', 'platform-install.md', 'real-data-ingestion.md', 'adaptive-decisioning.md')) {
    $modulePath = Join-Path $baseDir "references\$module"
    if (Test-Path $modulePath) { Check "S5-$module" 'Modulo presente' 'PASS' $module }
    else { Check "S5-$module" 'Modulo presente' 'FAIL' $module }
}

Write-Host ('Total: ' + ($pass + $fail + $warn) + ' | PASS: ' + $pass + ' | FAIL: ' + $fail + ' | WARN: ' + $warn)
if ($fail -gt 0) { Write-Host 'RESULTADO: REPROVADO'; exit 1 }
if ($warn -gt 0) { Write-Host 'RESULTADO: APROVADO COM RESSALVAS'; exit 0 }
Write-Host 'RESULTADO: APROVADO'
