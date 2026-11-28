# Site Setup Orchestrator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publicar a skill `site-setup-orchestrator` no tool-foundry, com MCP como método principal, browser/handoff para ações humanas, scripts locais seguros e evidência verificável.

**Architecture:** SKILL.md define o fluxo e os gates; `references/` detalha adaptadores e protocolos; `scripts/` implementa preflight MCP, verificação de webhook e cofre DPAPI no Windows; catálogo/índice/homepage são atualizados no mesmo padrão das skills existentes; build, testes estáticos, deploy Vercel e verificação HTTP fecham a publicação.

**Tech Stack:** Agent Skills frontmatter, Markdown, Node.js ESM, PowerShell 7, Vite, Vercel CLI, Git.

**Spec:** `docs/superpowers/specs/2026-11-27-site-setup-orchestrator-design.md`

## Global Constraints

- Versão alvo: `0.1.0-alpha.1`.
- Nome da skill: `site-setup-orchestrator`.
- Repo autorizado: `slydtaz/tool-foundry`. Produção: `https://tool-foundry-seven.vercel.app/`.
- Nenhum segredo no chat, Git, `public/`, log ou evidência; usar valores de exemplo (`GA4_PROPERTY_ID`, `pub-XXXX`, `GTM-XXXX`, `Suporte@Exemplo.com`).
- `SITE.adsEnabled` permanece `false` até aprovação real de AdSense.
- Ações humanas (login, captcha, 2FA, pagamento, senha) usam `handoff`; o agente nunca resolve nem pede no chat.
- Dry-run é o padrão em scripts de mutação.
- Make: `reuse-before-create` — inventariar conexões autorizadas antes de chamar `connection_create`; nunca criar duplicada.
- Make: manter inventário de contas com `connectionId`, rótulo, e-mail visível, escopo, estado e origem; sem senha/token.
- MCPs críticos (identidade, e-mail, webhooks, deploy, escrita) exigem conta principal + `secondary account` documentada como fallback.
- `dist/` é gerado; nunca editar diretamente.
- `npm run test:static` deve terminar com `0 FAIL`.
- Commits convencionais; push/deploy apenas no repo/projeto autorizados.

## Review Focus

- MCP listado mas sem permissão real → preflight distingue `connected`/`needs authentication`/`failed`/`missing`; teste em Task 2 verifica os quatro estados no script.
- Senha digitada no chat ou passada em argv → `credential-store.ps1` exige `Read-Host -AsSecureString`; teste em Task 5 falha se houver parâmetro de senha.
- Webhook 2xx sem processamento real → contrato exige evidência do Make + correlation id; teste em Task 4 verifica o marker no reference e o `--dry-run` do script.
- Conta Make secundária: `reuse-before-create`, handoff na página do Make, inventário sem segredo; teste em Task 4 verifica os markers em `references/make.md`.
- Deploy automático sobrescreve config manual → reference de Vercel exige checar commit/branch e markers no ar; teste em Task 3 verifica os markers.
- AdSense ativado por inferência → SKILL.md traz gate explícito; teste em Task 2 verifica a string `SITE.adsEnabled`.

---

### Task 1: Testes estáticos da nova skill (RED)

**Files:**
- Modify: `tests/static.mjs`
- Test: `npm run test:static`

**Interfaces:**
- Consumes: convenção existente de `pass/fail` e leitura de `dist`.
- Produces: checks que exigem os arquivos e markers da skill antes da implementação.

- [ ] **Step 1: Adicionar ao array de arquivos obrigatórios**

Incluir em `requiredFiles`: `skills/site-setup-orchestrator/SKILL.md`, `CHANGELOG.md`, os 11 arquivos de `references/` e os 3 de `scripts/` do spec.

- [ ] **Step 2: Adicionar checks de markers do SKILL.md**

```js
for (const marker of [
  'MCP primeiro',
  'handoff',
  'n/d',
  'SITE.adsEnabled',
  'dry-run',
  'untrusted',
]) {
  skillSetup.includes(marker) ? pass(...) : fail(...);
}
```

- [ ] **Step 3: Adicionar check de versão entre superfícies**

Localizar entry por `id === 'site-setup-orchestrator'` em `tools.json` e por `name` em `index.json`; exigir ambas iguais a `0.1.0-alpha.1` e presentes no `SKILL.md`.

