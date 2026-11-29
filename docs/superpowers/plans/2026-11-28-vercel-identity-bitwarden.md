# Identidade de produto → Vercel → Bitwarden Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Estender `site-setup-orchestrator` para 0.2.0-alpha.1 com fluxo de conta Vercel pela identidade do produto, transferência com gates, e integração Bitwarden onde o modelo nunca recebe senha.

**Architecture:** A skill continua sendo documentação + scripts locais. O MCP Bitwarden é local-only com allowlist de quatro ferramentas; senha é gerada/gravada por script PowerShell na máquina do usuário. Vercel usa MCP quando autorizado e CLI local como fallback documentado; conta e transferência são `handoff`/aprovação, nunca automação silenciosa.

**Tech Stack:** Markdown/Agent Skills, JSON (catálogo e índice), Node 20+ (`tests/static.mjs`), PowerShell 7+ Windows (`credential-store.ps1`, novo `bitwarden-vault.ps1`), Vercel CLI 66.2.0, `@bitwarden/mcp-server@2026.7.0`, `bw` 2026.11.1.

**Spec:** `docs/superpowers/specs/2026-11-28-vercel-identity-bitwarden-design.md`

## Global Constraints

- Versão alvo nas três superfícies e no changelog: **`0.2.0-alpha.1`**.
- Nunca pedir, imprimir, logar ou passar como argumento de ferramenta senha, 2FA, captcha, `BW_SESSION`, `BW_CLIENT_SECRET` ou token.
- `BW_SESSION` **nunca** aparece em arquivo servido em `public/`; config global do OpenCode não é alterado por este plano.
- Permissões do MCP Bitwarden permanecem: `bitwarden_* = deny`; `unlock`, `status`, `sync`, `create_folder = allow`. `create_item`, `get`, `list`, `generate`, admin → `deny`.
- Conta Vercel alvo: **Hobby gratuita**; plano pago ou payment method → `blocked` até nova aprovação.
- Projeto alvo desta rodada: `laudo-rapido`; `tool-foundry` fica fora. Nenhum ID privado em arquivo público.
- `SITE.adsEnabled` continua `false`; GTM `GTM-WLRH4RGN` intacto.
- `dry-run` é o padrão de todo script mutante.
- Comando de verificação: `npm run build && npm run test:static` → `0 FAIL`.
- Sem deploy, push ou merge neste plano; publicação depende de pedido separado.

## Review Focus

1. **Senha como argumento de ferramenta / parâmetro de script:** se aparecer, exposição ao modelo cloud. Teste: regex que proíbe parâmetro `Password` e exige geração local no novo script.
2. **`BW_SESSION` em arquivo público ou argv:** token vazaria para o site/host. Teste: ausência de `BW_SESSION=` e `process.env.BW_SESSION` em arquivos de `public/`.
3. **Transferência sem aprovação ou sem membro no time destino:** viraria mutação externa invisível. Teste: `references/vercel.md` exige `handoff`, membro e `blocked` quando ausentes.
4. **MCP Vercel com 403 no time `slydtx`:** pode ser confundido com "sem projetos" e gerar `done` falso. Teste: referência exige `authorize_team_access`/CLI fallback e marca estado `blocked`.
5. **Duplicação de projeto/pasta por não consultar:** viola `reuse-before-create`. Teste: `vercel.md` e `bitwarden.md` contêm a regra antes de `create_*`.

---

### Task 1: Invariantes estáticos RED

**Files:**
- Modify: `tests/static.mjs`

**Interfaces:**
- Consumes: estrutura atual do teste (helpers `pass`, `fail`, `read`, `readScript`, `setupRef`, `SETUP_TARGET`).
- Produces: novos gates que falham até Tasks 2–5 existirem; `SETUP_TARGET = '0.2.0-alpha.1'`.

- [ ] **Step 1: Write the failing tests**

Em `tests/static.mjs`, na lista de arquivos obrigatórios (§1, depois da linha de `credential-store.ps1`), adicionar:
```js
  'skills/site-setup-orchestrator/references/bitwarden.md',
  'skills/site-setup-orchestrator/scripts/bitwarden-vault.ps1',
```

