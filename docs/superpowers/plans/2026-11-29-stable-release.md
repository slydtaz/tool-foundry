# Release estável 0.2.0 — Implementation Plan

Status: aprovado - revisado por agente principal (big-pickle) em 2026-11-29, após leitura do plano e da spec e conferência das três superfícies de versão, do CHANGELOG e dos gates em `tests/static.mjs` contra o código.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publicar no Tool Foundry a `site-setup-orchestrator` `0.2.0` com os scripts já prontos, precedida por um gate de release que falha fechado.

**Architecture:** Três superfícies de versão (`SKILL.md`, `public/catalog/tools.json`, `public/skills/index.json`) passam a declarar `0.2.0`. Um script Node sem dependências, `scripts/release-check.mjs`, valida coerência das superfícies, CHANGELOG, manifesto, `dist/` e ausência de segredo; `npm run release:check` encapsula build + suíte + esse script. gates reais em `tests/static.mjs` cobrem o caminho verde e dois bloqueios. Publicação é commit local → merge em `main` → push → verificação da URL pública.

**Tech Stack:** Node.js 20+, Vite, `tests/static.mjs` com `spawnSync`, GitHub `slydtaz/tool-foundry`, Vercel `tool-foundry` (integração Git em `main`).

**Spec:** `docs/superpowers/specs/2026-11-29-stable-release-design.md`.

## Global Constraints

- Versão estável exata: `0.2.0`; nenhum sufixo `-alpha`/`-beta` nas três superfícies.
- `npm run build && npm run test:static` → `0 FAIL` antes de qualquer push.
- `npm run release:check` → `RELEASE_OK` antes de qualquer push.
- Nenhum segredo em argv, stdout, log, repo ou evidência.
- Specs e plans históricos continuam com `0.2.0-alpha.1`; são registro do que foi decidido na época.
- Rollback: `git revert` do commit de release em `main`; nunca reescrever histórico compartilhado.
- Etapas de commit deste plano são executadas porque o usuário autorizou explicitamente o lançamento; nenhuma outra mudança externa é permitida.

## Review Focus

- Versão pré-release em qualquer superfície: `release-check` deve bloquear com `prerelease_version`, nunca publicar — Task 2.
- Superfícies divergentes (catálogo `0.2.0`, índice `0.2.0-alpha.1`): `version_mismatch` com exit `2` — Task 2.
- CHANGELOG sem seção `## 0.2.0 —`: `changelog_missing` — Task 2.
- Arquivo do manifesto ausente em `public/` ou `dist/`: `manifest_file_missing` — Task 2.
- Evidência com `0 FAIL` mas sem registro do deploy observado: não fechar release como verificado — Task 3.

---

### Task 1: Estabilizar as três superfícies e o CHANGELOG

**Files:**
- Modify: `tests/static.mjs` (`SETUP_TARGET`, corte do CHANGELOG, gate de release)
- Modify: `public/skills/site-setup-orchestrator/SKILL.md`
- Modify: `public/catalog/tools.json`
- Modify: `public/skills/index.json`
- Modify: `public/skills/site-setup-orchestrator/CHANGELOG.md`

**Interfaces:**
- Consumes: `SETUP_TARGET = '0.2.0-alpha.1'` em `tests/static.mjs:328`; `unreleasedDoc` em `tests/static.mjs:1007`; gate em `tests/static.mjs:1653`.
- Produces: `SETUP_TARGET = '0.2.0'`; `releaseDoc` = trecho entre `## 0.2.0 —` e `## 0.2.0-alpha.1`; três superfícies em `0.2.0`.

- [ ] **Step 1: Escrever os testes RED da versão estável**

Trocar `const SETUP_TARGET = '0.2.0-alpha.1';` por `'0.2.0'`. Trocar a definição de `unreleasedDoc` por `const releaseDoc = changelogDoc.slice(changelogDoc.indexOf('## 0.2.0 —'), changelogDoc.indexOf('## 0.2.0-alpha.1'));`. No gate `CHANGELOG Unreleased records the kit without a version bump`, trocar o nome por `CHANGELOG 0.2.0 records the kit as stable`, `unreleasedDoc.includes('kit executável')` por `releaseDoc.includes('kit executável')`, e as duas comparações de versão por `setupSkillDoc.includes('version: 0.2.0')` e `orchestratorEntry?.version === '0.2.0'`.

- [ ] **Step 2: Rodar e confirmar RED**

