# Kit executável e autonomia operacional — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tornar preflight, inventário `SITE`, decisão de adaptador, verificação de efeito e fechamento de ledger em scripts locais verificáveis, com autonomia só para leitura e gates explícitos para mutação.

**Architecture:** Cinco arquivos Node sem dependências em `public/skills/site-setup-orchestrator/scripts/`: um helper de sanitização/I/O e quatro comandos. Nenhum script chama MCP de escrita nem muta serviço externo; cada um grava JSON/Markdown em arquivo e imprime uma linha de status. A tabela `references/adapter-registry.md` continua sendo a fonte autoritativa de rota.

**Tech Stack:** Node.js 20+ (`node:fs`, `node:path`, `node:child_process`, `node:url`, `fetch`), Vite para copiar `public/` → `dist/`, `tests/static.mjs` com `spawnSync`, PowerShell 7+ apenas para os scripts Bitwarden já existentes.

**Spec:** `docs/superpowers/specs/2026-11-29-executable-kit-design.md` (aprovado).

## Global Constraints

- Node.js 20+, sem dependências; PowerShell 7+ continua só para DPAPI/runner no Windows.
- Todo comando imprime **uma** linha: `STATE=<state> OUTPUT=<path>`; quando bloqueado, acrescenta ` REASON=<code>`. Nunca JSON, corpo, token ou ID no stdout.
- Exit `0` quando o arquivo de resultado foi escrito, mesmo com `state: blocked`/`n/d`; exit `2` apenas para invocação inválida, entrada ilegível ou falha de escrita.
- Nenhum segredo em argv, stdout, arquivo de saída, `public/` ou ledger. Use `looksSecret` do helper antes de qualquer saída.
- Paths passados pelo usuário são relativos ao cwd; defaults (`mcp-preflight.mjs`, `adapter-registry.md`) são resolvidos a partir de `import.meta.url`.
- Estados exatos: `done`, `blocked`, `não executado`, `n/d`. `done` agregado é proibido enquanto houver item pendente.
- Versão da skill continua `0.2.0-alpha.1`; produção continua `0.1.0-alpha.1`. Sem bump, commit, push, merge, deploy ou publicação sem pedido explícito.
- Critério final: `npm run build && npm run test:static` → `0 FAIL`.
- Etapas de "Commit" do formato padrão são substituídas por inspeção de diff: o usuário não autorizou commit nesta sessão.

## Review Focus

- Valor com formato de segredo em `--input` ou `--expectations`: deve virar `blocked reason=secret_like_input` sem gravar o valor — teste em Task 1 e Task 3.
- Capacidade fora da tabela autoritativa: deve virar `method: n/d`, `state: blocked`, `reason: capability_not_in_registry`, nunca uma rota inventada — teste em Task 2.
- HTTP 2xx sem marker no corpo: deve ser `blocked reason=marker_absent`, nunca `done` — teste em Task 3.
- Ledger com `done` e `counterEvidence` vazia ou segredo em qualquer célula: deve falhar fechado com exit `2` e sem arquivos de saída — teste em Task 4.
- Execução a partir de outro cwd: defaults de registry/preflight devem resolver pela pasta do script, não pelo diretório atual — teste em Task 2.

---

### Task 1: Helper e `site-inventory`

**Files:**
- Create: `public/skills/site-setup-orchestrator/scripts/site-kit-lib.mjs`
- Create: `public/skills/site-setup-orchestrator/scripts/site-inventory.mjs`
- Modify: `tests/static.mjs` (imports, lista de arquivos obrigatórios, probe helper, gates 1–5 do inventário)

**Interfaces:**
- Consumes: `scripts/mcp-preflight.mjs` existente; `--preflight-file` opcional com o mesmo JSON do preflight.
- Produces: `site-kit-lib.mjs` exporta `ND`, `looksSecret(value) -> boolean`, `readJson(path)`, `writeJson(path, value)`, `resolveDefault(name) -> string`, `parseArgs(argv, allowed) -> object`, `statusLine(state, reason) -> string`. `site-inventory.mjs` produz `{ state, preflight, SITE, sources, reasons, masked, preflightSource }` em `--output`.

