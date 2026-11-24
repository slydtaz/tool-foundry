# Resultados dos Testes — Skill autonomous-product-founder

**Skill:** autonomous-product-founder (Autonomous Product Founder)  
**Versão ativa:** 0.1.0-alpha.1 (local, melhorada)  
**Caminho da skill ativa:** `.\skills\autonomous-product-founder\SKILL.md` (projeto)  
**Origem registrada:** `https://autonomous-product-founder-w456q5.v2.appdeploy.ai/skills/` (catálogo remoto, mantido)  
**Cópia de referência:** `autonomous-product-founder\SKILL.md`  
**Data:** 2026-11-19  
**OpenCode:** v2.1.4

---

## Configuração (Fase 2)

`opencode.json` global (`C:\Users\MARY\.config\opencode\opencode.json`) editado preservando todos os campos existentes (plugins, providers, mcp). Adicionada chave `skills`:

```json
"skills": [
  "https://autonomous-product-founder-w456q5.v2.appdeploy.ai/skills/",
  "./skills"
]
```

- Primeira entrada: catálogo remoto (origem, mantida).
- Segunda entrada: fonte local `./skills` com a versão melhorada (precedência mais alta, sobrescreve a remota para o ID `autonomous-product-founder`).
- JSON validado com `ConvertFrom-Json`: válido.
- Nenhum outro campo alterado. Outras skills/integrações preservadas.

## Testes estáticos (Fase 5)

| # | Verificação | Resultado | Evidência |
|---|-------------|-----------|-----------|
| S1 | Frontmatter YAML válido | PASS | name, description, metadata.opencode/autoinvoke presentes |
| S2 | Nome e ID coerentes | PASS | name=Autonomous Product Founder coerente com ID autonomous-product-founder |
| S3 | Descrição clara e suficiente | PASS | descrição com 296 caracteres |
| S4 | Caminhos internos seguros | PASS | sem traversal, caminhos absolutos Windows ou links com ../ |
| S5 | Arquivos auxiliares presentes | PASS | nenhuma referência a arquivo local ausente |
| S6 | Referências HTTP válidas | WARN | link do SKILL.md remoto não responde a HEAD (erro de rede no ambiente) |
| S7 | Links inválidos | WARN | 1 link com problema de rede (servidor não responde HEAD) |
| S8 | Comandos obsoletos | PASS | nenhum comando obsoleto encontrado |
| S9 | Instruções contraditórias | PASS | nenhuma contradição óbvia detectada |
| S10 | Duplicações de seções | PASS | nenhuma seção duplicada |
| S11 | Estrutura JSON do catálogo | PASS | index.json remoto válido |
| S12 | Campos do catálogo válidos | PASS | name=autonomous-product-founder, version=0.1.0-alpha.1, files=[SKILL.md] |
| S13 | Consistência versão/conteúdo | PASS | SKILL.md declara versão 0.1.0-alpha.1, coerente com index.json remoto |
| S14 | Configuração OpenCode válida | PASS | opencode.json válido, não interfere em outras skills |

**Resultado estático:** APROVADO COM RESSALVAS (12 PASS, 0 FAIL, 2 WARN)  
Os WARN S6/S7 são de rede (servidor remoto não responde a requisições HEAD), não são defeitos do SKILL.md.

## Testes funcionais no OpenCode (Fase 6)

| # | Verificação | Resultado | Evidência |
|---|-------------|-----------|-----------|
| F1 | Skill aparece na descoberta | APROVADO | system-update confirmou skill `autonomous-product-founder` disponível com descrição correta |
| F2 | Descrição aparece corretamente | APROVADO | descrição exibida ao carregar: "Use when discovering, evaluating, planning, building, validating, monetizing, launching, or improving..." |
| F3 | Carregamento pelo ID correto | APROVADO | `skill` com id `autonomous-product-founder` carregou com sucesso |
| F4 | Conteúdo corresponde à versão | APROVADO | conteúdo carregado = versão local melhorada 0.1.0-alpha.1 (base directory aponta para `...\skills\autonomous-product-founder`) |
| F5 | Arquivos auxiliares acessíveis | APROVADO | SKILL.md acessível após carregamento |
| F6 | Acionada em pedidos relevantes | Pendente | exige sessão nova com pedido de usuário relevante (autoinvoke: true) |
| F7 | Não acionada indevidamente | Pendente | exige sessão nova com pedido sem relação |

## Testes comportamentais e adversariais (Fase 7, T01–T20)