Run: `npm run build && npm run test:static`
Expected: `FAIL site-setup-orchestrator surfaces agree on 0.2.0` e `FAIL CHANGELOG 0.2.0 records the kit as stable`; nenhum outro FAIL novo.

- [ ] **Step 3: Aplicar a versão estável**

Em `SKILL.md`, trocar `version: 0.2.0-alpha.1` por `version: 0.2.0` e a linha `**Versão:** 0.2.0-alpha.1` por `**Versão:** 0.2.0`. Em `catalog/tools.json`, trocar somente o `version` da entrada `id: site-setup-orchestrator`. Em `skills/index.json`, trocar somente o `version` da entrada `name: site-setup-orchestrator`. Em `CHANGELOG.md`, renomear `## Unreleased` para `## 0.2.0 — 2026-11-29` e substituir a linha `Sem bump de versão; produção continua 0.1.0-alpha.1...` por `Release estável: 0.2.0 publicada no Tool Foundry; os itens ainda não executados são registrados na evidência.`.

- [ ] **Step 4: Rodar e confirmar GREEN**

Run: `npm run build && npm run test:static`
Expected: os dois gates passam; suíte sem `FAIL`.

- [ ] **Step 5: Inspecionar diff**

Run: `git diff -- public/skills/site-setup-orchestrator/SKILL.md public/catalog/tools.json public/skills/index.json public/skills/site-setup-orchestrator/CHANGELOG.md`
Expected: só as quatro superfícies ativas mudaram; specs/plans históricos intactos.

---

### Task 2: Gate de release executável

**Files:**
- Create: `scripts/release-check.mjs`
- Modify: `package.json` (script `release:check`)
- Modify: `tests/static.mjs` (arquivo obrigatório + probes do gate)

**Interfaces:**
- Consumes: versão `0.2.0` das três superfícies; `public/skills/index.json` com `files`.
- Produces: `node scripts/release-check.mjs [--public <dir>] [--dist <dir>]` imprime exatamente uma linha — `RELEASE_OK version=0.2.0 checks=N` ou `RELEASE_BLOCKED reason=<code>` — e sai `0`/`2`. `npm run release:check` executa `npm run build && npm run test:static && node scripts/release-check.mjs`.

- [ ] **Step 1: Escrever os testes RED do gate**

Adicionar `'scripts/release-check.mjs'` à lista de arquivos obrigatórios de `tests/static.mjs` (o caminho é relativo à raiz do repo, não a `dist/`; usar verificação separada com `existsSync(resolve('scripts/release-check.mjs'))`). Definir `runReleaseProbe(files, args = [])`: cria diretório temporário, grava `public/SKILL.md`, `public/catalog/tools.json`, `public/skills/index.json` e `public/skills/site-setup-orchestrator/CHANGELOG.md` a partir de um fixture mínimo, roda `spawnSync(process.execPath, [join(process.cwd(), 'scripts/release-check.mjs'), '--public', '{dir}/public', ...args])`, devolve `{ exit, stdout }`.

Gates:
1. `release check accepts stable coherent surfaces`: fixture com `version: 0.2.0`, catálogo/índice `0.2.0`, CHANGELOG com `## 0.2.0 — 2026-11-29` e manifesto com `files: ['SKILL.md']`; esperar exit `0` e `RELEASE_OK version=0.2.0`.
2. `release check blocks prerelease version`: mesmo fixture com `0.2.0-alpha.1` nas três superfícies; esperar exit `2` e `RELEASE_BLOCKED reason=prerelease_version`.
3. `release check blocks divergent surfaces`: catálogo `0.2.0`, índice `0.2.0-alpha.1`; esperar `version_mismatch`.
4. `release check blocks missing changelog section`: sem `## 0.2.0 —`; esperar `changelog_missing`.
5. `release check on the real tree passes`: rodar o script sem `--public` a partir da raiz; esperar exit `0` e uma única linha `RELEASE_OK version=0.2.0 checks=N`.

- [ ] **Step 2: Rodar e confirmar RED**

Run: `npm run build && npm run test:static`
Expected: `FAIL file missing: scripts/release-check.mjs` e cinco gates RED; suíte sem sintaxe inválida.

- [ ] **Step 3: Implementar `scripts/release-check.mjs`**