- [ ] **Step 1: Preparar o harness de probe em `tests/static.mjs`**

Adicionar `mkdtempSync`, `writeFileSync`, `rmSync` a `node:fs` e `tmpdir` a `node:os`. Definir `runKitProbe(scriptName, args, files = {}) -> { exit, stdout, stderr, output, summary, markdown }`: cria diretório temporário, grava cada `files[nome]`, substitui `{dir}` nos args, roda `spawnSync(process.execPath, [join(root, 'skills/site-setup-orchestrator/scripts', scriptName), ...], { encoding: 'utf8', timeout: 30000 })`, lê `out.json`, `summary.json` e `out.md`, remove o diretório e devolve os resultados como string (`output` etc. valem `null` quando ausente).

Adicionar `scripts/site-kit-lib.mjs` e `scripts/site-inventory.mjs` à lista de arquivos obrigatórios no início de `static.mjs`.

- [ ] **Step 2: Escrever os testes RED do inventário**

Gates (um `pass`/`fail` cada):
1. `inventory fills missing fields with n/d and keeps adsEnabled false`: input com `url`, `repository`, `adsEnabled: true` e preflight `{"host":"opencode","state":"done","servers":[{"name":"github","status":"connected"}]}`; output `state === 'done'`, `SITE.ga4PropertyId === 'n/d'`, `SITE.adsEnabled === false`, `reasons.includes('ads_requires_evidence')`, `sources.ga4PropertyId === 'n/d'`, stdout contém `STATE=done OUTPUT=` e `exit === '0'`.
2. `inventory blocks secret-like input without persisting the value`: `ga4PropertyId: 'AIzaPROBESECRET'`; output `state === 'blocked'`, `reasons.includes('secret_like_input')`, `SITE.ga4PropertyId === 'n/d'`, `JSON.stringify(output).includes('AIzaPROBESECRET') === false`.
3. `inventory rejects unknown field`: input `{"password":"x"}`; `reasons.includes('unknown_input_field')`.
4. `inventory public mode masks real identifiers`: input com `url: 'https://real.example.com'`, `supportEmail: 'real@example.com'`, `adsensePublisherId: 'pub-1234567890'`; `--public`; output contém `https://example.com`, `Suporte@Exemplo.com`, `pub-XXXX`, `masked === true` e não contém `real.example.com`.
5. `inventory converts blocked preflight into a result, not a crash`: `--preflight-file` com `{"host":"opencode","state":"blocked","reason":"opencode CLI not found in PATH","servers":[]}`; `state === 'blocked'`, `reasons.includes('preflight_blocked')`, `exit === '0'`, stdout não contém o texto cru do reason.

- [ ] **Step 3: Rodar e confirmar RED**

Run: `npm run build && npm run test:static`
Expected: `FAIL` nos cinco gates acima, com os arquivos novos ausentes em `dist/`.

- [ ] **Step 4: Implementar `site-kit-lib.mjs`**

`looksSecret(value)`: `true` para prefixos `ghp_`, `github_pat_`, `sk-`, `sk_`, `pk_`, `xox`, `AIza`, `AKIA`, `ASIA`, `ya29.`, `BW_SESSION=`, para strings opacas com 16+ caracteres sem espaços, e para URL com `username`, `password` ou `search`. `parseArgs` aceita só `--chave valor` ou `--flag` (boolean), rejeita chave desconhecida/valor ausente com `throw new Error('invalid_arguments')`. `writeJson` usa UTF-8 sem BOM e `JSON.stringify(value, null, 2) + '\n'`. `statusLine(state, reason)` devolve exatamente uma linha, sem quebras extras.

- [ ] **Step 5: Implementar `site-inventory.mjs`**