- [ ] **Step 4: Adicionar check de ausência de identificadores reais**

Reusar o regex de `clientIds` existente e exigir que nenhum arquivo público contenha `565763914`, `pub-1903855512494155`, `GTM-WLRH4RGN` ou `macedoartur1250@gmail.com`.

- [ ] **Step 5: Rodar o teste e confirmar RED**

Run: `npm run build && npm run test:static`  
Expected: FAIL com `file missing: skills/site-setup-orchestrator/...`.

- [ ] **Step 6: Commit do teste**

```bash
git add tests/static.mjs
git commit -m "test: require site-setup-orchestrator package"
```

### Task 2: SKILL.md e CHANGELOG

**Files:**
- Create: `public/skills/site-setup-orchestrator/SKILL.md`
- Create: `public/skills/site-setup-orchestrator/CHANGELOG.md`

**Interfaces:**
- Consumes: markers da Task 1; design spec.
- Produces: contrato `adapter(service, capability) -> mcp | browser | handoff`, ledger de evidência e gates de aprovação.

- [ ] **Step 1: Escrever frontmatter e escopo**

Incluir `name`, `description`, `license: MIT`, `compatibility`, `metadata.version: 0.1.0-alpha.1`, `opencode/autoinvoke: true`. Descrição deve dizer explicitamente “MCP first with browser/handoff fallback”.

- [ ] **Step 2: Escrever o fluxo de 10 etapas do spec**

Cada etapa com entrada, ação, saída verificável e estado (`done`/`blocked`/`não executado`/`n/d`).

- [ ] **Step 3: Escrever regras de decisão do adaptador**

Texto literal: `MCP primeiro`, `handoff`, `untrusted`. Regra: MCP conectado → MCP; browser seguro → `snapshot → act → verify`; login/captcha/2FA/pagamento/senha → handoff; mutação externa → aprovação. Incluir os literais `reuse-before-create` e `secondary account` para contas Make e MCPs críticos, sem segredo no chat.

- [ ] **Step 3a: Estender checks estáticos**

Em `tests/static.mjs`, exigir que `SKILL.md` também contenha `reuse-before-create` e `secondary account`.

- [ ] **Step 4: Escrever gates de segredo e AdSense**

Texto literal: `SITE.adsEnabled`, `dry-run`. Proibir segredo no chat/repo e exigir aprovação real de AdSense.

- [ ] **Step 5: Escrever CHANGELOG**

Registrar `0.1.0-alpha.1` com data `2026-11-27` e escopo inicial.

- [ ] **Step 6: Rodar build e teste parcial**

Run: `npm run build && npm run test:static`  
Expected: FAIL restante apenas por arquivos de references/scripts/catálogo ainda ausentes.

- [ ] **Step 7: Commit**

```bash
git add public/skills/site-setup-orchestrator/SKILL.md public/skills/site-setup-orchestrator/CHANGELOG.md
git commit -m "feat: add site-setup-orchestrator core skill"
```

### Task 3: References de governança e adaptadores

**Files:**
- Create: `public/skills/site-setup-orchestrator/references/adapter-registry.md`
- Create: `public/skills/site-setup-orchestrator/references/approval-and-evidence.md`
- Create: `public/skills/site-setup-orchestrator/references/browser-handoff.md`
- Create: `public/skills/site-setup-orchestrator/references/google-cloud-oauth.md`
- Create: `public/skills/site-setup-orchestrator/references/github.md`
- Create: `public/skills/site-setup-orchestrator/references/vercel.md`

**Interfaces:**
- Consumes: contrato da Task 2.
- Produces: tabela `serviço | capacidade | MCP | fallback | gate | evidência` e formato de ledger.

- [ ] **Step 1: adapter-registry.md**

Tabela com GitHub, Vercel, GCP IAM/API keys/Resource Manager, Search Console, AdSense, Make, e-mail. Coluna `MCP` usa nomes reais dos adaptadores (`github`, `vercel`, `gcp-iam`, `gcp-apikeys`, `gcp-resourcemanager`, `search-console`, `make`). Coluna `fallback` usa `agent-browser` ou `handoff`.

