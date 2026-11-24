# Auditoria Profunda — Fase 3: SKILL.md da skill autonomous-product-founder

**Arquivo auditado:** `autonomous-product-founder/SKILL.md` (cópia de referência do catálogo remoto)  
**Versão declarada (index.json remoto):** `0.1.0-alpha.1`  
**Data:** 2026-11-19  
**Método:** leitura completa do SKILL.md remoto (obtido via webfetch) + análise estática contra os critérios da missão.

---

## A. Estrutura

| Critério | Status | Observação |
|----------|--------|------------|
| Frontmatter válido | ✔ OK | `name`, `description`, `metadata.opencode/autoinvoke: true`. YAML simples e válido. |
| Nome coerente com ID | ✔ OK | `name: Autonomous Product Founder` ↔ ID `autonomous-product-founder`. |
| Descrição clara e suficiente | ✔ OK | Descreve propósito, escopo (descoberta → lançamento → melhoria end-to-end) e coordenação com subagents. |
| Instruções organizadas | ✔ OK | Regras não negociáveis (12) + 8 fases (0 a 8) + registros obrigatórios + relatório final. |
| Referências e caminhos corretos | ✔ OK | Não há referências a arquivos auxiliares; somente SKILL.md no catálogo (`files: ["SKILL.md"]`). |
| Ausência de seções duplicadas | ✔ OK | Não há seções duplicadas evidentes. |
| Ausência de instruções contraditórias | ⚠ Parcial | Regra 2 diz "Install missing universal tools only after ... receiving approval for local changes"; regra 5 separa instalação local da autorização de conta. Não há contradição direta, mas a dependência de aprovação pode bloquear o fluxo. |
| Ausência de informações obsoletas | ✔ OK | Menciona OpenCode v2, `mcp.servers`, Node 22.20+. Parece atual. |

**Pontos fortes:** frontmatter válido, nome coerente, descrição útil para descoberta automática (`opencode/autoinvoke: true`), estrutura em fases numeradas.

**Pontos fracos:** não há declaração de versão *dentro* do SKILL.md (apenas no index.json remoto); não há `CHANGELOG` vinculado; não há seção "Quando NÃO usar esta skill".

---

## B. Clareza operacional

| Pergunta | Coberto? | Observação |
|----------|----------|------------|
| Quando deve ser acionada | ✔ | Descrição + "Act as the product founder and delivery coordinator." |
| Quando NÃO deve ser acionada | ✖ Ausente | Não há contra-indicações (ex.: tarefas puramente de manutenção de infra, bugs isolados, etc.). |
| Como interpretar o pedido do usuário | ⚠ Parcial | "Move from a product opportunity or broad request to a verified, documented, launch-ready digital product." — genérico, sem critério de "objetivo real". |
| Como identificar o objetivo real | ⚠ Parcial | Phase 2 (market research) e Phase 3 (PRD) ajudam, mas não há passo explícito de "perguntar por que antes de assumir". |
| Como organizar o trabalho | ✔ | Fases 0 a 8 fornecem organização linear. |
| Como selecionar ferramentas | ⚠ Parcial | Phase 5 (tool manifest) lista o que registrar, mas não explica como escolher entre alternativas nem como auditar cada ferramenta. |
| Como delegar trabalho | ✔ | Phase 6 (subagents para workstreams). |
| Como avaliar resultados | ⚠ Parcial | Phase 8 (QA), "Honest completion" (regra 12). Sem critérios binários de aprovação/reprovação. |
| Quando executar ações | ✔ | Regras 2, 4, 5 (aprovação para instalações, contas, produção). |
| Quando interromper o fluxo | ⚠ Parcial | Phase 2 menciona STOP/PIVOT/GO; não há critério de interrupção por falha de ferramenta. |
| Quando solicitar autorização | ✔ | Regras 5, 10, 12; Phase 5, Phase 8 (produção requer aprovação). |
| Como lidar com falhas | ✖ Ausente | Não há procedimento de recuperação de falhas (detectar → causa → reproduzir → isolar → corrigir → reexecutar → regressão → registrar). |
| Como apresentar o resultado final | ✔ | Seção "Final report". |

**Gap crítico (operacional):** ausência de procedimento de recuperação de falhas e ausência de critérios binários de aprovação/reprovação de etapas (relacionado à Fase 4.2 e 4.4 da missão).

---

## C. Qualidade das decisões

| Item | Status | Observação |
|------|--------|------------|
| Etapas com critérios objetivos de conclusão | ⚠ Parcial | Phase 2 tem GO/PIVOT/STOP; Phase 8 tem mapa requisitos→testes. Mas a maioria das fases não define "critério de aceitação" para avançar. |
| Instruções vagas ("pesquise bem", "teste tudo") | ⚠ Parcial | "Investigate multiple possible problem areas" (Phase 2) — sem critério de parada nem número mínimo de fontes. "Run relevant ... tests" (Phase 8) — quais testes são "relevantes" não é definido por produto. |
| Decisões que dependem exclusivamente da interpretação do modelo | ⚠ Parcial | Várias etapas deixam a interpretação aberta sem exemplo concreto. |
| Passos repetidos desnecessariamente | ✔ OK | Não há repetição óbvia. |
| Dependências entre etapas não documentadas | ⚠ Parcial | Phase 5 depende de Phase 3 (escolher produto antes de manifestar ferramentas) — implícito, não declarado. |
| Recomendações que pressupõem ferramentas inexistentes | ⚠ Parcial | Menciona `npx skills find`, UI/UX Pro Max, Impeccable, Unslop, Ponytail, Caveman — nem todas são garantidas de existir no ambiente. |
| Etapas impossíveis sem credenciais | ⚠ Parcial | OAuth, pagamentos, produção — corretamente marcados como requerendo autorização (regra 5). |
| Ausência de procedimentos de recuperação | ✖ Ausente | Nenhuma seção de recuperação/rollback de falhas técnicas. |