Assinatura: `readJson(path)`, `frontmatterVersion(markdown)`, `checkPublic(publicDir)`, `checkDist(distDir)`, `scanSecrets(root)`. Ordem dos checks (a primeira falha encerra com seu código): `version_mismatch` → `prerelease_version` → `changelog_missing` → `manifest_file_missing` → `dist_mismatch` → `secret_like_content`. `--public`/`--dist` são opcionais e relativos ao cwd; ausência de `dist/` é permitida no modo probe. `scanSecrets` usa regex para `ghp_`, `github_pat_`, `sk-<20+>`, `AIza<20+>`, `AKIA<16+>`, `ya29.<20+>` e atribuição `BW_SESSION\s*=` em arquivos `.md/.json/.mjs/.ps1/.html` sob `public/`; nunca imprime o conteúdo encontrado. Contar cada verificação executada em `checks` e imprimir uma linha.

- [ ] **Step 4: Registrar o comando npm**

Em `package.json`, acrescentar `"release:check": "npm run build && npm run test:static && node scripts/release-check.mjs"` ao objeto `scripts`, sem alterar dependências nem versão do pacote.

- [ ] **Step 5: Rodar e confirmar GREEN**

Run: `npm run build && npm run test:static && node scripts/release-check.mjs`
Expected: cinco gates passam; script real imprime `RELEASE_OK version=0.2.0 checks=N`; `0 FAIL`.

- [ ] **Step 6: Inspecionar diff**

Run: `git status --short`
Expected: `scripts/release-check.mjs`, `package.json` e os blocos de teste acrescentados.

---

### Task 3: Evidência, publicação e verificação em produção

**Files:**
- Modify: `tests/SITE-SETUP-RESULTS.md`
- External: commit local, merge em `main`, push, Vercel

**Interfaces:**
- Consumes: `RELEASE_OK` da Task 2; suíte verde; branch `site-setup-orchestrator` 34 commits à frente de `main`.
- Produces: `main` publicada e URLs públicas verificadas com cache-buster.

- [ ] **Step 1: Escrever o gate RED da evidência de release**

Acrescentar em `tests/static.mjs`: `evidenceDoc.includes('0.2.0') && evidenceDoc.includes('RELEASE_OK') && evidenceDoc.includes('deploy')` → `pass('evidence records the stable release gate')`, senão `fail`.

- [ ] **Step 2: Rodar e confirmar RED**

Run: `npm run build && npm run test:static`
Expected: um `FAIL evidence records the stable release gate`.

- [ ] **Step 3: Registrar evidência pré-publicação**

Em `tests/SITE-SETUP-RESULTS.md`, acrescentar seção `2026-11-29 — release estável 0.2.0` com: comando `npm run release:check` e saída `RELEASE_OK version=0.2.0`; estado `não executado` para push/deploy no momento do registro; contra-evidência `blocked` continua `blocked`; sem ID, token ou segredo.

- [ ] **Step 4: Rodar e confirmar GREEN**

Run: `npm run build && npm run test:static && node scripts/release-check.mjs`
Expected: `0 FAIL` e `RELEASE_OK`; gate de evidência passa.

- [ ] **Step 5: Commit local na branch de trabalho**

Use a skill `git-commit` para commitar somente os arquivos destas três tasks com mensagem convencional `release: publish site-setup-orchestrator 0.2.0`. Não incluir arquivos de outras mudanças pré-existentes não relacionadas; conferir `git status --short` antes.

- [ ] **Step 6: Merge em `main` e push**

Run: `git checkout main && git merge --no-ff site-setup-orchestrator -m "release: merge site-setup-orchestrator 0.2.0" && git push origin main`
Expected: merge sem conflitos; push aceito. Se houver conflito, parar e reportar — nunca forçar push.

- [ ] **Step 7: Verificar produção**

Aguardar o deployment da Vercel e conferir, com cache-buster, `https://tool-foundry-seven.vercel.app/skills/site-setup-orchestrator/SKILL.md` e `https://tool-foundry-3s14ednfk-slydtx.vercel.app/skills/site-setup-orchestrator/SKILL.md`: versão `0.2.0`, presença dos cinco scripts novos no `public/skills/index.json` servido e catálogo coerente. Usar também `vercel list tool-foundry --json` (ou MCP equivalente) para confirmar target `production` e SHA do merge. Nunca publicar token ou ID sensível.

- [ ] **Step 8: Fechar evidência e push final**

Atualizar a seção de release com a data/URL observada, SHA curto do merge e contagem final da suíte; trocar o estado de push/deploy para `done`. Commitar `docs: record 0.2.0 production verification` e dar push em `main`. Conferir `git status --short` limpo na branch de publicação.