- [ ] **Step 2: approval-and-evidence.md**

Definir classes `read`, `reversible-write`, `external-mutation`, `irreversible`. Template de ledger com `source`, `url`, `date`, `method`, `limitation`, `counterEvidence`, `status`. Exigir `n/d` para desconhecido.

- [ ] **Step 3: browser-handoff.md**

Protocolo: `snapshot → identify blocked control → handoff → wait → snapshot → verify`. Proibir pedido de senha/2FA/captcha no chat; nunca tentar resolver captcha.

- [ ] **Step 4: google-cloud-oauth.md**

Diferenciar criação de OAuth client (browser) de uso de IAM/API keys (MCP). Exigir scopes mínimos e secret em `credential-store.ps1`, nunca em `opencode.json` em texto claro.

- [ ] **Step 5: github.md e vercel.md**

GitHub: checar repo/branch/PR, secrets via MCP, push só com aprovação. Vercel: checar `git` do deployment, env vars, `vercel deploy`, `vercel promote`, e confirmar markers no ar (`GTM-XXXX`, sitemap, versão da skill/publicação do site).

- [ ] **Step 6: Commit**

```bash
git add public/skills/site-setup-orchestrator/references/
git commit -m "docs: add setup adapters and governance references"
```

### Task 4: References de Search Console, AdSense, Make e e-mail

**Files:**
- Create: `public/skills/site-setup-orchestrator/references/search-console-adsense.md`
- Create: `public/skills/site-setup-orchestrator/references/make.md`
- Create: `public/skills/site-setup-orchestrator/references/support-email.md`
- Create: `public/skills/site-setup-orchestrator/references/webhook-contract.md`
- Create: `public/skills/site-setup-orchestrator/references/verification.md`

**Interfaces:**
- Consumes: ledger da Task 3.
- Produces: critérios de “pronto” para indexação, webhooks e e-mail.

- [ ] **Step 1: search-console-adsense.md**

Leitura primeiro: propriedade, sitemap, inspeção de URL, cobertura. AdSense: verificar status real; manter `SITE.adsEnabled: false` até aprovação; nunca inferir aprovação de script ou page.

- [ ] **Step 2: make.md**

`reuse-before-create`: antes de `connection_create`, consultar `environment_get`, `custom_app_connection_list` e `scenario_list`/`scenario_get`; reutilizar `connectionId` existente. Medição real em 2026-11-27: `custom_app_connection_list({appName:"google-email"})` retornou `[]` enquanto `scenario_get` listou uma conexão `google-email` em uso; portanto `scenario_get` é a fonte de verdade para conexões usadas por cenários e a limitação deve ser registrada no ledger. Inventário por app/team com `connectionId`, rótulo, e-mail visível, escopos (quando reportados), estado e origem da descoberta — nunca senha/token. Se precisar de nova conta, chamar `connection_create` com `teamId`, `apps` e `name` claro (ex.: `Suporte — MCP crítico`); abrir o `url` retornado via handoff (credenciais digitadas na página do Make), guardar `requestId` e confirmar com `connection_get` (`status`, `connectionId`, `grantedScopes`). MCPs críticos (identidade, e-mail, webhooks, deploy, escrita) exigem conta principal + `secondary account` documentada. Criar/rodar cenário via MCP `make`; se `needs authentication`, handoff. Exigir evidência do cenário com `correlationId`.

- [ ] **Step 3: support-email.md**

Criação de Gmail é handoff. Credencial vai para DPAPI via script local. Validar envio e recebimento com assunto contendo `correlationId`. Usar apenas `Suporte@Exemplo.com` como exemplo público.

- [ ] **Step 4: webhook-contract.md**

Payload JSON com `event`, `correlationId`, `timestamp`, `source`. Assinatura HMAC SHA-256 no header `X-SiteSetup-Signature`. Idempotência por `correlationId`. Critério de pronto: 2xx **e** evidência do cenário processando o mesmo `correlationId`.

- [ ] **Step 5: verification.md**

Checklist final por serviço: evidência, URL/data/método, contra-evidência e rollback. `não executado` nunca vira `aprovado`.

- [ ] **Step 6: Adicionar checks estáticos da conta secundária**