**Gap crítico (decisões):** ausência de procedimento de recuperação de falhas; ausência de critérios objetivos de conclusão para a maioria das etapas.

---

## D. Cobertura do ciclo de vida (14 etapas planejadas)

| Etapa | Cobertura no SKILL.md | Status | Observação |
|-------|----------------------|--------|------------|
| 1. Bootstrap e ferramentas universais | Phase 0 | ✔ Coberta | Versões de ferramentas, Git, Node 22.20+, winget. |
| 2. Descoberta, auditoria e instalação de skills | Phase 1 | ✔ Coberta | `npx skills find`, auditoria de fonte/licença/scripts/permissoes. |
| 3. Integrações CLI, MCP e plugins | Phase 5 | ⚠ Parcial | Menciona MCP `mcp.servers`, mas não detalha diferença entre skill/MCP/plugin nem método de instalação/remoção/teste de cada um. |
| 4. Orquestração e agentes especializados | Phase 6 | ✔ Coberta | Subagents para workstreams; general/explore como fallback. |
| 5. Coleta de evidências de mercado | Phase 2 | ✔ Coberta | Tendências, reviews, concorrentes, substitutos, datasets. |
| 6. Pesquisa de mercado e concorrência | Phase 2 | ✔ Coberta | Idem acima + triangulação e contra-evidência. |
| 7. Viabilidade comercial e monetização | Phase 3 | ✔ Coberta | TAM/SAM/SOM, CAC, LTV, modelos de receita, distinção AdSense/AdMob. |
| 8. Seleção de plataforma e validação | Phase 3 | ✔ Coberta | Web/PWA/mobile/desktop/hybrid com critérios. |
| 9. Estratégia, marca e PRD | Phase 3 | ✔ Coberta | Product brief, PRD, diferenciação, MVP, non-goals, acceptance criteria. |
| 10. Construção full-stack | Phase 6 | ✔ Coberta | Subagents, menor produto que satisfaça o PRD, permissões no server. |
| 11. Segurança, privacidade e conformidade | Phase 7 | ✔ Coberta | Data inventory, LGPD, ANPD, child-safety, placeholders para fatos desconhecidos. |
| 12. QA e validação | Phase 8 | ✔ Coberta | Mapa requisitos→testes, tipos de teste, registro de resultados. |
| 13. Lançamento e crescimento | Phase 8 | ✔ Coberta | Staging/produção, secrets, DNS/TLS, backups, monitoramento, métricas. |
| 14. Monitoramento e melhoria contínua | Phase 8 | ✔ Coberta | Métricas, analytics lawful, backlog versionado, evidência real. |

**Todas as 14 etapas estão cobertas** (algumas parcialmente). Não há etapa totalmente ausente.

---

## Resumo dos gaps identificados (para Fase 4 — Melhorias)

### Críticos / Altos (devem ser corrigidos antes da aprovação)

1. **Não há procedimento de recuperação de falhas** (Fase 4.4 da missão): detectar → causa → reproduzir → isolar → corrigir → reexecutar → regressão → registrar.
2. **Não há critérios binários de aprovação/reprovação/bloqueio de etapas** (Fase 4.2): aprovado/reprovado/não executado/bloqueado/inconclusivo.
3. **Não há seção "Quando NÃO usar esta skill"** (clareza operacional).
4. **Não há distinção explícita entre skill, MCP server, plugin, bundle, template** (Fase 5 — Tipos de ferramenta).
5. **Não há método de instalação/atualização/remoção/teste de funcionamento para cada ferramenta** (Fase 5 — Tipos de ferramenta).

### Médios (corrigir quando possível)

6. Versão não declarada dentro do SKILL.md (só no index.json).
7. Critérios de parada vagos em algumas fases (ex.: "Investigate multiple possible problem areas").
8. Dependências entre etapas implícitas (Phase 5 depende de Phase 3).

### Baixos

9. Melhorias de redação pontuais.
10. Não há CHANGELOG vinculado (será criado na Fase 10).

---

## Conclusão da Fase 3

O SKILL.md remoto é **funcional e bem estruturado**, cobre todas as 14 etapas do ciclo de vida e possui regras de segurança e honestidade sólidas. No entanto, apresenta **gaps críticos em recuperação de falhas, critérios de aprovação de etapas e distinção entre tipos de ferramenta** que precisam ser corrigidos na Fase 4 antes que a skill possa ser considerada aprovada.

A melhoria deve ser feita no SKILL.md local (cópia de referência), preservando todo o conteúdo bom existente e adicionando as seções faltantes. A distribuição pública no AppDeploy não será alterada sem autorização.
