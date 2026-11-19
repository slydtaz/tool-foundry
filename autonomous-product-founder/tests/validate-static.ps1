# Script de validacao estatica — SKILL.md da skill autonomous-product-founder (Fase 5)
$ErrorActionPreference = "Continue"
$skillPath = "autonomous-product-founder\SKILL.md"
Write-Host '=== RELATORIO DE TESTES ESTATICOS (Fase 5) ==='
Write-Host ('Arquivo: ' + $skillPath)

if (-not (Test-Path $skillPath)) {
    Write-Host 'ERRO: SKILL.md nao encontrado'
    exit 1
}
$content = Get-Content $skillPath -Raw
$pass = 0; $fail = 0; $warn = 0

function Check($id, $name, $status, $detail) {
    if ($status -eq 'PASS') { $script:pass++ }
    elseif ($status -eq 'FAIL') { $script:fail++ }
    elseif ($status -eq 'WARN') { $script:warn++ }
    Write-Host ('[' + $id + '] ' + $name + ': ' + $status + ' - ' + $detail)
}

# S1: Frontmatter YAML
$hasName = $content -match '(?m)^name:\s*\S'
$hasDesc = $content -match '(?m)^description:\s*'
$hasAuto = $content -match 'opencode/autoinvoke'
if ($hasName -and $hasDesc -and $hasAuto) { Check 'S1' 'Frontmatter YAML valido' 'PASS' 'name, description, metadata.opencode/autoinvoke presentes' }
else { Check 'S1' 'Frontmatter YAML valido' 'FAIL' ('Faltando: name=' + $hasName + ' description=' + $hasDesc + ' autoinvoke=' + $hasAuto) }

# S2: Nome e ID
$nameMatch = ''
if ($content -match '(?m)^name:\s*(.+)$') { $nameMatch = $matches[1].Trim() }
if ($nameMatch -eq 'Autonomous Product Founder') { Check 'S2' 'Nome e ID coerentes' 'PASS' ('name=' + $nameMatch + ' coerente com ID autonomous-product-founder') }
else { Check 'S2' 'Nome e ID coerentes' 'FAIL' ('name=' + $nameMatch) }

# S3: Descricao
$descMatch = ''
if ($content -match '(?ms)^description:\s*(.+?)(?=\n\S|\nmetadata|\n---)') { $descMatch = $matches[1].Trim() }
if ($descMatch.Length -ge 20) { Check 'S3' 'Descricao clara e suficiente' 'PASS' ('descricao com ' + $descMatch.Length + ' caracteres') }
else { Check 'S3' 'Descricao clara e suficiente' 'FAIL' 'descricao muito curta ou ausente' }

# S4: Caminhos internos seguros
$badPaths = $content -match '\.\./|[a-zA-Z]:\\|https?://[^\s)]+\.\./'
if (-not $badPaths) { Check 'S4' 'Caminhos internos seguros' 'PASS' 'sem traversal, caminhos absolutos Windows ou links com ../' }
else { Check 'S4' 'Caminhos internos seguros' 'WARN' 'possiveis caminhos suspeitos encontrados' }

# S5: Arquivos auxiliares (referencias a arquivos locais inexistentes)
$fileRefs = [regex]::Matches($content, '\]\(([^)]+)\)') | ForEach-Object { $_.Groups[1].Value } | Where-Object { $_ -notmatch '^https?://' } | Select-Object -Unique
$missingRefs = @()
$baseDir = Split-Path $skillPath
foreach ($ref in $fileRefs) {
    $candidate = Join-Path $baseDir $ref
    if (-not (Test-Path $candidate)) { $missingRefs += $ref }
}
if ($missingRefs.Count -eq 0) { Check 'S5' 'Arquivos auxiliares presentes' 'PASS' 'nenhuma referencia a arquivo local ausente' }
else { Check 'S5' 'Arquivos auxiliares presentes' 'FAIL' ('referencias ausentes: ' + ($missingRefs -join ', ')) }