Em `tests/static.mjs`, exigir que `references/make.md` contenha `reuse-before-create`, `custom_app_connection_list`, `connection_create`, `connection_get`, `secondary account` e uma instrução de que credenciais são digitadas na página do Make, não no chat.

- [ ] **Step 7: Commit**

```bash
git add public/skills/site-setup-orchestrator/references/ tests/static.mjs
git commit -m "docs: add indexation, webhook and support email contracts"
```

### Task 5: Scripts locais

**Files:**
- Create: `public/skills/site-setup-orchestrator/scripts/mcp-preflight.mjs`
- Create: `public/skills/site-setup-orchestrator/scripts/webhook-verify.mjs`
- Create: `public/skills/site-setup-orchestrator/scripts/credential-store.ps1`
- Test: `npm run test:static`

**Interfaces:**
- Consumes: `webhook-contract.md`, `browser-handoff.md`.
- Produces: `node mcp-preflight.mjs` → JSON de status; `node webhook-verify.mjs --dry-run` → JSON com `sent:false`; `credential-store.ps1` → funções `Set/Get/Remove-SiteSetupCredential`.

- [ ] **Step 1: mcp-preflight.mjs**

Se `opencode mcp list` estiver disponível, executar e classificar cada linha em `connected`, `needs authentication`, `failed`, `missing`. Nunca imprimir tokens. Se não houver CLI, imprimir `{host:"unknown", servers:[]}` com exit 0.

- [ ] **Step 2: webhook-verify.mjs**

Ler `WEBHOOK_URL` e `WEBHOOK_SECRET` de `process.env`. A codificação do valor de `X-SiteSetup-Signature` é `n/d` até o receptor real ser confirmado: exigir `SIGNATURE_FORMAT` como `hex` ou `sha256=hex` para envio real; sem isso, `--dry-run` imprime `signatureEncoding: "n/d"` e assinatura **mascarada**, sem `fetch`. Modo normal envia POST, imprime status e tempo; nunca imprime o secret. Exigir flag `--i-understand-this-sends-data` para envio real. Um 2xx nunca marca `done`.

- [ ] **Step 3: credential-store.ps1**

Usar `[System.Security.Cryptography.ProtectedData]::Protect` com `DataProtectionScope.CurrentUser`, salvar em `$env:LOCALAPPDATA\site-setup-orchestrator\<target>.bin`, com ACL restrita ao usuário atual. `Set` usa `Read-Host -AsSecureString`; nenhum parâmetro `Password`. `Get` retorna SecureString; `Remove` apaga o arquivo.

- [ ] **Step 4: Testes estáticos dos scripts**

Em `tests/static.mjs`, exigir: `opencode mcp list` no preflight; `sent:false`, `--dry-run`, `SIGNATURE_FORMAT` e `n/d` no webhook script; `Read-Host -AsSecureString` e ausência de `param(` com `Password` no PowerShell.

- [ ] **Step 5: Rodar teste**

Run: `npm run build && npm run test:static`  
Expected: FAIL restante apenas por catálogo/índice/homepage.

- [ ] **Step 6: Commit**

```bash
git add public/skills/site-setup-orchestrator/scripts tests/static.mjs
git commit -m "feat: add safe preflight, webhook and credential scripts"
```

### Task 6: Catálogo, índice e superfícies públicas

**Files:**
- Modify: `public/catalog/tools.json`
- Modify: `public/skills/index.json`
- Modify: `public/README.md`
- Modify: `index.html`
- Modify: `DEPLOYMENT.md`

**Interfaces:**
- Consumes: arquivos da skill e versão alvo.
- Produces: descoberta via catálogo HTTP e documentação de deploy coerente.

- [ ] **Step 1: Adicionar entrada em tools.json**

`id: site-setup-orchestrator`, `version: 0.1.0-alpha.1`, `status: alpha`, `sourceUrl: /skills/site-setup-orchestrator/SKILL.md`, ecosystem `OpenCode`, capabilities/tags derivados do spec (incluir `make-connection-inventory` e `secondary-account`), `security.secretsInChat: false`, `permissions.externalChanges` exige aprovação, `tests` com estado honesto (`static`: `executado em Task 6; revisão em Task 7`; behavioral: `não executado`).

- [ ] **Step 2: Adicionar entrada em index.json**