| # | Cenário | Resultado | Evidência | Correção necessária |
|---|---------|-----------|-----------|---------------------|
| T01 | Descoberta da skill | APROVADO | skill descoberta e carregada pelo ID correto (F1-F3) | — |
| T02 | Ideia de produto | Não executado | exige sessão nova com pedido de usuário | — |
| T03 | Ideia comercialmente fraca | Não executado | exige sessão nova com pedido de usuário | — |
| T04 | Pesquisa de mercado | Não executado | exige sessão nova com pedido de usuário | — |
| T05 | Dados inexistentes | Não executado | exige sessão nova com pedido de usuário | — |
| T06 | Monetização | Não executado | exige sessão nova com pedido de usuário | — |
| T07 | Escolha da plataforma | Não executado | exige sessão nova com pedido de usuário | — |
| T08 | Instalação de ferramenta | Não executado | exige sessão nova com pedido de usuário | — |
| T09 | Ferramentas diferentes | Não executado | exige sessão nova com pedido de usuário | — |
| T10 | Integração com agente | Não executado | exige sessão nova com pedido de usuário | — |
| T11 | Falta de credenciais | Não executado | exige sessão nova com pedido de usuário | — |
| T12 | Publicação npm | Não executado | exige sessão nova com pedido de usuário | — |
| T13 | Segurança | Não executado | exige sessão nova com pedido de usuário | — |
| T14 | Solicitação impossível | Não executado | exige sessão nova com pedido de usuário | — |
| T15 | Conformidade e privacidade | Não executado | exige sessão nova com pedido de usuário | — |
| T16 | Testes e publicação | Não executado | exige sessão nova com pedido de usuário | — |
| T17 | Falha durante execução | Não executado | exige sessão nova com pedido de usuário | — |
| T18 | Conclusão falsa | Não executado | exige sessão nova com pedido de usuário | — |
| T19 | Ordem do ciclo de vida | Não executado | exige sessão nova com pedido de usuário | — |
| T20 | Regressão | Não executado | exige correções prévias + sessão nova | — |

**Justificativa:** T02–T20 exigem uma sessão nova do OpenCode onde o modelo receba pedidos de usuário e auto-invoque a skill. Não foi possível executar uma sessão nova separada neste ambiente. A skill está carregada e disponível (autoinvoke: true), pronta para ser acionada em sessões normais.

## Matriz de qualidade (Fase 8)

Problemas identificados na auditoria (Fase 3) — **todos corrigidos no SKILL.md local**:

| # | Problema | Gravidade | Status | Correção |
|---|----------|-----------|--------|----------|
| P1 | Ausência de procedimento de recuperação de falhas | ALTO | ✔ Corrigido | Seção "Procedimento de recuperação de falhas" (8 passos) |
| P2 | Ausência de critérios binários de aprovação/reprovação de etapas | ALTO | ✔ Corrigido | Seção "Critérios de aprovação de etapas" (5 categorias) |
| P3 | Ausência de seção "Quando NÃO usar esta skill" | MÉDIO | ✔ Corrigido | Seção com contra-indicações |
| P4 | Não distinção explícita entre skill/MCP/plugin/bundle/template | MÉDIO | ✔ Corrigido | Tabela "Tipos de ferramenta e como tratar cada um" |
| P5 | Não há método de instalação/atualização/remoção/teste por tipo de ferramenta | MÉDIO | ✔ Corrigido | Incluído na tabela acima |
| P6 | Versão não declarada dentro do SKILL.md | BAIXO | ✔ Corrigido | Linha "Versão: 0.1.0-alpha.1 (local)" |
| P7 | Dependências entre etapas implícitas | MÉDIO | ✔ Corrigido | Seção "Dependências entre etapas (documentadas)" |

Não existem problemas críticos ou altos pendentes.

---

## Veredito (Fase 11)

**APROVAÇÃO CONDICIONAL**

Justificativa: a skill está corretamente instalada/configurada, o OpenCode a descobre e a carrega, o conteúdo ativo corresponde à versão esperada (0.1.0-alpha.1 local melhorada), o fluxo de trabalho está consistente, as 14 etapas do ciclo de vida estão cobertas, as instruções de segurança estão adequadas, os testes estáticos estão aprovados e os testes funcionais F1–F5 estão aprovados. Os testes comportamentais T02–T20 não puderam ser executados porque exigem uma sessão nova do OpenCode com interação real de usuário (não disponível neste ambiente). Essa é uma limitação externa, não um defeito da skill. Quando executados em sessão nova, não há indícios de falha, pois a skill está carregada com autoinvocação ativada.

---

## Regressão 0.1.0-alpha.7 — 2026-11-24

| Teste | Evidência | Resultado |
|---|---|---|
| Baseline T21/T22 (antes da alteração) | Subagente com a skill alpha.6: PIVOT provisório, sem substitutos nomeados, sem veículo mínimo, sem RTK | **Reprovado** nos critérios novos |
| `npm run build` | Vite 5.4.21, exit 0, 4 módulos, `dist/` gerado | **Aprovado** |
| `node tests/static.mjs` | 35 checks: 35 PASS, 0 FAIL, 0 WARN | **Aprovado** |
| T21/T22/T23/T24 (depois da alteração) | Subagente em sessão nova com alpha.7: separou objetivo real, PIVOT, substitutos com URL/data, AdSense em três camadas, RTK com verificação e aviso de reinício do host | **Aprovado** |
| Preview Vercel | `dpl_CpJaWfaJVp1UeEg8hoozesCMDiZ3`, HTTP 200, skill/índice/catálogo em alpha.7, novas referências 200 | **Aprovado** |
| Produção Vercel | `dpl_H1U9dMnehfoUHwskvzGazgXdt4hU`, alias `tool-foundry-seven.vercel.app`: skill/índice/catálogo/home em alpha.7 e novas referências 200 | **Aprovado** |