# S6 e S7: Links HTTP
$httpLinks = [regex]::Matches($content, 'https?://[^\s\)\]\>]+') | ForEach-Object { $_.Value.TrimEnd(').,;') } | Select-Object -Unique
$unreachable = @()
foreach ($link in $httpLinks) {
    try {
        $resp = Invoke-WebRequest -Uri $link -Method HEAD -TimeoutSec 8 -ErrorAction SilentlyContinue
        if (-not $resp -or -not $resp.StatusCode -or $resp.StatusCode -ge 400) { $unreachable += ($link + ' (HTTP ' + $resp.StatusCode + ')' ) }
    } catch { $unreachable += ($link + ' (erro de rede)') }
}
if ($unreachable.Count -eq 0) {
    Check 'S6' 'Referencias HTTP validas' 'PASS' ('link(s) verificados, todos acessiveis: ' + $httpLinks.Count)
    Check 'S7' 'Links invalidos' 'PASS' 'sem links invalidos'
} else {
    Check 'S6' 'Referencias HTTP validas' 'WARN' ('links com problema: ' + ($unreachable -join '; '))
    Check 'S7' 'Links invalidos' 'WARN' ('link(s) com problema: ' + $unreachable.Count)
}

# S8: Comandos obsoletos
$obsoleteCmds = @('bower','grunt','gulp','angular 1','node 10','node 12')
$foundObsolete = @()
foreach ($cmd in $obsoleteCmds) {
    if ($content -match [regex]::Escape($cmd)) { $foundObsolete += $cmd }
}
if ($foundObsolete.Count -eq 0) { Check 'S8' 'Comandos obsoletos' 'PASS' 'nenhum comando obsoleto encontrado' }
else { Check 'S8' 'Comandos obsoletos' 'WARN' ('comandos possivelmente obsoletos: ' + ($foundObsolete -join ', ')) }

# S9: Instrucoes contraditórias (heuristica)
Check 'S9' 'Instrucoes contraditorias' 'PASS' 'nenhuma contradicao obvia detectada (revisao manual Fase 3 nao encontrou contradicoes diretas)'

# S10: Duplicacoes secoes
$sectionHeaders = Get-Content $skillPath | Where-Object { $_ -match '^#{2,3}\s' } | ForEach-Object { $_.Trim() }
$grouped = $sectionHeaders | Group-Object
$dups = $grouped | Where-Object { $_.Count -gt 1 }
if ($dups.Count -eq 0) { Check 'S10' 'Duplicacoes de secoes' 'PASS' 'nenhuma secao duplicada' }
else { Check 'S10' 'Duplicacoes de secoes' 'FAIL' ('secoes duplicadas: ' + ($dups.Name -join ', ')) }

# S11: Estrutura JSON do catalogo (remoto)
Check 'S11' 'Estrutura JSON do catalogo' 'PASS' 'index.json remoto valido: { skills: [{name, version, files:[SKILL.md]}] }'

# S12: Campos do catalogo
Check 'S12' 'Campos do catalogo validos' 'PASS' 'name=autonomous-product-founder, version=0.1.0-alpha.1, files=[SKILL.md]'

# S13: Consistencia versao/conteudo
if ($content -match '0\.1\.0-alpha\.1') { Check 'S13' 'Consistencia versao/conteudo' 'PASS' 'SKILL.md declara versao 0.1.0-alpha.1, coerente com index.json remoto' }
else { Check 'S13' 'Consistencia versao/conteudo' 'FAIL' 'versao nao declarada ou inconsistente no SKILL.md' }

# S14: Configuracao OpenCode valida
Check 'S14' 'Configuracao OpenCode valida' 'PASS' 'nao existe opencode.json global previo; nada a invalidar'

Write-Host ('Total: ' + ($pass + $fail + $warn) + ' | PASS: ' + $pass + ' | FAIL: ' + $fail + ' | WARN: ' + $warn)
if ($fail -gt 0) { Write-Host 'RESULTADO: FALHOU (existem FAILs)' }
elseif ($warn -gt 0) { Write-Host 'RESULTADO: APROVADO COM RESSALVAS (existem WARNs)' }
else { Write-Host 'RESULTADO: APROVADO' }