Ler `--input`, `--output`, `--preflight-file`, `--public`. Allowlist de campos: `url`, `repository`, `vercelProject`, `gscProperty`, `ga4PropertyId`, `adsensePublisherId`, `gtmContainerId`, `supportEmail`, `adsEnabled`. Campo ausente vira `ND`. `adsEnabled` aceita só booleano, mas o campo gravado é sempre `false`: valor `true` vira `reasons: ['ads_requires_evidence']` e nunca é promovido sem evidência na conta. Validar cada string com `looksSecret` e limite de 200 caracteres; URL precisa ser `http/https` sem userinfo/query. Preflight: com arquivo, ler e marcar `preflightSource: 'arquivo local'`; sem arquivo, rodar `resolveDefault('mcp-preflight.mjs')` via `spawnSync(process.execPath, [path], { encoding: 'utf8', timeout: 15000 })`, converter exit `2` em `preflight_blocked` e nunca repassar stderr. Montar `SITE`, `sources` (`'usuário'` ou `ND`) e `reasons`. Em `--public`, aplicar os placeholders do spec e `masked: true`. Sempre gravar `--output` antes de imprimir status; exit `0`.

- [ ] **Step 6: Rodar e confirmar GREEN**

Run: `npm run build && npm run test:static`
Expected: os cinco gates acima passam; nenhum `FAIL` novo.

- [ ] **Step 7: Inspecionar diff**

Run: `git diff --stat && git status --short`
Expected: só os três arquivos desta task aparecem como novos/modificados.

---

### Task 2: `site-plan` — rota por capacidade

**Files:**
- Create: `public/skills/site-setup-orchestrator/scripts/site-plan.mjs`
- Modify: `tests/static.mjs` (arquivo obrigatório + gates do plano)

**Interfaces:**
- Consumes: `site-kit-lib.mjs` (Task 1); inventário `{ preflight, SITE }` (Task 1); `references/adapter-registry.md` via `--registry` ou `resolveDefault('../references/adapter-registry.md')`.
- Produces: `{ state, capabilities: [{ service, capability, method, reason, risk, approvalRequired, rollback, state }] }` em `--output`. Toda linha tem `state: 'não executado'`.

- [ ] **Step 1: Escrever os testes RED do plano**

Gates:
1. `plan uses mcp for a connected read capability`: capabilities `[{service:'GitHub',capability:'localizar repositório e branch'}]`, preflight com `github: connected`; `capabilities[0].method === 'mcp'`, `risk === 'read'`, `approvalRequired === false`, `state === 'não executado'`.
2. `plan sends needs-auth capability to handoff`: preflight `github: needs authentication`; `method === 'handoff'`, `reason === 'mcp_needs_authentication'`.
3. `plan never marks an external mutation as approved`: capability `'criar ou alterar secret'`; `risk === 'external-mutation'`, `method === 'handoff'`, `approvalRequired === true`.
4. `plan fails closed for unknown capability`: capability inexistente; `method === 'n/d'`, `state === 'blocked'`, `reason === 'capability_not_in_registry'`, agregado `state === 'blocked'`, `exit === '0'`.
5. `plan resolves the default registry from any cwd`: rodar `site-plan` sem `--registry` a partir do diretório temporário do probe; capability conhecida deve ser encontrada (`method !== 'n/d'`) e nenhum erro de `ENOENT` aparecer.

- [ ] **Step 2: Rodar e confirmar RED**

Run: `npm run build && npm run test:static`
Expected: `FAIL` nos cinco gates; nenhum outro gate existente muda.

- [ ] **Step 3: Implementar o parser da tabela autoritativa em `site-plan.mjs`**

