# Release estável 0.2.0 — desenho curto

Status: aprovado - revisado por agente principal (big-pickle) em 2026-11-29, após leitura das três superfícies de versão, do CHANGELOG, do manifesto, do catálogo, dos gates em `tests/static.mjs` e do histórico de deploy.

## Intenção

Publicar no Tool Foundry a versão estável `0.2.0` da `site-setup-orchestrator` com os scripts já prontos, sem inventar funcionalidade nova. O usuário pediu explicitamente "versão estável com os scripts já prontos" e autorizou o lançamento.

## Abordagens

1. **Estável + gate de release (escolhida):** bump nas três superfícies, fechamento do CHANGELOG/evidência e um comando `npm run release:check` que falha fechado antes da publicação.
2. **Só bump e publicar:** mais barato, mas sem verificação agregada das superfícies; rejeitada.
3. **`1.0.0`:** rejeitada por excesso de maturidade — itens reais (`não executado`) permanecem pendentes na evidência.

## Objetivos

- `SKILL.md`, `public/catalog/tools.json` e `public/skills/index.json` declarem `0.2.0` na entrada da skill.
- `CHANGELOG.md` tenha seção `## 0.2.0 — 2026-11-29` com o conteúdo antes em `Unreleased`.
- `scripts/release-check.mjs` + `npm run release:check`: valida coerência das três superfícies, ausência de sufixo pré-release, presença dos arquivos do manifesto em `public/` e `dist/`, e ausência de padrões de segredo nos arquivos servidos. Imprime uma linha e sai `0` com `RELEASE_OK version=0.2.0 checks=N`; sai `2` com `RELEASE_BLOCKED reason=<código>` sem publicar nada.
- `tests/static.mjs` troca `SETUP_TARGET` para `0.2.0`, ajusta o corte de `Unreleased` e ganha probes reais do release-check (coerência verde e bloqueio por divergência).
- `tests/SITE-SETUP-RESULTS.md` registra a versão estável, o resultado do gate e, depois do push, o deploy observado.
- Publicação: commit local, merge de `site-setup-orchestrator` em `main`, push de `main` (integração Git da Vercel publica) e verificação da URL pública com cache-buster.

## Não-objetivos

- Nova funcionalidade na skill; os cinco scripts do kit executável permanecem como estão.
- Reescrever specs/plans históricos: eles registram a decisão da época (`0.2.0-alpha.1`) e devem continuar como registro.
- Automatizar senha, 2FA, captcha, pagamento ou aprovação de item.

## Restrições

- Sem segredo em argv, stdout, log, repo ou evidência.
- `npm run build && npm run test:static` → `0 FAIL` antes de qualquer push.
- `npm run release:check` → `RELEASE_OK` antes de qualquer push.
- A publicação é a única ação externa desta rodada e foi explicitamente autorizada pelo usuário.
- Rollback: `git revert` do commit de release em `main` (nunca reescrever histórico compartilhado); a skill anterior continua no histórico.

## O que fica para o builder

- Número exato de checks e codigos internos de reason do release-check, desde que estáveis e sem segredo.
- Ordem dos comandos de commit/merge/push e redação da evidência pós-deploy.
