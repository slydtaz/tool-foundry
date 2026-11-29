# Bitwarden command scripts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tornar oficiais, na skill `site-setup-orchestrator`, os comandos locais que já funcionaram nesta máquina: listar pastas do Bitwarden sem expor sessão, garantir a subpasta por produto com `-Commit` opt-in e rodar comandos em janela visível com saída sanitizada para o agente/browser.

**Architecture:** Três scripts PowerShell 7 em `public/skills/site-setup-orchestrator/scripts/`, publicados via Vite em `dist/`. O agente lê apenas arquivos de status/resultado; senha e `BW_SESSION` ficam no processo local. `tests/static.mjs` é a suíte: gates estáticos mais probes que substituem `bw` e `Start-Process` por funções locais.

**Tech Stack:** PowerShell 7.7 (Windows), Node.js 20+, Vite 5, `tests/static.mjs` (sem framework de teste).

**Spec:** `docs/superpowers/specs/2026-11-29-bitwarden-command-scripts-design.md`

Status: aprovado - revisado por agente principal (big-pickle) em 2026-11-29
Correção de execução (2026-11-29): onde este plano diz `Í`/U+00CD/205, leia `í`/U+00ED/237 — medição com UTF-8 no `bw` provou que a pasta correta já existia e que `9500,161` era mojibake de leitura, não de gravação.
Nota de execução: a política global atualizada em 2026-11-29 exige pedido explícito para commit; os passos de commit dos Tasks 1–4 ficam suspensos e as mudanças permanecem no working tree até novo pedido.

## Global Constraints

- `dry-run` é o padrão; `-Commit` é necessário para qualquer escrita no cofre.
- Nunca pedir, colar, imprimir, logar ou passar por argv senha, 2FA, captcha, `BW_SESSION` ou client secret.
- Nenhum arquivo servido pode conter `BW_SESSION =` ou `process.env.BW_SESSION` (gate existente em `tests/static.mjs`). Use `Set-Item Env:\BW_SESSION -Value ...` e leitura via `$env:BW_SESSION`.
- Nenhum ID de pasta, token ou resposta bruta do `bw` em arquivo servido ou evidência pública.
- Comparação de nomes é ordinal e sensível a Unicode (`[StringComparison]::Ordinal`); mojibake é divergência, não equivalência.
- Codificação de arquivos de saída: UTF-8 sem BOM (`New-Object Text.UTF8Encoding($false)`).
- Versão da skill continua `0.2.0-alpha.1`; produção continua `0.1.0-alpha.1`; sem push/merge/deploy.
- Todo comando de verificação roda `npm run build && npm run test:static` porque `tests/static.mjs` lê `dist/`.

## Review Focus

| Entrada / condição | Comportamento esperado | Onde é fixado |
|---|---|---|
| Nome com acento (`Laudo Rapído`) vindo do MCP com mojibake (`Laudo Rap├¡do`) | Não pode ser tratado como igual; criação usa UTF-8 correto | Task 2, probe de acento |
| `BW_SESSION` ausente e prompt de senha no `stderr` | Prompt permanece visível; token capturado só em variável local | Task 1, probe de unlock |
| `bw list folders` falha ou retorna JSON inválido | Falha fechada: nenhuma criação, status `blocked`/`AUDIT_FAIL` | Task 2, probe de falha |
| Token/senha tentando escapar por stdout, argv ou arquivo de resultado | Nenhum dos três contém o valor; gates detectam | Task 1 e Task 2, probes de vazamento |
| Script ainda não existe no workspace do agente | SKILL.md manda recriar pelo contrato antes de continuar | Task 4, gate de bootstrap |
| Vault web presa no spinner | Runner local é a fonte confiável; browser é apenas fallback de leitura | Task 4, gate de fallback |

---

### Task 1: `bitwarden-list.ps1` — listar pastas sem expor sessão