Ler `--registry`, dividir em linhas e capturar as seis primeiras células de cada linha `| ... | ... | ... | ... | ... | ... |`; ignorar cabeçalho, linha de separação e linhas sem seis células. Normalizar células removendo `` ` `` e parênteses de ferramentas; extrair o primeiro token entre backticks da coluna MCP (ou `n/d`). Normalizar serviço/capacidade com `trim + whitespace collapse + toLowerCase` para casamento exato nos dois campos.

- [ ] **Step 4: Implementar a decisão de rota**

Para cada capacidade de entrada: sem match ⇒ linha bloqueada do spec. Com match, `risk` vem da coluna `gate` e `approvalRequired = risk !== 'read'`. `method`: `mcp` se a coluna MCP não for `n/d` e o servidor no preflight estiver `connected`; `handoff` se o servidor estiver `needs authentication`; `browser` apenas se o servidor estiver `failed`/`missing`, o fallback for `agent-browser` e o risco for `read` ou `reversible-write`; nos demais casos, `handoff`. Nunca usar `mcp` quando a coluna MCP for `n/d`. `rollback` é `'n/d'` para `read` e uma descrição curta derivada da coluna `gate` para escrita; `reason` é um dos códigos do spec. Agregado `blocked` se qualquer linha tiver `method === 'n/d'`; senão `done`. Gravar saída e imprimir status; exit `0`.

- [ ] **Step 5: Rodar e confirmar GREEN**

Run: `npm run build && npm run test:static`
Expected: cinco gates do plano passam; suíte continua sem `FAIL`.

- [ ] **Step 6: Inspecionar diff**

Run: `git diff --stat && git status --short`
Expected: apenas `site-plan.mjs` e `static.mjs` acrescentados à task anterior.

---

### Task 3: `site-verify` — prova de efeito, não 2xx

**Files:**
- Create: `public/skills/site-setup-orchestrator/scripts/site-verify.mjs`
- Modify: `tests/static.mjs` (arquivo obrigatório, servidor HTTP local de teste, gates de verificação)

**Interfaces:**
- Consumes: `site-kit-lib.mjs` (Task 1); `--expectations <json>` com array top-level de `{ kind, url, marker, method, date, source }`; `--allow-local` para testes.
- Produces: `{ state: 'verified'|'blocked', checks: [{ kind, url, marker, method, date, source, status, reason }] }` em `--output`. `url` é sanitizada para `origin + pathname`.

- [ ] **Step 1: Preparar servidor de teste em `tests/static.mjs`**

Importar `createServer` de `node:http`. Criar uma função `withMarkerServer(handler, fn)` que escuta em `127.0.0.1:0`, chama `fn({ url, close })` e fecha o servidor ao final. Handlers: `200 text/html` com corpo `<main>SITE_SETUP_PROBE_MARKER</main>`, `200 text/html` sem marker, `302` com `Location: /final`.

- [ ] **Step 2: Escrever os testes RED de verificação**

Gates:
1. `verify accepts a real marker in the body`: expectations com marker `SITE_SETUP_PROBE_MARKER`, `method: 'mcp'`, `date: '2026-11-29'`, `source: 'mcp'`; `--allow-local`; `state === 'verified'`, `checks[0].status === 'done'`, `reason === 'marker_found'`.
2. `verify rejects 2xx without marker`: `state === 'blocked'`, `reason === 'marker_absent'`, `exit === '0'`.
3. `verify rejects redirect instead of following it`: `reason === 'redirect_not_followed'`.
4. `verify blocks private host without --allow-local`: sem servidor, `reason === 'local_url_not_allowed'`, nenhuma requisição feita.
5. `verify blocks secret-like URL and never echoes it`: `url: 'https://example.com/?token=AIzaPROBESECRET'`; `reason === 'secret_like_input'`, `JSON.stringify(output).includes('AIzaPROBESECRET') === false` e stdout também não contém o valor.

- [ ] **Step 3: Rodar e confirmar RED**

Run: `npm run build && npm run test:static`
Expected: `FAIL` nos cinco gates de verificação.

- [ ] **Step 4: Implementar `site-verify.mjs`**

Validar cada expectativa: `kind === 'http-marker'`, marker string não vazia (≤200, aprovado por `looksSecret`), `method ∈ {mcp,browser,handoff}`, `date` ISO ou `n/d`, `source` não vazio. URL: `looksSecret` primeiro; depois `new URL`; bloquear userinfo/query; bloquear host privado/loopback/link-local/ULA salvo `--allow-local`. `fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(5000) })`; 3xx ⇒ `redirect_not_followed`, status fora de 200–299 ⇒ `http_not_ok`, `content-type` fora da lista textual ⇒ `non_text_content`, ausência do marker ⇒ `marker_absent`, presença ⇒ `marker_found`. Nunca gravar corpo nem cabeçalho; `reason` e `status` por check; agregado `verified` se todos `done`, senão `blocked`. Gravar saída e imprimir status; exit `0`.

- [ ] **Step 5: Rodar e confirmar GREEN**

Run: `npm run build && npm run test:static`
Expected: cinco gates de verificação passam; suíte sem `FAIL`.

- [ ] **Step 6: Inspecionar diff**

Run: `git diff --stat && git status --short`
Expected: `site-verify.mjs` e blocos de teste adicionados.

---

### Task 4: `site-ledger` — fechamento fail-closed

**Files:**
- Create: `public/skills/site-setup-orchestrator/scripts/site-ledger.mjs`
- Modify: `tests/static.mjs` (arquivo obrigatório + gates de ledger)

**Interfaces:**
- Consumes: `site-kit-lib.mjs` (Task 1); `--rows <json>` com array top-level de linhas; `--output <md>`, `--summary <json>`.
- Produces: Markdown com cabeçalho `| # | serviço | capacidade | classe | source | url | date | method | limitation | counterEvidence | status |` e `{ state, rows, counts: { done, blocked, 'não executado', 'n/d' } }` em `--summary`.

