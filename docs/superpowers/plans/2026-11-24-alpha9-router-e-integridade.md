# Alpha.9 — Router por área e integridade da distribuição

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tornar a skill realmente multip plataforma, com mapa de skills por área fundado em fontes verificadas, e corrigir os achados da revisão que levaram a alpha.8 a REPROVADA.

**Architecture:** Dois módulos novos (`skill-router-by-area.md`, `platform-install.md`) referenciados sob demanda pelo `SKILL.md`; endurecimento do harness estático e dos documentos de teste; sincronização das quatro cópias e publicação no catálogo Vercel existente.

**Tech Stack:** Markdown, Node.js 22+, `npx skills`, Vercel CLI, PowerShell.

**Spec:** `docs/superpowers/specs/2026-11-24-skill-router-multiplataforma-design.md`

## Global Constraints

- Versão alvo em todas as superfícies: `0.1.0-alpha.9`.
- `npx skills check` não existe; agentes válidos: `claude-code`, `cursor`, `codex`, `github-copilot`, `opencode`.
- `test:static` deve propagar exit code; proibido `2>/dev/null` e `|| echo` nesse script.
- Nenhuma instalação de skill, push, domínio, cobrança ou mudança de ads/GTM.
- Contagens de instalações só com fonte e data; caso contrário `n/d`.

## Review Focus

- Input: pedido de "stack por área" → saída com fonte, data e gate, sem instalar tudo; teste: marcadores no router + teste de pressão.
- Input: plataforma diferente de OpenCode → comandos válidos e paths corretos; teste: script estático rejeita `copilot` inválido e exige `github-copilot`.
- Input: falha no teste → exit code não mascarado; teste: `npm run test:static` com FAIL artificial.
- Input: versão divergente entre superfícies → FAIL explícito; teste: comparação SKILL/catálogo/índice/homepage/README.
- Input: referência inexistente citada no Markdown → FAIL explícito; teste: resolução de links relativos nos `.md`.

---

### Task 1 — Harness de teste honesto

**Files:** Modify `package.json`, `tests/static.mjs`

- [ ] **Step 1:** adicionar checagem em `tests/static.mjs` que falha se `scripts.test:static` contiver `2>/dev/null` ou `|| echo`.
- [ ] **Step 2:** rodar `npm run build && npm run test:static`; confirmar FAIL com mensagem do harness.
- [ ] **Step 3:** trocar o script para `node tests/static.mjs` e remover `lint` com `|| true`.
- [ ] **Step 4:** rodar novamente; confirmar 0 FAIL e exit 0.
- [ ] **Step 5:** commit `fix: stop masking static test failures`.

### Task 2 — Módulos novos e roteador

**Files:** Create `autonomous-product-founder/references/skill-router-by-area.md`, `autonomous-product-founder/references/platform-install.md`; Modify `autonomous-product-founder/SKILL.md`

- [ ] **Step 1:** escrever teste estático RED exigindo os dois arquivos, os marcadores `Router de skills por área`, `Ferramentas gratuitas de leitura`, `Instalação por plataforma` e a ausência de `Fase 4.3`, `Fase 5.2` e `avisos,canonical`.
- [ ] **Step 2:** executar e confirmar FAIL.
- [ ] **Step 3:** escrever os dois módulos com dados verificados em 2026-11-24.
- [ ] **Step 4:** atualizar SKILL.md: frontmatter, tabela de módulos, Phase 1/5, seção multi-agent, correções de rótulos e typos, regras 20–21.
- [ ] **Step 5:** executar teste; confirmar GREEN.
- [ ] **Step 6:** commit `feat: add verified skill router and real multi-platform install guidance`.

### Task 3 — Referências finas e contradições

**Files:** Modify `autonomous-product-founder/references/*.md` (quality-gates, failure-recovery, incident-response, lifecycle-automation, monitoring-alerts, notifications-analytics, resilience-backup, management-platforms, product-selection, owner-readiness-guide, accessibility-seo, growth-metrics, real-data-ingestion, adaptive-decisioning)

- [ ] **Step 1:** adicionar ao teste estático exigência de seções `Critério de saída` e `Registro` nos arquivos finais selecionados; confirmar RED.
- [ ] **Step 2:** escrever procedimento, critério observable e template de registro em cada arquivo; corrigir contradição de `Bloqueado`, IDs de cliente e NSM de receita.
- [ ] **Step 3:** confirmar GREEN; commit `docs: close thin-reference and contradiction gaps`.

### Task 4 — Documentação de teste e metadados públicos

**Files:** Modify `autonomous-product-founder/tests/TEST-PLAN.md`, `TEST-RESULTS.md`, `KNOWN-ISSUES.md`, `validate-static.ps1`, `public/catalog/tools.json`, `public/README.md`, `docs/superpowers/specs/*adaptive*`, `AUDITORIA-FASE3-SKILLMD.md`

- [ ] **Step 1:** checar que o teste estático exige ausência de `alpha.1`, `alpha.2` e `AppDeploy` nos documentos de teste; confirmar RED.
- [ ] **Step 2:** atualizar status real (39 PASS → 0 FAIL/alguma contagem nova), T21–T28, T02–T20 pendentes, campos `license`/`permissions`, design spec 11 campos, rótulos de etapa.
- [ ] **Step 3:** confirmar GREEN; commit `docs: align test records and public metadata`.

### Task 5 — Versão alpha.9 em todas as superfícies

**Files:** Modify `SKILL.md`, `public/catalog/tools.json`, `public/skills/index.json`, `index.html`, `public/README.md`, `CHANGELOG.md`, `autonomous-product-founder/tests/TEST-PLAN.md`, `autonomous-product-founder/tests/TEST-RESULTS.md`, `tests/static.mjs`

- [ ] **Step 1:** trocar a expectativa no teste para alpha.9 e exigir homepage/catálogo/índice/README no mesmo valor; confirmar RED.
- [ ] **Step 2:** atualizar todas as superfícies, incluindo capabilities, tags e changelog.
- [ ] **Step 3:** confirmar GREEN; commit `chore: release 0.1.0-alpha.9`.

### Task 6 — Sincronização, verificação e publicação

**Files:** copies under `public/skills/`, `skills/`, `~/.cache/opencode/skills/*/`

- [ ] **Step 1:** copiar SKILL.md e references para as quatro pastas e validar hashes iguais via teste estático.
- [ ] **Step 2:** rodar `npm run build && npm run test:static` e registrar saída completa.
- [ ] **Step 3:** teste de pressão com subagent: stacks por área + instalação em Claude/Cursor/Codex/Copilot, sem comando inventado.
- [ ] **Step 4:** `vercel deploy --yes`, verificar preview, `vercel promote <url> --yes`, verificar produção com cache-buster.
- [ ] **Step 5:** relatório final com evidências; sem push ao GitHub.