**Files:**
- Create: `public/skills/site-setup-orchestrator/scripts/bitwarden-list.ps1`
- Modify: `tests/static.mjs` (gates 15f)
- Modify: `public/skills/index.json` (lista de arquivos)
- Test: `tests/static.mjs`

**Interfaces:**
- Consumes: `bw` CLI no PATH; `$env:BW_SESSION` opcional.
- Produces: `bitwarden-list.ps1 -OutputPath <json> -StatusPath <txt>`; JSON `{names: string[], count: number}`; status `AUDIT_OK count=N` ou `AUDIT_FAIL reason=<código>`. `bitwarden-ensure-folders.ps1` consome o JSON.

- [ ] **Step 1: Escrever os testes RED em `tests/static.mjs`**

Adicionar ao array de arquivos obrigatórios: `skills/site-setup-orchestrator/scripts/bitwarden-list.ps1`. Depois, gates com estes nomes e asserções:

- `bitwarden-list.ps1 keeps the unlock prompt visible and never prints the session`
  - o texto contém `bw unlock --raw` **sem** `2>$null` na mesma linha;
  - contém `Set-Item Env:\BW_SESSION -Value`;
  - não contém `$env:BW_SESSION =`;
  - não contém `--session`.
- `bitwarden-list writes folder names only and keeps the token off every surface`
  - probe PowerShell com `function bw` local: `unlock --raw` devolve `PROBE_SESSION_TOKEN` no stdout e `PROMPT_VISIBLE` no stderr via `Write-Error 'PROMPT_VISIBLE' -ErrorAction Continue`; `list folders` devolve JSON com `Sub products Online accounts/Laudo Rap\u00EDdo`;
  - invoca o script com `-OutputPath`/`-StatusPath` em diretório temporário e captura toda a saída;
  - afirma: saída contém `PROMPT_VISIBLE` e `AUDIT_OK`; saída, JSON e status **não** contêm `PROBE_SESSION_TOKEN`; JSON contém o codepoint `205` no nome (`Laudo Rap` + `[char]0x00CD` + `do`), não a sequência `9500,161`; `count=1`.

- [ ] **Step 2: Rodar e confirmar RED**

Run: `npm run build && npm run test:static`
Expected: FAIL com `file missing: .../bitwarden-list.ps1` e os dois gates acima falhando (não erro de sintaxe).

- [ ] **Step 3: Implementar `bitwarden-list.ps1`**

Assinatura: parâmetros `[string]$OutputPath`, `[string]$StatusPath`, ambos opcionais; padrões sob `Join-Path $env:TEMP 'site-setup-orchestrator'`.

Corpo exigido pelo teste (decisões já fixadas):
- criar diretório de saída se faltar; remover arquivos anteriores no início;
- se `$env:BW_SESSION` estiver vazio, `@(bw unlock --raw | ForEach-Object { "$_" -replace "\u001b\[[0-9;?]*[ -/]*[@-~]", '' })`; verificar `$LASTEXITCODE`; escolher a última linha não vazia; aplicar com `Set-Item Env:\BW_SESSION -Value $token.Trim()`;
- `@(bw list folders 2>$null)`; `$LASTEXITCODE -ne 0` → `throw 'list_failed'`; converter JSON; se falhar → `throw 'invalid_json'`;
- gravar JSON e status em UTF-8 sem BOM; `finally` limpa a variável de sessão do processo.

- [ ] **Step 4: Rodar e confirmar GREEN**

Run: `npm run build && npm run test:static`
Expected: os dois gates novos PASS; suíte sem FAIL introduzido por esta task.

- [ ] **Step 5: Commit**

```bash
git add tests/static.mjs public/skills/site-setup-orchestrator/scripts/bitwarden-list.ps1 public/skills/index.json
git commit -m "feat: add sanitized Bitwarden folder listing script"
```

### Task 2: `bitwarden-ensure-folders.ps1` — subpasta por produto com `-Commit`