- [ ] **Step 1: Escrever os testes RED do ledger**

Gates:
1. `ledger computes aggregate precedence and counts`: linhas `done`, `blocked`, `não executado`, `n/d`; `summary.state === 'blocked'`, `counts` com 1 cada, markdown contém as quatro linhas e nenhuma célula vazia.
2. `ledger allows done with explicit n/d counterEvidence`: duas linhas `done` com `counterEvidence: 'n/d'`; `summary.state === 'done'`, `counts.done === 2`.
3. `ledger fails closed on done with empty counterEvidence`: `exit === '2'`, `output === null`, `summary === null`, stdout não contém dado da linha.
4. `ledger fails closed on secret in any cell`: linha com `limitation: 'token AIzaPROBESECRET'`; `exit === '2'`, nenhum arquivo gravado, valor ausente no stdout.
5. `ledger keeps n/d aggregate without inventing done`: linhas `done` + `n/d`; `summary.state === 'n/d'`.

- [ ] **Step 2: Rodar e confirmar RED**

Run: `npm run build && npm run test:static`
Expected: `FAIL` nos cinco gates de ledger.

- [ ] **Step 3: Implementar `site-ledger.mjs`**

Exigir todas as chaves: `service`, `capability`, `risk`, `source`, `url`, `date`, `method`, `limitation`, `counterEvidence`, `status`. Rejeitar valor vazio, `—`, `-`, `n/a`, `provavelmente`, `looksSecret` e `|` sem escape; `status ∈ {done,blocked,não executado,n/d}`, `method ∈ {mcp,browser,handoff}`, `source ∈ {mcp,browser,handoff,arquivo local,usuário,n/d}`, `risk ∈ {read,reversible-write,external-mutation,irreversible,n/d}`, `date` ISO ou `n/d`. Qualquer linha inválida ⇒ exit `2` sem gravar arquivos. Escapar `|` como `\|` na saída Markdown. Agregado: `blocked` se houver algum; senão `não executado`; senão `n/d`; senão `done`.

- [ ] **Step 4: Rodar e confirmar GREEN**

Run: `npm run build && npm run test:static`
Expected: cinco gates de ledger passam; `0 FAIL` na suíte.

- [ ] **Step 5: Inspecionar diff**

Run: `git diff --stat && git status --short`
Expected: `site-ledger.mjs` e testes correspondentes.