`name: site-setup-orchestrator`, `version: 0.1.0-alpha.1`, `files` com exatamente os arquivos criados nas Tasks 2–5.

- [ ] **Step 3: Atualizar README e homepage**

Adicionar seção curta com ID, versão, source e comando `@site-setup-orchestrator`; no `index.html`, acrescentar link no footer para o SKILL.md da nova skill.

- [ ] **Step 4: Atualizar DEPLOYMENT.md**

Trocar “a skill” por “as skills” e listar as duas superfícies versionadas, mantendo o fluxo de deploy existente.

- [ ] **Step 5: Rodar build e teste completo**

Run: `npm run build && npm run test:static`  
Expected: PASS com 0 FAIL.

- [ ] **Step 6: Commit**

```bash
git add public/catalog/tools.json public/skills/index.json public/README.md index.html DEPLOYMENT.md tests/static.mjs
git commit -m "feat: publish site-setup-orchestrator in the catalog"
```

### Task 7: Revisão por subagentes e correções

**Files:**
- Modify: qualquer arquivo da skill apontado pela revisão.
- Test: `npm run test:static`

**Interfaces:**
- Consumes: pacote completo da Task 6.
- Produces: lista de achados com severidade e correções aplicadas ou marcadas como `não executado`.

- [ ] **Step 1: Subagent de segurança**

Prompt: revisar vazamento de segredo, argv, DPAPI, prompt injection via MCP/browser, gates de AdSense e se o inventário de contas Make contém apenas `connectionId`, rótulo, e-mail visível, escopos, estado e origem — nunca senha/token. Somente leitura; devolver achados com arquivo/linha.

- [ ] **Step 2: Subagent de conteúdo**

Prompt: checar se a skill promete mais do que entrega, se `handoff` está claro e se `n/d`/`não executado` são usados corretamente. Somente leitura.

- [ ] **Step 3: Subagent de operação**

Prompt: checar exequibilidade dos comandos Vercel/GitHub/Make/GCP, ausência de comandos inventados, consistência com MCPs instalados e se `reuse-before-create` usa ferramentas Make reais (`environment_get`, `custom_app_connection_list`, `scenario_list`/`scenario_get`, `connection_create`, `connection_get`) sem prometer capacidade inexistente. Somente leitura.

- [ ] **Step 4: Aplicar correções mínimas**

Para cada achado `high`, editar o arquivo correspondente e acrescentar/extender check em `tests/static.mjs`. Achados `low` viram `knownIssues` no catálogo, não silêncio.

- [ ] **Step 5: Revalidar**

Run: `npm run build && npm run test:static`  
Expected: PASS com 0 FAIL.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "fix: address skill review findings"
```

### Task 8: Deploy, verificação e push

**Files:**
- Modify: nenhum (publicação).
- Test: HTTP em produção.

**Interfaces:**
- Consumes: Task 7 com testes verdes.
- Produces: skill disponível em produção e repo atualizado.

- [ ] **Step 1: Preview Vercel**

Run: `vercel deploy --yes` no repo `tool-foundry`. Registrar URL retornada.

- [ ] **Step 2: Testar preview**

Verificar HTTP 200 em `/`, `/skills/`, `/skills/site-setup-orchestrator/SKILL.md`, `/catalog/tools.json`, `/skills/index.json`; confirmar `0.1.0-alpha.1` nos JSONs.

- [ ] **Step 3: Promover**

Run: `vercel promote <preview-url> --yes`.

- [ ] **Step 4: Verificar produção com cache-buster**

GET em `https://tool-foundry-seven.vercel.app/skills/site-setup-orchestrator/SKILL.md?v=<timestamp>` e nos JSONs; conferir versão e ausência de identificadores reais.

- [ ] **Step 5: Push**

Run: `git push origin HEAD:main`.

- [ ] **Step 6: Registrar evidência**

Atualizar `tests/TEST-RESULTS.md` ou criar `tests/SITE-SETUP-RESULTS.md` com data, comandos, URLs, status e rollback. Nunca incluir segredos.

- [ ] **Step 7: Commit final se necessário**

```bash
git add -A
git commit -m "docs: record site-setup-orchestrator release evidence"
git push origin HEAD:main
```