**Files:**
- Create: `public/skills/site-setup-orchestrator/scripts/bitwarden-ensure-folders.ps1`
- Modify: `tests/static.mjs` (gates 15g)
- Modify: `public/skills/index.json`
- Test: `tests/static.mjs`

**Interfaces:**
- Consumes: `bitwarden-list.ps1 -OutputPath <json> -StatusPath <txt>` (Task 1).
- Produces: `bitwarden-ensure-folders.ps1 -Product <nome> [-Parent 'Sub products Online accounts'] [-Commit] [-StatusPath <txt>]`; status textual `dry-run: pasta não criada`, `já existia`, `presente` ou `blocked reason=<código>`.

- [ ] **Step 1: Escrever os testes RED em `tests/static.mjs`**

Gates e probes:

- `bitwarden-ensure-folders.ps1 defaults to dry-run and compares paths ordinally`
  - texto contém `Sub products Online accounts`, `[StringComparison]::Ordinal`, `-Commit` e `bw create folder`;
  - não contém `-DryRun`.
- `ensure-folders does not create anything without -Commit`
  - probe com stub `bw`: lista vazia; sem `-Commit`; afirma `CALLS=0` e status contém `dry-run`.
- `ensure-folders reuses the exact existing path`
  - stub devolve `Sub products Online accounts/destrava tech`; `-Product 'destrava tech' -Commit`; afirma `CALLS=0` e status contém `já existia`.
- `ensure-folders creates an accented folder through UTF-8 stdin and verifies it`
  - stub captura stdin em `$script:createStdin`; primeira chamada `list folders` devolve `[]`, segunda (após criação) devolve o nome criado;
  - `-Product ('Laudo Rap' + [char]0x00CD + 'do') -Commit`;
  - afirma: `CALLS=1`, `ARGC=0` (zero argumentos extras além dos verbos `create folder`, portanto nenhum nome em argv), stdin decodificado de base64 contém o codepoint `205`, status contém `presente`, e saída não contém o token de unlock.
- `ensure-folders fails closed when listing fails`
  - stub `list folders` com exit 1; `-Commit`; afirma `CALLS=0` e status contém `blocked reason=list_failed`.

- [ ] **Step 2: Rodar e confirmar RED**

Run: `npm run build && npm run test:static`
Expected: os cinco gates falhando por arquivo/comportamento ausente.

- [ ] **Step 3: Implementar `bitwarden-ensure-folders.ps1`**

Assinatura e regras fixadas:
- `-Product` obrigatório (1..200 caracteres, sem quebras de linha), `-Parent` padrão `Sub products Online accounts`;
- caminho completo `$full = "$Parent/$Product"`;
- chamar `& (Join-Path $PSScriptRoot 'bitwarden-list.ps1') -OutputPath $listOut -StatusPath $listStatus`; status `AUDIT_FAIL` → `blocked reason=list_failed`;
- comparação com `[string]::Equals([string]$_.name, $full, [StringComparison]::Ordinal)`;
- existindo → `já existia` (sem `-Commit` também é leitura, sem criação);
- faltando e sem `-Commit` → `dry-run: pasta não criada`;
- faltando com `-Commit` → montar `[ordered]@{ name = $full }`, `ConvertTo-Json -Compress`, `[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes(...))`, enviar por stdin: `$encoded | bw create folder 2>$null`; limpar variáveis; `$LASTEXITCODE -ne 0` → `blocked reason=create_failed`;
- relistar via `bitwarden-list.ps1`; se o nome exato não aparecer → `blocked reason=verify_failed`; senão `presente`;
- escrever status em UTF-8 sem BOM e nunca imprimir JSON, token ou resposta bruta.

- [ ] **Step 4: Rodar e confirmar GREEN**

Run: `npm run build && npm run test:static`
Expected: cinco gates novos PASS; gates da Task 1 continuam PASS.

- [ ] **Step 5: Commit**

```bash
git add tests/static.mjs public/skills/site-setup-orchestrator/scripts/bitwarden-ensure-folders.ps1 public/skills/index.json
git commit -m "feat: ensure Bitwarden product subfolder with UTF-8 dry-run"
```

