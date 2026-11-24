# Resultados dos Testes — Skill autonomous-product-founder

**Skill:** `autonomous-product-founder`
**Versão em teste:** 0.1.0-alpha.9
**Origem:** https://tool-foundry-seven.vercel.app/skills/
**Data:** 2026-11-24
**Status usados:** `Aprovado`, `Reprovado`, `Não executado`, `Bloqueado`, `Inconclusivo`

Sem execução e verificação, o status é `Não executado`. Sem evidência de efeito,
é `Inconclusivo`. Sem dado ou permissão, é `Bloqueado`. Nunca promover
`Não executado` a `Aprovado`.

## 1. Execuções históricas (resumo)

| Versão | Evidência | Resultado |
|---|---|---|
| alpha.7 | T21/T22 reprovados no baseline (sem substitutos concretos); após a mudança, PIVOT com URL/data, veículo mínimo e RTK auditado. Build exit 0; 35 estáticos PASS; preview e produção verificados | **Aprovado** nos critérios da rodada |
| alpha.8 | T25–T27 já passavam no baseline alpha.7 — a mudança foi padronização, não ensino de ética. T28 RED: 6 FAIL. T28 GREEN: 39 PASS, 0 FAIL. Publicado e verificado em produção | **Aprovado** nos critérios; ressalva de loader abaixo |
| alpha.8 (loader) | A ferramenta `skill` em sessão antiga devolveu alpha.7 mesmo com as quatro cópias e o catálogo em alpha.8 | **Inconclusivo** por cache de sessão do host, não por falha de publicação |

A ressalva do loader não foi fechada por reinício nesta sessão. Para loader
limpo é necessário reiniciar o host e abrir sessão nova. Isso vale também para
config de MCP/OAuth (`loadConfig()` em cache).

## 2. Cobertura comportamental

- **T01:** Aprovado — descoberta e carregamento pelo ID correto.
- **T21–T28:** executados em sessão nova na rodada correspondente; critérios
  atendidos conforme o plano. T25–T27 passaram já no baseline alpha.7.
- **T02–T20:** **Não executado** — exigem sessão nova com interação real de
  usuário. A afirmação antiga de que "não foi possível abrir sessão nova" ficou
  restrita à rodada alpha.1; não se aplica à rodada atual, onde subagentes
  rodaram em sessão nova para T21–T28.
- **F6/F7:** **Não executado** pelos mesmos motivos.

## 3. Rodada alpha.9 — evidência

| Etapa | Comando / observação | Resultado |
|---|---|---|
| Bug do harness (causa raiz) | `node -e "process.exit(1)" 2>/dev/null \|\| echo ...` devolveu exit 0; `npm run test:static` mascarava qualquer FAIL | **Reprovado** |
| Bug do harness — RED | Novo check em `tests/static.mjs`: 40 checks, 1 FAIL, exit 1 | **Falhou como esperado** |
| Bug do harness — GREEN | `test:static` changed para `node tests/static.mjs`; `npm run build` exit 0; `npm run test:static` 40 PASS, 0 FAIL, exit 0 | **Aprovado** |
| Módulos novos — RED | 9 FAIL: dois arquivos ausentes, três marcadores ausentes, três textos obsoletos, guia de plataforma | **Falhou como esperado** |
| Módulos novos — GREEN | `skill-router-by-area.md` e `platform-install.md` publicados; SKILL.md com as regras 20–21 e atualização da versão; 50 PASS, 1 FAIL (versão, previsto para a Task 5) | **Aprovado nos critérios da Task 2** |
| Router e portabilidade — baseline independente | Subagente inventou `npx skills check` e não trouxe skills reais de conversão apesar de existirem no ranking | **Reprovado** no baseline; corrigido nos módulos |
| Revisão completa — alpha.8 | 26 achados; crítico: harness falso-verde; veredito `REPROVADA` para a distribuição rotulada alpha.8 | **Reprovado**; corrigido na alpha.9 |
| Referências finas — RED | 22 FAIL: 8 módulos sem critério/registro, IDs de cliente, docs de teste antigos, versões divergentes | **Falhou como esperado** |
| Referências finas — GREEN | 8 módulos com `## Critério de saída` e `## Registro`; IDs de cliente substituídos; 3 cópias sincronizadas byte a byte | **Aprovado** |
| Integridade das cópias — RED | 15 arquivos divergentes entre fonte, `public/skills/` e `skills/` | **Falhou como esperado** |
| Smoke test legível | `pwsh -File validate-static.ps1`: 8 PASS, 0 FAIL, 0 WARN | **Aprovado** |
| Build e estático finais | `npm run build` exit 0; `npm run test:static`: **74 PASS, 0 FAIL, 0 WARN**, exit 0 | **Aprovado** |
| T29 — harness honesto | Leitura direta: `package.json:11` sem máscara; `static.mjs` com `process.exit(1)` quando há FAIL | **Aprovado** |
| T30 — router por área | Leitura direta: 1 primária + 1 suporte, fonte/data/licença/gate, 15 ferramentas gratuitas com licença, nenhuma instalação | **Aprovado** |
| T31 — portabilidade | Roteiro completo e IDs válidos, mas sem hosts Claude/Cursor/Codex/Copilot acessíveis nesta sessão | **Não executado** |
| T32 — referências finas | 8/8 com os dois headings; 0 ocorrências de IDs de cliente em `references/` | **Aprovado** |
| Auditoria das contagens | Leaderboard skills.sh relido ao vivo em 2026-11-24: valores divergentes corrigidos; sem fonte confirmation → `n/d` | **Aprovado** |

### Fechamento da rodada

O harness público agora propaga falha: o check que exige
`"test:static": "node tests/static.mjs"` impede o falso-verde que levou a
alpha.8 a ser reprovada na revisão independente. O comando com FAIL artificial
(`node -e "process.exit(1)"`) foi confirmado com exit 1.

Veredito da rodada: **Aprovado** para o pacote documentado e verificado em
disco/preview. T31 segue `Não executado`; não é aprovado por inferência. A
revisão independente da alpha.8, que era `REPROVADA`, foi endereçada nos 26
achados tratados nesta rodada.

## 4. Publicação

| Verificação | Evidência | Resultado |
|---|---|---|
| Commit local | `f9b28a2 docs: close review gaps and release 0.1.0-alpha.9` (sem push) | **Aprovado** |
| Preview 1 | `dpl_CXuu4YPiS72QXGZrre6ihtW7sNvw`; conteúdo em alpha.9, mas contagens do router ainda não auditadas | **Aprovado** na versão, substituído pelo preview final |
| Preview final | `dpl_AuYJv2iTdPHH8RQYuPA8sVXgXHim`, `https://tool-foundry-95y0c6ufh-slydtx.vercel.app` | **Aprovado** |
| Preview — conteúdo | SKILL, índice, catálogo e home em `0.1.0-alpha.9` (HTTP 200, cache-buster); duas referências novas HTTP 200; marcadores presentes; contagens divergentes removidas | **Aprovado** |
| Produção | `vercel promote dpl_AuYJv2iTdPHH8RQYuPA8sVXgXHim --yes` → deployment `tool-foundry-3s14ednfk-slydtx.vercel.app`; alias `tool-foundry-seven.vercel.app` verificado | **Aprovado** |
| Produção — conteúdo | SKILL, índice, catálogo e home em `0.1.0-alpha.9` nos dois domínios (HTTP 200 com cache-buster); duas referências novas HTTP 200; `consulta final` presente e nenhuma contagem obsoleta | **Aprovado** |

Nenhuma conta, domínio ou cobrança foi criada. Nenhum push ao GitHub foi feito.