Em §15, trocar `const SETUP_TARGET = '0.1.0-alpha.1';` por `const SETUP_TARGET = '0.2.0-alpha.1';` e adicionar markers ao array de `skillSetup`:
```js
  'Identidade de produto',
  'conta Vercel',
  'Bitwarden',
  'senha nunca no modelo',
  'Hobby gratuito',
```

Adicionar nova seção `15e` depois de `15d`, usando `setupRef`, `readScript` e `read`:
```js
const bitwardenRef = setupRef('bitwarden.md');
const vercelRef15e = setupRef('vercel.md');
const supportRef15e = setupRef('support-email.md');
const registryRef15e = setupRef('adapter-registry.md');
const vaultScript = readScript('skills/site-setup-orchestrator/scripts/bitwarden-vault.ps1');

for (const marker of [
  'BW_SESSION',
  'create_item',
  'unlock',
  'senha nunca no modelo',
  'reuse-before-create',
  'dry-run',
]) {
  bitwardenRef.includes(marker)
    ? pass(`references/bitwarden.md contains: ${marker}`)
    : fail(`references/bitwarden.md missing: ${marker}`);
}

for (const marker of [
  'Identidade de produto',
  'Hobby gratuito',
  'reuse-before-create',
  'authorize_team_access',
  'accept_project_transfer_request',
  'blocked',
]) {
  vercelRef15e.includes(marker)
    ? pass(`references/vercel.md contains: ${marker}`)
    : fail(`references/vercel.md missing: ${marker}`);
}

supportRef15e.includes('conta Vercel') && supportRef15e.includes('reuse-before-create')
  ? pass('support-email.md reuses the identity for Vercel')
  : fail('support-email.md reuses the identity for Vercel');

registryRef15e.includes('bitwarden')
  ? pass('adapter-registry.md includes bitwarden adapter')
  : fail('adapter-registry.md includes bitwarden adapter');

const skillDir = join(root, 'skills/site-setup-orchestrator');
const servedFiles = readdirSync(skillDir, { recursive: true })
  .filter((f) => /\.(?:md|json|mjs|ps1)$/.test(f))
  .map((f) => readFileSync(join(skillDir, f), 'utf8'))
  .concat([read('catalog/tools.json'), read('skills/index.json')]);
servedFiles.every((text) => !/\bBW_SESSION\s*=/.test(text))
  ? pass('no served file assigns BW_SESSION')
  : fail('no served file assigns BW_SESSION');

!/\$Password\b|\bpasswordArg\b/i.test(vaultScript) &&
  vaultScript.includes('[System.Security.Cryptography.RandomNumberGenerator]') &&
  vaultScript.includes('$env:BW_SESSION')
  ? pass('bitwarden-vault.ps1 generates locally and has no password parameter')
  : fail('bitwarden-vault.ps1 generates locally and has no password parameter');

vaultScript.includes('-DryRun') && vaultScript.indexOf('-DryRun') < vaultScript.indexOf('bw create item')
  ? pass('bitwarden-vault.ps1 checks dry-run before creating the item')
  : fail('bitwarden-vault.ps1 checks dry-run before creating the item');
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run build && npm run test:static`
Expected: FAIL com `file missing: .../bitwarden.md`, `file missing: .../bitwarden-vault.ps1`, `surfaces agree on 0.2.0-alpha.1` e os markers novos. Confirmar que as falhas são pelos marcadores ausentes, não por erro de sintaxe.

- [ ] **Step 3: Commit the failing tests**

```bash
git add tests/static.mjs
git commit -m "test: pin product-identity Vercel and Bitwarden secret gates"
```

---

### Task 2: Alinhar versão e superfícies públicas

**Files:**
- Modify: `public/skills/site-setup-orchestrator/SKILL.md:1-13`
- Modify: `public/skills/site-setup-orchestrator/CHANGELOG.md:1-20`
- Modify: `public/catalog/tools.json:320-357`
- Modify: `public/skills/index.json:105-125`

**Interfaces:**
- Consumes: `SETUP_TARGET = '0.2.0-alpha.1'` de Task 1.
- Produces: versão `0.2.0-alpha.1` consistente em catalog, índice, SKILL.md e changelog; novo arquivo `references/bitwarden.md` e `scripts/bitwarden-vault.ps1` listados no índice.