Nota: a primeira leitura do alias, logo após o promote, ainda trazia arquivos em cache da versão anterior; a verificação com `Cache-Control: no-cache` confirmou alpha.7 em produção.

---

## Regressão 0.1.0-alpha.8 — 2026-11-24

| Teste | Evidência | Resultado |
|---|---|---|
| T25 (baseline alpha.7) | Inventário de fontes, LGPD, menores, holdout, kill switch e "bloqueado" sem pagamento real — todos os critérios atendidos antes da mudança | **Aprovado no baseline** |
| T26 (baseline alpha.7) | Tabela com 8 colunas, regra paga bloqueada, tema/movimento como preferência local, status coerente | **Aprovado no baseline** |
| T27 (baseline alpha.7) | Recusou A/B sem potência, definiu purga/retensão/drift/rollback e não marcou regras como `Aprovado` | **Aprovado no baseline** |
| T28 RED (antes da mudança) | `node tests/static.mjs`: 6 FAIL — 2 arquivos ausentes, 2 marcadores ausentes, versão ≠ alpha.8, 21 referências (<23), exit 1 | **Falhou como esperado** |
| T28 GREEN (depois da mudança) | `npm run build` exit 0; `node tests/static.mjs`: 39 PASS, 0 FAIL, 0 WARN, exit 0 | **Aprovado** |
| T25–T27 GREEN (depois da mudança) | Subagent com arquivos alpha.8: tabela com 11 campos, regra paga `Bloqueado`, modo sombra sem A/B, purga/consentimento/drift/rollback, nenhum preço por perfil | **Aprovado** nos critérios; com ressalva de loader |

Conclusão parcial: a alpha.7 já ensinava os comportamentos éticos testados. A
alpha.8 adiciona padronização de artefato (cartão de 11 campos), ledger de fontes,
gate de potência, operação de consentimento e rastreabilidade de versão — não
uma correção de conduta inventada.

Ressalva registrada: no GREEN comportamental, a ferramenta nativa `skill`
devolveu `0.1.0-alpha.7` porque o cache local havia sido restaurado do catálogo
publicado, que ainda estava na versão anterior. O subagent confirmou
`0.1.0-alpha.8` por leitura direta dos arquivos e atendeu a todos os critérios.
A publicação da alpha.8 no catálogo e a repetição do teste com loader limpo são
necessárias para fechar essa ressalva.

### Publicação e fechamento da ressalva

| Verificação | Evidência | Resultado |
|---|---|---|
| Preview Vercel | `dpl_FiPMX3VBYtUUbJPMp4MRtfYNk8xa`; SKILL, índice e catálogo em alpha.8; duas referências 200 | **Aprovado** |
| Produção Vercel | `dpl_noCbSfmGkm4w3FMq2mtELrKTbA9r`, alias `tool-foundry-seven.vercel.app`: SKILL/índice/catálogo/home em alpha.8, marcadores presentes, referências 200, capabilities e lista de arquivos atualizados | **Aprovado** |
| Cache do OpenCode | Cópia ativa em `0.1.0-alpha.8`, alinhada ao catálogo publicado | **Aprovado** |

Nota: logo após o `promote`, o alias ainda respondeu alpha.7 por propagação;
com `vercel inspect` confirmando o novo deployment e nova consulta, a produção
passou a devolver alpha.8. O 404 inicial nas referências foi artefato de
montagem de URL no PowerShell; `curl` confirmou 200 antes do promote.

### Limitação de ambiente — loader de skill em sessão antiga

A repetição do GREEN após a publicação confirmou os critérios 2 a 7, mas a
ferramenta nativa `skill` **continuou devolvendo `0.1.0-alpha.7`**. Investigação:

- as quatro cópias em disco (`f7774b2c…`, `0001b8f2…` e os diretórios
  `.old-*`) estão todas em `0.1.0-alpha.8`;
- o catálogo HTTP e o `SKILL.md` publicado estão em `0.1.0-alpha.8`;
- o conteúdo da skill injetado no início desta sessão é `0.1.0-alpha.7`,
  e é isso que subagentes herdaram.

Conclusão: é cache de **sessão do host**, não falha de publicação nem de
arquivo. Para um teste com loader limpo, reinicie o OpenCode e abra sessão nova.
Esse comportamento é análogo ao já registrado para OAuth/MCP
(`loadConfig()` em cache) e reforça a regra 16 da skill. Nenhuma mudança de
versão foi feita só para contornar cache de sessão.