### Task 3: `agent-command-runner.ps1` — janela visível e saída sanitizada

**Files:**
- Create: `public/skills/site-setup-orchestrator/scripts/agent-command-runner.ps1`
- Modify: `tests/static.mjs` (gates 15h)
- Modify: `public/skills/index.json`
- Test: `tests/static.mjs`

**Interfaces:**
- Consumes: caminho de um script PowerShell local e argumentos opcionais.
- Produces: `agent-command-runner.ps1 -ScriptPath <path> [-ArgumentList <string[]>] [-StatusPath <txt>] [-OpenUrl <url>]`; status `RUNNER_STARTED pid=<id>` ou `BROWSER_OPENED url=<url>` ou `RUNNER_BLOCKED reason=<código>`.

- [ ] **Step 1: Escrever os testes RED em `tests/static.mjs`**

- `agent-command-runner.ps1 uses a visible cmd shim and writes sanitized status`
  - texto contém `Start-Process`, `cmd.exe`, `pwsh.exe`, `-NoExit`, `Export-Clixml` **não** deve aparecer; contém `StatusPath`; não contém `BW_SESSION =`.
- `runner starts a visible window without echoing arguments or secrets`
  - probe com `function Start-Process` local que registra `-FilePath`, `-ArgumentList` e `-WindowStyle` em variáveis de script e devolve um objeto com `Id = 4242`;
  - invoca com `-ScriptPath` apontando para um arquivo temporário e `-ArgumentList @('PROBE_ARG')`;
  - afirma: `FILEPATH=cmd.exe`, `WINDOW=Normal`, shim `.cmd` existe e contém o caminho do `pwsh.exe`, `STATUS=RUNNER_STARTED pid=4242`, e nem o status nem a saída contêm `PROBE_ARG` ou `PROBE_SESSION_TOKEN`.
- `runner -OpenUrl writes a browser-only status`
  - mesma função `Start-Process` stub; invoca `-OpenUrl 'https://vault.bitwarden.com/#/folders'`;
  - afirma `STATUS=BROWSER_OPENED` e `url=https://vault.bitwarden.com/#/folders`.

- [ ] **Step 2: Rodar e confirmar RED**

Run: `npm run build && npm run test:static`
Expected: três gates falhando por arquivo ausente.

- [ ] **Step 3: Implementar `agent-command-runner.ps1`**

Regras fixadas:
- resolver `pwsh.exe` via `Get-Command pwsh` e, se o caminho apontar para `WindowsApps`, usar o executável real do pacote já descoberto nesta máquina quando existir; fallback: caminho de `Get-Command`;
- criar `%TEMP%\site-setup-orchestrator\runner-<guid>.cmd` com `@echo off` e a linha `"<pwsh>" -NoProfile -ExecutionPolicy Bypass -NoExit -File "<script>" <args>`; apenas caminhos e argumentos não-secretos; nunca escrever valor de segredo no shim;
- `Start-Process -FilePath 'cmd.exe' -ArgumentList @('/c', "`"$shim`"") -WindowStyle Normal -PassThru`;
- `-OpenUrl` usa `Start-Process -FilePath $OpenUrl` e grava status `BROWSER_OPENED url=<url>`;
- status em UTF-8 sem BOM; exceções → `RUNNER_BLOCKED reason=<código>` com exit 1.

- [ ] **Step 4: Rodar e confirmar GREEN**

Run: `npm run build && npm run test:static`
Expected: três gates novos PASS; suíte anterior intacta.

- [ ] **Step 5: Commit**

```bash
git add tests/static.mjs public/skills/site-setup-orchestrator/scripts/agent-command-runner.ps1 public/skills/index.json
git commit -m "feat: add visible command runner with sanitized status files"
```

### Task 4: Bootstrap na skill, documentação e evidência