- [ ] **Step 1: Verify the new gate is red**

Run: `npm run build && npm run test:static`
Expected: FAIL apenas em `surfaces agree on 0.2.0-alpha.1` e nos arquivos/markers de Task 3–5 (a falha de versão é a que esta task resolve).

- [ ] **Step 2: Update version surfaces**

Trocar `0.1.0-alpha.1` por `0.2.0-alpha.1` em `SKILL.md` (frontmatter `metadata.version` e linha `**Versão:**`), `catalog/tools.json` (`version`) e `skills/index.json` (`version`). Em `CHANGELOG.md`, inserir entrada `## 0.2.0-alpha.1 — 2026-11-28` acima da entrada anterior com: identidade de produto para conta Vercel, transferência com gates Hobby, MCP Bitwarden local com allowlist, script local de senha e novos invariantes. Em `catalog/tools.json`, adicionar `product-identity-vercel` e `bitwarden-vault` a `capabilities` e `bitwarden` a `tags`. Em `skills/index.json`, adicionar `references/bitwarden.md` e `scripts/bitwarden-vault.ps1` ao array `files`.

- [ ] **Step 3: Run test to verify the version gate passes**

Run: `npm run build && npm run test:static`
Expected: `PASS site-setup-orchestrator surfaces agree on 0.2.0-alpha.1`; ainda FAIL nos gates de Task 3–5.

- [ ] **Step 4: Commit**

```bash
git add public/skills/site-setup-orchestrator/SKILL.md public/skills/site-setup-orchestrator/CHANGELOG.md public/catalog/tools.json public/skills/index.json
git commit -m "feat: version site-setup surfaces to 0.2.0-alpha.1"
```

---

### Task 3: Referência Bitwarden

**Files:**
- Create: `public/skills/site-setup-orchestrator/references/bitwarden.md`

**Interfaces:**
- Consumes: contrato de permissões do spec §7.3.
- Produces: documento com markers exigidos por Task 1 e o contrato de `scripts/bitwarden-vault.ps1`.

- [ ] **Step 1: Verify the new gate is red**

Run: `npm run build && npm run test:static`
Expected: FAIL em `references/bitwarden.md contains:` para todos os markers.

- [ ] **Step 2: Write the reference**

Criar o arquivo com, no mínimo:

```markdown
# Bitwarden (MCP local, sem segredo no modelo)

O servidor é `@bitwarden/mcp-server@2026.7.0`, **local-only**. Nunca hospedar,
nunca expor em rede, nunca gravar `BW_SESSION=` em arquivo público.

## Permissões mínimas

`bitwarden_* = deny`; liberar apenas `unlock`, `status`, `sync`, `create_folder`.
`create_item`, `get`, `list`, `generate`, `get_send` e ferramentas de administração
permanecem `deny` porque devolvem ou recebem conteúdo secreto.

## Unlock

`bitwarden.unlock()` abre o diálogo nativo do Windows; a senha mestre não entra
no MCP, no modelo nem no chat. Se o cofre estiver `unauthenticated`, chamar
`status` antes de `unlock`; nunca pedir a senha no chat.

## reuse-before-create

Antes de `create_folder`, conferir se a pasta já existe. Reutilizar; não criar
duplicata. O mesmo vale para projeto Vercel (`reuse-before-create` em `vercel.md`).

## Gravação de item

Modelo pode gravar e-mail, URL, título e notas **não-secretas**. A senha é gerada
por `scripts/bitwarden-vault.ps1` na máquina do usuário; o modelo recebe apenas
`presente`, `já existia` ou `falhou`. **senha nunca no modelo** — se um plano
pedir `create_item` com valor de senha como argumento, parar e marcar `blocked`.

## dry-run

`bitwarden-vault.ps1 -DryRun` não chama `bw create`; apenas informa a ação
pretendida. O padrão é `dry-run`; `-DryRun:$false` exige aprovação explícita.

## Evidência

Registrar data, provedor, pasta/título (não-secretos), método e estado. Nunca
registrar valor de senha, token de sessão ou resposta completa do `bw`.
```

- [ ] **Step 3: Run test to verify it passes**

