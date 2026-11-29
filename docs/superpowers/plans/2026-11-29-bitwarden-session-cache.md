# Bitwarden session cache Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Cachear somente o token de sessão do Bitwarden em cofre DPAPI local, com TTL e regras rígidas, para reduzir prompts de senha sem persistir a senha mestre.

**Tech Stack:** PowerShell 7.7 (Windows), Node.js 20+, Vite 5, `tests/static.mjs`.

**Spec:** `docs/superpowers/specs/2026-11-29-bitwarden-session-cache-design.md`

Status: aprovado - revisado por agente principal (big-pickle) em 2026-11-29
Correção de execução (2026-11-29): o acento de `Laudo Rapído` é `í` (U+00ED, 237), não `Í` (U+00CD, 205); a mojibake vinha da decodificação CP850 da saída UTF-8 do `bw`, corrigida em `bitwarden-list.ps1`.
Nota: commits ficam suspensos até pedido explícito; mudanças permanecem no working tree.

## Global Constraints

- Nenhuma senha mestre, 2FA, captcha ou `client secret` em arquivo, chat, argv, stdout ou repo.
- Nenhum `BW_SESSION =` ou `process.env.BW_SESSION` em arquivo servido; use `Set-Item Env:\BW_SESSION -Value`.
- O agente lê só status sanitizado; token nunca aparece em saída de ferramenta.
- Toda verificação: `npm run build && npm run test:static` com `0 FAIL`.

---

### Task 1: RED — gates e probes do cache de sessão

**Files:** `tests/static.mjs`

- [ ] Adicionar `skills/site-setup-orchestrator/scripts/bitwarden-session.ps1` aos arquivos obrigatórios.
- [ ] Gate estático: o arquivo contém `ProtectedData`, `CurrentUser`, `30`, `Set-CachedBitwardenSession`, `Get-CachedBitwardenSession`, `Clear-CachedBitwardenSession`, `-Clear`; não contém `Read-Host` nem parâmetro `Senha`/`Password` no `param` do script; não contém `$env:BW_SESSION =` nem `--session`.
- [ ] Probe com DPAPI real: dot-source do helper, `$script:SessionCachePath` apontando para `%TEMP%`, `$env:BW_SESSION='PROBE_SESSION_TOKEN'`, selar → ler devolve o mesmo token; corromper arquivo → vazio e arquivo removido; `MaxAgeMinutes 0` → vazio; `-Clear` imprime só `SESSION_CACHE_CLEARED`. Nenhuma saída contém o token de teste.
- [ ] Probe de integração com stub `bw`: com cache válido, `unlock` não é chamado e `AUDIT_OK`; com cache inválido e `list` falhando na primeira vez, `unlock` é chamado e a segunda listagem devolve `AUDIT_OK`.
- [ ] Rodar `npm run build && npm run test:static` e confirmar RED com falhas dos novos gates, sem erro de sintaxe.

### Task 2: GREEN — helper e integração

**Files:** criar `public/skills/site-setup-orchestrator/scripts/bitwarden-session.ps1`; modificar `bitwarden-list.ps1`.

- [ ] Implementar funções do helper conforme o spec: payload `token`/`issuedAt`, DPAPI `CurrentUser`, ACL privada no arquivo, TTL 30 min, validação de idade, limpeza em corrupção/expiração, `-Clear`.
- [ ] Integrar em `bitwarden-list.ps1`: tentar cache antes do unlock; com token de cache e falha de `bw list folders`, limpar cache, unlock visível e relistar uma vez.
- [ ] Manter `Set-Item Env:\BW_SESSION -Value` como única forma de aplicar a sessão; nunca imprimir token.
- [ ] Rodar `npm run build && npm run test:static` e confirmar `0 FAIL`.

### Task 3: Documentação, manifesto e evidência

**Files:** `SKILL.md`, `references/bitwarden.md`, `CHANGELOG.md`, `public/skills/index.json`, `tests/SITE-SETUP-RESULTS.md`.

- [ ] `SKILL.md`: regra de que só o token é cacheado, TTL 30 min, `-Clear` e senha mestre nunca persistida.
- [ ] `references/bitwarden.md`: fluxo cache → unlock visível → list, invalidação em `bw lock`/falha/expiração.
- [ ] `CHANGELOG.md`: entrada `Unreleased` para o cache, sem bump.
- [ ] `index.json`: incluir `scripts/bitwarden-session.ps1`.
- [ ] `SITE-SETUP-RESULTS.md`: registrar a causa raiz do mojibake (decodificação CP850 da saída; payload ASCII com `\u00ed`) e o cache com 0 FAIL, sem token/ID.
- [ ] Rodar `npm run build && npm run test:static` final e registrar a contagem exata.

### Task 4 (depois do cache): concluir a pasta `Laudo Rapído`

- [ ] Abrir janela visível com o runner para semear o cache (uma última digitada da senha mestre).
- [ ] Rodar `bitwarden-ensure-folders.ps1 -Product ('Laudo Rap' + [char]0x00ED + 'do') -Commit` com o token em cache e verificar codepoint `237` na relistagem (a pasta correta já existe, então o status esperado é `já existia`).
- [ ] Atualizar o ledger com `done` para a pasta correta e `não executado` para a remoção manual das quatro pastas extras (duas com `Í`/205 e duas duplicatas com `í`/237) — sempre pelo proprietário.