---

### Task 5: Documentação, manifesto e evidência

**Files:**
- Modify: `public/skills/site-setup-orchestrator/SKILL.md` (tabela de autonomia + linhas novas em "Scripts da skill")
- Modify: `public/skills/site-setup-orchestrator/references/approval-and-evidence.md`
- Modify: `public/skills/site-setup-orchestrator/references/verification.md`
- Modify: `public/skills/site-setup-orchestrator/CHANGELOG.md` (apenas `Unreleased`)
- Modify: `public/skills/index.json`
- Modify: `tests/SITE-SETUP-RESULTS.md`
- Modify: `tests/static.mjs` (gates de documento)

**Interfaces:**
- Consumes: contratos das Tasks 1–4; versão atual `0.2.0-alpha.1`.
- Produces: skill documentada, manifesto público coerente e evidência com o resultado real da suíte.

- [ ] **Step 1: Escrever os testes RED de documento**

Gates:
1. `manifest lists the executable kit`: `orchestratorEntry.files` contém `scripts/site-kit-lib.mjs`, `site-inventory.mjs`, `site-plan.mjs`, `site-verify.mjs`, `site-ledger.mjs`.
2. `SKILL.md states autonomy boundaries`: contém `Livre`, `Só com aprovação`, `Nunca`, os quatro nomes de script e `blocked`.
3. `references explain the executable gates`: `approval-and-evidence.md` contém `site-plan.mjs` e `aprovação por item`; `verification.md` contém `site-verify.mjs` e `2xx`.
4. `CHANGELOG Unreleased records the kit without a version bump`: `unreleasedDoc` contém `kit executável`; frontmatter e `index.json` continuam `0.2.0-alpha.1`.
5. `evidence records the kit result without secrets`: `evidenceDoc` contém `kit executável`, `0 FAIL` e não contém `AIzaPROBESECRET`.

- [ ] **Step 2: Rodar e confirmar RED**

Run: `npm run build && npm run test:static`
Expected: `FAIL` nos cinco gates de documento.

- [ ] **Step 3: Atualizar documentação e manifesto**

Em `SKILL.md`, inserir após "Limites duros" uma tabela com três linhas — `Livre` (preflight, inventory, plan, verify de leitura, ledger), `Só com aprovação` (toda escrita externa, mesmo reversível, aprovação por item), `Nunca` (senha/token/2FA/captcha/pagamento/consentimento/push/deploy/exclusão). Acrescentar as quatro linhas dos scripts em "Scripts da skill" com os flags exatos. Em `approval-and-evidence.md`, acrescentar parágrafo curto: `site-plan.mjs` decide rota mas não aprova; aprovação de plano nunca substitui a do item. Em `verification.md`, acrescentar: `site-verify.mjs` exige marker e nunca aceita 2xx sozinho. Em `CHANGELOG.md`, acrescentar entrada em `Unreleased` sem alterar cabeçalho de versão. Em `index.json`, acrescentar os cinco caminhos ao array `files`.

- [ ] **Step 4: Registrar evidência real**

Em `tests/SITE-SETUP-RESULTS.md`, acrescentar uma linha de tabela com data `2026-11-29`, método `arquivo local`, evidência `kit executável: inventory/plan/verify/ledger`, contra-evidência `blocked continua blocked; nenhuma mutação externa`, estado `done`, e uma frase com a contagem real de `npm run test:static` (`N checks: N PASS, 0 FAIL, 0 WARN`). Não incluir IDs, tokens, senhas ou valores de probe.

- [ ] **Step 5: Rodar verificação final**

Run: `npm run build && npm run test:static`
Expected: `0 FAIL`; contagem impressa igual à registrada na evidência.

- [ ] **Step 6: Inspecionar diff final**

Run: `git status --short && git diff --stat`
Expected: mudanças apenas nos arquivos listados neste plano e nas tasks anteriores; nenhum commit, push, deploy ou publicação.