Run: `npm run build && npm run test:static`
Expected: todos os `references/bitwarden.md contains:` passam; permanecem falhas de script e das outras references.

- [ ] **Step 4: Commit**

```bash
git add public/skills/site-setup-orchestrator/references/bitwarden.md
git commit -m "docs: add local Bitwarden adapter rules"
```

---

### Task 4: Script local de gravação no cofre

**Files:**
- Create: `public/skills/site-setup-orchestrator/scripts/bitwarden-vault.ps1`

**Interfaces:**
- Consumes: `references/bitwarden.md` (Task 3).
- Produces: `Set-SiteSetupBitwardenCredential -Title <string> -Username <string> -Url <string> -Folder <string> [-Generate] [-DryRun]`; retorna estado textual sem segredo.

- [ ] **Step 1: Verify the new gate is red**

Run: `npm run build && npm run test:static`
Expected: FAIL em `file missing: .../bitwarden-vault.ps1` e nos três gates do script em §15e.

- [ ] **Step 2: Implement the script**

Assinatura e comportamento:

```powershell
function Set-SiteSetupBitwardenCredential {
    [CmdletBinding()]
    param(
        [Parameter(Mandatory = $true)][string] $Title,
        [Parameter(Mandatory = $true)][string] $Username,
        [Parameter(Mandatory = $true)][string] $Url,
        [Parameter(Mandatory = $true)][string] $Folder,
        [switch] $Generate,
        [switch] $DryRun
    )
}
```

- Ler `$env:BW_SESSION` do ambiente; se vazio, `throw 'BW_SESSION ausente; desbloqueie o cofre e tente novamente.'` — nunca parâmetro, nunca `Read-Host` de senha mestre.
- Validar `[string]` de `Title`, `Username`, `Url`, `Folder` com regex que proíba quebra de linha e aspas duplas; `Url` deve começar com `https://`.
- Gerar senha localmente apenas quando `-Generate`: preencher bytes com `[System.Security.Cryptography.RandomNumberGenerator]::Create()` e charset alfanumérico + símbolos; converter para string; limpar array de bytes ao final.
- Montar JSON do item com `ConvertTo-Json` (type `1`, `login.username`, `login.password`, `name`, `login.uris[0].value`). Nunca imprimir o JSON.
- `-DryRun`: retornar `'dry-run: nenhum item criado'` **antes** de qualquer `bw create`.
- Fora de dry-run: `bw create folder` (se ausente) e `bw create item` com JSON via stdin; precisar de `bw` no PATH; não usar `--password` nem `Write-Host` do valor; retornar `'presente'`.
- Não usar `Write-Output` do valor da senha em nenhum caminho; `Write-Verbose` apenas com título/pasta.

- [ ] **Step 3: Run test to verify it passes**

Run: `npm run build && npm run test:static`
Expected: gates de arquivo e script passam; permanecem apenas falhas de `vercel.md`, `support-email.md`, `adapter-registry.md` e markers do SKILL.md.

- [ ] **Step 4: Commit**

```bash
git add public/skills/site-setup-orchestrator/scripts/bitwarden-vault.ps1
git commit -m "feat: add local Bitwarden item writer without secret in model"
```

---

### Task 5: Fluxo Vercel/identidade no corpo da skill

**Files:**
- Modify: `public/skills/site-setup-orchestrator/SKILL.md`
- Modify: `public/skills/site-setup-orchestrator/references/vercel.md`
- Modify: `public/skills/site-setup-orchestrator/references/support-email.md`
- Modify: `public/skills/site-setup-orchestrator/references/adapter-registry.md`

**Interfaces:**
- Consumes: markers de Task 1; contrato de `bitwarden.md` (Task 3) e do script (Task 4).
- Produces: skill com fluxo completo e todos os gates verdes.

- [ ] **Step 1: Verify the new gates are red**

Run: `npm run build && npm run test:static`
Expected: FAIL em `references/vercel.md contains:`, `support-email.md reuses...`, `adapter-registry.md includes bitwarden` e markers do `SKILL.md`.

- [ ] **Step 2: Document the Vercel flow**

Em `references/vercel.md`, acrescentar secção com:

```markdown
## Identidade de produto e conta Vercel

Quando o proprietário pedir, a conta Vercel é criada com a identidade de suporte
do produto, por `handoff` na página da Vercel. **reuse-before-create**: conferir
se já existe conta/projeto utilizável antes de criar. Conta **Hobby gratuita**;
plano pago, payment method ou cobrança => `blocked` até aprovação explícita.

## Transferência de projeto

Transferir exige owner na origem e membro no time destino. Iniciar no dashboard
ou via REST; aceitar com `accept_project_transfer_request` somente com código
real. Verificar `teamId` com `get_project` após a transferência. Sem membro,
sem aprovação ou sem rollback conhecido => `blocked`.

## MCP indisponível no escopo

`list_projects` pode responder `403` com `scope` e `teamId`. Nesse caso, usar
`authorize_team_access` (link para o proprietário) ou fallback de CLI local
com escopo explícito. `403` nunca significa "sem projetos" e nunca vira `done`.
```

- [ ] **Step 3: Update support e-mail and registry**

Em `references/support-email.md`, acrescentar: a conta de suporte pode ser reutilizada como identidade da **conta Vercel** mediante pedido explícito; `reuse-before-create` antes de criar outra conta; verificação de e-mail é `handoff`, sem código no chat. Em `references/adapter-registry.md`, adicionar linha `Bitwarden | leitura/escrita de cofre local | MCP local com allowlist | script local `bitwarden-vault.ps1` | diálogo nativo para unlock | sem senha no modelo`. Manter as duas linhas Vercel existentes intactas (gate 15d).

- [ ] **Step 4: Update SKILL.md body**

Acrescentar ao fluxo e às regras: secção `Identidade de produto` com criação de conta Vercel por handoff, Hobby gratuito e transferência com aprovação; referência ao adaptador `Bitwarden` e à regra **senha nunca no modelo**; menção de que `403` do MCP Vercel exige `authorize_team_access` ou CLI fallback. Não alterar `SITE.adsEnabled`, `GTM-WLRH4RGN`, precedência de estado nem markers antigos.

- [ ] **Step 5: Run full verification**

Run: `npm run build && npm run test:static`
Expected: `0 FAIL`, `0 WARN` nos gates novos; contagem total maior que 134.

- [ ] **Step 6: Commit**

```bash
git add public/skills/site-setup-orchestrator/SKILL.md public/skills/site-setup-orchestrator/references/vercel.md public/skills/site-setup-orchestrator/references/support-email.md public/skills/site-setup-orchestrator/references/adapter-registry.md
git commit -m "docs: add product identity Vercel flow and secret boundary"
```

---

### Task 6: Evidência, revisão e fechamento

**Files:**
- Modify: `tests/SITE-SETUP-RESULTS.md`

**Interfaces:**
- Consumes: saída verde de Task 5.
- Produces: ledger do ciclo com evidências e estado honesto; branch pronta para revisão.

- [ ] **Step 1: Run the full suite and capture counts**

Run: `npm run build && npm run test:static`
Expected: saída com `PASS` para todos os gates e `0 FAIL`.

- [ ] **Step 2: Write the evidence ledger**

Em `tests/SITE-SETUP-RESULTS.md`, acrescentar secção datada `2026-11-28 — 0.2.0-alpha.1` com: comando e contagem PASS/FAIL; fonte dos documentos oficiais Bitwarden MCP e Vercel transfer; `opencode mcp list → ✓ bitwarden connected`; `bitwarden.status → unauthenticated`; `vercel project list → laudo-rapido`; contra-evidência `403 scope slydtx`; estados `não executado` para criação de conta, transferência real e gravação real de item; rollback = backup do `opencode.json` e remoção da entrada adicionada.

- [ ] **Step 3: Review the diff**

Run: `git diff --stat origin/main...HEAD` e `git status --short`
Expected: apenas arquivos das Tasks 1–6; nenhum `.env`, token, ID privado ou segredo.

- [ ] **Step 4: Commit**

```bash
git add tests/SITE-SETUP-RESULTS.md
git commit -m "docs: record 0.2.0-alpha.1 verification and pending actions"
```

- [ ] **Step 5: Handoff**

No relatório final, declarar explicitamente: conta Vercel, transferência e gravação real no cofre continuam `não executado`; publicação/deploy não feitos neste plano.