**Files:**
- Modify: `public/skills/site-setup-orchestrator/SKILL.md` (secção “Scripts da skill” e “Bitwarden”)
- Modify: `public/skills/site-setup-orchestrator/references/bitwarden.md`
- Modify: `public/skills/site-setup-orchestrator/CHANGELOG.md`
- Modify: `tests/SITE-SETUP-RESULTS.md`
- Modify: `tests/static.mjs` (gates 15i)

**Interfaces:**
- Consumes: contrato dos três scripts das Tasks 1–3.
- Produces: regra de bootstrap executável pelo agente e ledger com a verificação real.

- [ ] **Step 1: Escrever os testes RED em `tests/static.mjs`**

Gates:
- `SKILL.md bootstraps missing command scripts from their contract`
  - `SKILL.md` contém `bitwarden-list.ps1`, `bitwarden-ensure-folders.ps1`, `agent-command-runner.ps1`, `bootstrap` e `recriar`;
  - contém `Sub products Online accounts/<produto>` (já existente) e a frase de que sessão/senha nunca entram no chat.
- `bitwarden.md documents runner as source of truth and web vault as read-only fallback`
  - contém `bitwarden-list.ps1`, `agent-command-runner.ps1`, `vault.bitwarden.com/#/folders`, `spinner`, `blocked`.
- `public skill manifest lists all three new scripts`
  - `skills/index.json` → entrada `site-setup-orchestrator`.files contém os três caminhos.

- [ ] **Step 2: Rodar e confirmar RED**

Run: `npm run build && npm run test:static`
Expected: três gates falhando.

- [ ] **Step 3: Escrever a documentação mínima**

- `SKILL.md`: ampliar a tabela de scripts com os três comandos, parâmetros e arquivos de saída; acrescentar regra explícita de bootstrap: se o arquivo não existir no workspace, recriá-lo pelo contrato antes de continuar, sem senha/token no chat.
- `references/bitwarden.md`: fluxo `list → ensure → verify`, mojibake como divergência, vault web somente leitura, runner como fonte confiável se a web travar.
- `CHANGELOG.md`: secção `Unreleased` com os três scripts e a correção de encoding, sem bump de versão.
- `tests/SITE-SETUP-RESULTS.md`: linha com data 2026-11-29, método `handoff` + script local, saída `AUDIT_OK count=8`, limitação web vault/mojibake, estado `done` para a leitura e `não executado` para a correção da pasta (até o `-Commit`).

- [ ] **Step 4: Rodar e confirmar GREEN**

Run: `npm run build && npm run test:static`
Expected: `0 FAIL`; registrar a contagem exata no ledger.

- [ ] **Step 5: Commit**

```bash
git add public/skills/site-setup-orchestrator/SKILL.md public/skills/site-setup-orchestrator/references/bitwarden.md public/skills/site-setup-orchestrator/CHANGELOG.md tests/SITE-SETUP-RESULTS.md tests/static.mjs
git commit -m "docs: bootstrap Bitwarden command scripts from the skill contract"
```

### Task 5 (após confirmação do proprietário na janela visível): corrigir a pasta `Laudo Rapído`

**Files:** nenhum arquivo versionado; mutação no cofre do proprietário.

**Interfaces:**
- Consumes: `bitwarden-ensure-folders.ps1 -Product 'Laudo Rap' + [char]0x00CD + 'do' -Commit` (Task 2).
- Produces: status `presente` com verificação por relistagem; a pasta com mojibake permanece para remoção manual do proprietário.

- [ ] **Step 1: Executar o `-Commit` em janela visível via runner, com o proprietário digitando a senha mestre**
- [ ] **Step 2: Ler apenas o arquivo de status e conferir o codepoint `205` na relistagem**
- [ ] **Step 3: Atualizar o ledger com `done` para a pasta correta e `não executado` para a remoção da errada**

Expected: nenhum token, JSON bruto ou ID em chat/arquivo servido; nenhuma mutação sem o status `presente`.
