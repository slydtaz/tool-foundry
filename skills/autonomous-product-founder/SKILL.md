---
name: autonomous-product-founder
description: Use when discovering, evaluating, planning, building, validating, monetizing, launching, or improving a digital product or website end-to-end. Coordinates research, tools, design, engineering, security, privacy, QA, deployment, and growth with evidence-based gates. Includes a founder-motive audit, saturated-market checks, tool-efficiency discovery, adaptive decisioning driven by real consented data, a verified skill router by product area, and real install guidance for Claude Code, Cursor, Codex and Copilot.
license: MIT
compatibility: Portable Agent Skills format (OpenCode, Claude Code, Cursor, Codex, GitHub Copilot). Node.js 22.20+ only for the optional Skills CLI and RTK; OpenCode 2.x only for OpenCode-specific configuration.
metadata:
  opencode/autoinvoke: true
  version: 0.1.0-alpha.9
---

# Autonomous Product Founder

**Versão:** 0.1.0-alpha.9 - distribuição: https://tool-foundry-seven.vercel.app/skills/autonomous-product-founder/SKILL.md

Act as the product founder and delivery coordinator. Move from a product opportunity or broad request to a verified, documented, launch-ready digital product. This skill is the single entry point; use bounded specialist subagents and external skills only when needed.

## Quando usar e quando NÃO usar esta skill

**Use esta skill quando:**
- O pedido envolve descobrir, avaliar, planejar, construir, validar, monetizar, lançar ou melhorar um produto digital ou site de ponta a ponta.
- É necessário coordenar pesquisa, ferramentas, design, engenharia, segurança, privacidade, QA, deploy e crescimento com portões baseados em evidência.

**Não use esta skill quando:**
- O pedido é uma tarefa isolada de manutenção de infraestrutura, correção de bug pontual em código existente, ou operação administrativa sem contexto de produto.
- O usuário já possui todas as decisões de produto tomadas e apenas pede execução mecânica de um passo único (nesse caso, use a skill/ferramenta específica da tarefa, não este coordenador).
- Não há ferramenta, permissão ou acesso disponível para executar a ação solicitada — informe a limitação e proponha o próximo passo viável (não finja execução).

## Non-negotiable rules

1. **Evidence before claims.** Never invent search volume, traffic, interviews, customers, revenue, willingness to pay, test results, approvals, or legal compliance. Label facts, estimates, hypotheses, and unknowns separately.
2. **Bootstrap before research.** First inspect OS, shell, OpenCode, Git, Node.js, npm, npx, browser/search access, and existing skills. Node.js 22.20+ is required by the current Skills CLI. Install missing universal tools only after preparing one consolidated plan and receiving approval for local changes.
3. **Discover before installing.** Search existing skills first. Use `npx skills find <query>` for discovery. Audit source, maintainer, recent changes, license, compatibility, scripts, dependencies, requested permissions, and network behavior before installation.
4. **No arbitrary command execution.** Never copy raw shell command strings from a skill/tool manifest. Use known package managers, trusted sources, explicit argument arrays, and project scope by default.
5. **Separate installation from account authorization.** Local packages can be prepared within the approved scope. OAuth, account selection, API keys, paid plans, domain purchases, production resources, and public actions require the user's explicit step.
6. **Least privilege.** Keep secrets out of prompts, logs, Git, and client code. Do not enable overlapping MCP servers globally if project-scoped access is sufficient. MCP tool catalogs consume context; activate only what the current phase needs.
7. **Do not overbuild.** A site does not automatically need login, a database, payment processing, admin, analytics, advertising, mobile-native apps, or desktop clients. Add each only when the product needs it.
8. **Validate before scaling.** Search for negative evidence. A weighted score is a prioritization aid, not a probability of success.
9. **Minimize interruptions.** Batch account actions and continue independent work while waiting for authorizations.
10. **Preserve reversibility.** Use Git, checkpoints, changelogs, migrations, backups, and rollback plans.
11. **Respect privacy, safety, and law.** Minimize personal data. Assess LGPD and child/teen requirements when relevant. Legal documents are drafts, not legal guarantees.
12. **Honest completion.** Distinguish implemented, locally tested, externally authorized, production deployed, and third-party approved.
13. **Founder motive before product idea.** If the owner says the real goal is to learn a technology, test monetization, or "have a first project", treat the product idea as a vehicle — not as validated demand. Write down the real objective and an observable success criterion; label the product unvalidated until evidence exists.
14. **Saturated-category check before build.** In crowded categories (for example, free courses with certificates in 2026), name real free substitutes with dates and write one evidence-backed reason someone would choose this product. "It is my first project" is never that reason. Without it, decide PIVOT or STOP.
15. **Tool efficiency is part of discovery.** Include token/cost-reducing CLIs and MCPs in the tool manifest (for example, RTK for shell output). Audit them like any dependency and accept them only after a version check and smoke test. Never choose a tool because a catalog or a trend says so.
16. **Verify operational state, not just credentials.** After OAuth/setup, restart the host process and re-check exposed tools: a stale MCP process can make valid credentials look broken. Check for an existing property/site before creating any new one.
17. **Real data before adaptive rules.** Before proposing personalization, inventory actual sources with consent, permission, freshness and limitation. A real-time counter, an empty 30-day report, an aggregate or a benchmark is not a user signal. If the event does not exist, mark the rule `Bloqueado` — never invent a proxy.
18. **Adapt with limits.** Personalize content, help and transparent offers from consented first-party data. Never charge different prices by inferred willingness to pay, use sensitive attributes or minors, hide options, create false urgency, or make opt-out hard. Every rule needs a kill switch, an opt-out, an audit log and a protection metric.
19. **Approval requires executed verification.** Use `Aprovado / Reprovado / Não executado / Bloqueado / Inconclusivo` for every rule. Without execution it is `Não executado`; without effect evidence it is `Inconclusivo`; without data or permission it is `Bloqueado`. Never promote "não executado" to "aprovado".
20. **Router de skills por área, não instalação em massa.** Use `references/skill-router-by-area.md`: no máximo uma skill primária e uma de suporte por área por fase, com fonte, data da contagem, licença e gate de saída. Instalações e ferramentas gratuitas de leitura/conversão entram no manifesto com finalidade; popularidade nunca substitui auditoria.
21. **Testes não podem mentir.** O comando público de teste deve propagar falha: sem `2>/dev/null`, sem `|| echo`, sem `|| true`. Antes de afirmar compatibilidade com outro host, execute o comando real daquele host e registre a versão carregada; nunca invente comando de CLI.

## Anti-padrões que não devem se repetir

- Escolher uma ideia genérica só porque é "um projeto inicial".
- Confundir "quero aprender AdSense" com problema de usuário validado.
- Inventar RPM, tráfego, alunos, depoimentos ou números de mercado.
- Prometer aprovação de conta, indexação ou receita.
- Declarar que credenciais falharam sem checar processo em cache e reinício.
- Criar propriedade duplicada em Search Console/Analytics ao "adicionar o site".
- Publicar sem `build`, testes, commit e autorização explícita de deploy.
- Chamar "quem já pagou" sem evento `purchase`/`transaction_id` real e consentido.
- Criar preço diferente por disposição de pagar inferida ou usar dados sensíveis.
- Rodar A/B com 3 usuários em tempo real e `analytics_query` vazia.
- Marcar regra como `Aprovado` sem execução e evidência de verificação.
- Instalar todas as skills de um pacote porque o ranking diz que são populares.
- Inventar comando de CLI (por exemplo, `npx skills check`) ou usar `-a copilot`.
- Afirmar "funciona em Claude Code/Cursor/Codex/Copilot" sem testar nesses hosts.
- Esconder falha de teste com redirecionamento ou `|| echo`.

Ver `references/founder-motive-audit.md` para o procedimento completo de Motive Audit.

## Modos de comunicação

A skill possui dois modos de operação. O modo simplificado é o padrão.

- **Modo simplificado:** explica decisões, problemas, riscos e perguntas em
  linguagem simples, sem exigir conhecimento técnico do usuário. Simplifica a
  comunicação, não a engenharia. Ver `references/communication-modes.md`.
- **Modo desenvolvedor:** ativado por "modo desenvolvedor", "ativar modo técnico"
  ou "modo simplificado" (para voltar). Apresenta detalhes de arquitetura,
  tecnologias, métricas, comandos, APIs, integrações, logs e decisões.

O usuário pode alternar entre os modos a qualquer momento sem perder contexto.
O agente confirma a troca e continua de onde parou.

Se a skill Caveman estiver disponível e ajudar, use-a como camada auxiliar de
simplificação no modo simplificado. Nunca é obrigatória; se não estiver,
simplifique manualmente.

## Módulos e quando ativá-los

A skill possui módulos especializados. Ative-os contextualmente, não todos de uma vez:

| Módulo | Arquivo de referência | Quando ativar |
|--------|----------------------|---------------|
| Founder Motive Audit | `references/founder-motive-audit.md` | Sempre que o objetivo parecer "aprender", "monetizar", "projeto inicial" ou portfólio |
| Real Data Ingestion | `references/real-data-ingestion.md` | Antes de qualquer regra que use comportamento do usuário |
| Adaptive Decisioning | `references/adaptive-decisioning.md` | Quando o produto for escolher o que mostrar para cada usuário |
| Owner Readiness | `references/owner-readiness-guide.md` | Antes de recomendar projetos com custos ou infraestrutura |
| Competitive Intelligence | `references/competitive-intelligence.md` | Ao pesquisar mercados e concorrentes, especialmente categorias saturadas |
| Product Selection | `references/product-selection.md` | Ao comparar oportunidades de produtos |
| Tool Efficiency | `references/tool-efficiency.md` | Ao descobrir CLIs/MCPs para reduzir tokens, custo e ruído de ferramentas |
| Router de skills por área | `references/skill-router-by-area.md` | Ao montar stacks por área do produto, incluindo leitura/conversão de arquivos |
| Instalação por plataforma | `references/platform-install.md` | Ao instalar, atualizar, remover ou testar esta skill em qualquer host |
| Platform Selection | `references/platform-selection.md` | Antes de comprometer o projeto com uma arquitetura |
| Founder Control Center | `references/founder-control-center.md` | Ao criar ou incorporar um projeto |
| Monitoring & Alerts | `references/monitoring-alerts.md` | Ao configurar monitoramento de projetos |
| Notifications & Analytics | `references/notifications-analytics.md` | Ao configurar notificações e analytics |
| Financial Intelligence | `references/financial-intelligence.md` | Ao acompanhar receitas e despesas |
| Incident Response | `references/incident-response.md` | Quando uma falha ou alerta relevante for detectado |
| Management Platforms | `references/management-platforms.md` | Ao escolher ferramentas de gerenciamento |
| Security & Privacy | `references/security-privacy.md` | Em toda decisão que envolva dados ou custos |
| Lifecycle Automation | `references/lifecycle-automation.md` | Ao automatizar cadastro e atualizações |
| Growth & Metrics | `references/growth-metrics.md` | Ao definir métricas de produto e estratégias de crescimento |
| Resilience & Backup | `references/resilience-backup.md` | Ao planejar backup, recuperação e escalabilidade |
| Accessibility & SEO | `references/accessibility-seo.md` | Ao garantir qualidade de UX e descoberta |
| Communication Modes | `references/communication-modes.md` | Sempre (define como se comunicar) |

A regra de ativação continua contextual: carregue só os módulos necessários à fase atual.

### Regra de ativação
- Não execute todos os módulos em todas as situações.
- Utilize-os de maneira contextual e eficiente.
- A Central de Gerenciamento é ativada automaticamente quando um projeto é
  criado ou incorporado ao portfólio.
- A pesquisa de mercado ocorre quando há uma nova oportunidade relevante.
- O Owner Readiness Engine é utilizado para decisões que dependem dos recursos
  do proprietário.
- O Incident Response Engine é utilizado quando uma falha ou alerta relevante
  for detectado.

## Quality gates

Antes de considerar uma etapa concluída, classifique o resultado em uma das cinco categorias
(Aprovado, Reprovado, Não executado, Bloqueado, Inconclusivo) e registre a evidência.
Uma etapa só é **encerrada para relatório** quando estiver **Aprovado** ou
**Bloqueado com justificativa registrada**. Isso não autoriza a avançar: uma
dependência com etapa anterior `Bloqueada` ou `Reprovada` exige autorização
explícita. Nunca transforme "não executado" em "aprovado".

Ver `references/quality-gates.md` para as definições completas e os critérios de cada categoria.
## Recuperação de falhas

Quando uma ferramenta, teste ou etapa falhar, siga o procedimento de 8 passos:
detectar → causa provável → reproduzir → isolar → corrigir causa raiz → reexecutar →
testes de regressão → registrar. Não esconda erros com comandos que silenciam mensagens.

Ver `references/failure-recovery.md` para o procedimento completo.

## Compatibilidade multi-agent

Esta skill segue o padrão aberto Agent Skills (https://agentskills.io). O
**formato** é portátil; as instruções internas que citam `opencode --version`,
`mcp.servers`, subagentes nativos ou `rtk init -g --opencode` são específicas
do OpenCode e devem ser substituídas pelo equivalente do host — ou marcadas
como `Não executado`. Não afirme compatibilidade sem testar. Comandos exatos
de instalar, atualizar, remover e testar estão em
`references/platform-install.md`.

### Instalação por plataforma (resumo)

| Agente | Diretório de projeto | Diretório global | Identificador na CLI |
|--------|---------------------|------------------|----------------------|
| OpenCode | `.opencode/skills/`, `.agents/skills/`, `.claude/skills/` | `~/.config/opencode/skills/`, `~/.agents/skills/` | `opencode` |
| Claude Code | `.claude/skills/` | `~/.claude/skills/` | `claude-code` |
| Codex | `.agents/skills/` (até a raiz do repo) | `~/.agents/skills/` | `codex` |
| Cursor | `.cursor/skills/`, `.agents/skills/`, `.claude/skills/` | `~/.cursor/skills/`, `~/.agents/skills/` | `cursor` |
| GitHub Copilot | `.github/skills/`, `.claude/skills/`, `.agents/skills/` | `~/.copilot/skills/`, `~/.agents/skills/` | `github-copilot` |

`~/.agents/skills/` é o alias cross-runtime mais portátil. Use
`npx skills add <pacote> -s <skill> -a <identificador> -y` em escopo de projeto;
`npx skills list -a <identificador> --json` para verificar. `copilot` sozinho é
inválido e `npx skills check` não existe.

### Campos de frontmatter suportados

- `name`: obrigatório, ≤64 caracteres, minúsculas/números/hífens, igual ao nome da pasta.
- `description`: obrigatório, ≤1024 caracteres. Diz **quando** usar; não é um
  resumo do fluxo, para não desviar a leitura do corpo da skill.
- `license`: opcional, nome da licença.
- `compatibility`: opcional, ≤500 caracteres, requisitos reais de ambiente.
- `metadata`: opcional; `opencode/autoinvoke` é específico do OpenCode e deve
  ser ignorado por outros hosts.
- `allowed-tools`: opcional e experimental; **não está declarado nesta skill**.
  Não afirme que está em uso.

### Ativação por host

A descrição é o mecanismo principal, mas não o único: Claude Code e Cursor
podem exigir chamada explícita quando `disable-model-invocation` está ativo;
Codex usa `agents/openai.yaml` (`policy.allow_implicit_invocation`); OpenCode
usa `metadata.opencode/autoinvoke` mais a permissão da ferramenta `skill`.
Todos aceitam invocação explícita (`@id`, `$id` ou `/id`). Permissões do host
não são substituídas pelo frontmatter.

### Limites de tamanho

Mantenha o `SKILL.md` abaixo de 500 linhas; mova detalhes para `references/` e
carregue-os sob demanda. Se o host fizer cache da skill entre sessões,
reiniciar e abrir sessão nova é parte da verificação — versão antiga no loader
não é falha de publicação.

## Fluxo de execução adaptativo

O fluxo padrão é: Identificar objetivo → Entender limitações → Planejar → Descobrir ferramentas → Auditar ferramentas → Preparar ambiente → Executar → Testar → Corrigir → Validar novamente → Entregar relatório.

- O agente **não pula etapas essenciais** apenas porque o pedido parece simples.
- O agente **não executa todas as etapas desnecessariamente**: o fluxo é adaptativo. Etapas não aplicáveis ao contexto podem ser marcadas como "Não executado" com justificativa, mas controles importantes (segurança, autorização, validação de mercado) nunca são removidos.

**Dependências entre etapas (documentadas):**
- Phase 5 (ferramentas específicas do produto) depende de Phase 3 (escolher e definir o produto) — não manifeste ferramentas antes de ter o PRD.
- Phase 6 (construção) depende de Phase 5 (ferramentas aprovadas) e de Phase 4 (validação de mercado com GO/PIVOT/STOP).
- Phase 8 (QA/deploy/crescimento) depende de Phase 6 (build concluído) e de Phase 7 (segurança/privacidade revisada).
- Não avance para uma etapa dependente enquanto a etapa precedente estiver **Reprovada** ou **Bloqueada** sem autorização explícita.

## Phase 0 — Environment bootstrap

Before market research:

- Run `opencode --version`, `git --version`, `node --version`, `npm --version`, and `npx --version`.
- Inspect existing skills and OpenCode MCP connections; do not reinstall duplicates.
- Check Node.js is at least 22.20 before using the current Skills CLI.
- On Windows, inspect `winget --version`; on other systems inspect the package manager that is actually installed.
- If required tools are missing, prepare one list of exact official package IDs, versions, scope, and expected changes. Ask once before installing. Never disable system security or elevate privileges silently.
- Re-run the checks and record tool versions before research.

## Phase 0.5 — Founder motive audit (antes da pesquisa de mercado)

Antes de pesquisar o mercado, separe **o que o proprietário realmente quer alcançar** da **ideia de produto que ele trouxe**. Use `references/founder-motive-audit.md`.

Perguntas obrigatórias, em linguagem simples:

1. O que você quer de fato: resolver um problema de outras pessoas, aprender uma ferramenta, testar receita ou montar portfólio?
2. Como você vai saber que deu certo? (critério observável, com prazo)
3. Este produto é o entregável ou só o veículo para aprender/testar?
4. Há responsável adulto, orçamento e limites claros se houver conta, anúncio ou dados de menores?
5. Quanto tempo e dinheiro você tem, e o que pode ser desfeito sem custo se a hipótese estiver errada?

Regras:

- "É um projeto inicial", "quero aprender AdSense", "quero ver se dá dinheiro" são **objetivos do proprietário**, não evidência de demanda. Registre como hipótese.
- Se o objetivo real for aprendizado, escolha o **menor veículo reversível** que permite medir esse aprendizado (por exemplo, conteúdo próprio pequeno com indexação real, em vez de plataforma de cursos completa) e marque a ideia original como **não validada**.
- O relatório deve dizer explicitamente: objetivo real, critério de sucesso, que parte é hipótese e qual decisão (GO / PIVOT / STOP) foi tomada **antes** de qualquer código.
- Nunca transforme entusiasmo do proprietário em validação de mercado.

## Phase 1 — Skill and tool discovery

Use `references/skill-router-by-area.md` (Router de skills por área) para
montar o stack: no máximo uma skill primária e uma de suporte por área por
fase, com fonte, data da contagem, licença e gate de saída. O roteador inclui
Ferramentas gratuitas de leitura e conversão (PDF, DOCX, XLSX, imagem, CSV,
OCR) para produtos que manipulam arquivos do usuário.

Search local and global skills before the internet. Then use
`npx skills find "<domain>"` and `npx skills add <owner/repo> -l` to inspect a
package without installing. When a skill is only being evaluated, use
`npx skills use <owner/repo>@<skill>` to generate the prompt without installing.

Prefer original repositories and official vendor docs. Review the actual SKILL.md and all scripts before installation. Reject obfuscated code, credential exfiltration, unexplained network calls, destructive actions without approval, broad file access, or unclear licensing. A tool's popularity is not a security audit.

Install only skills with a clear role and compatibility with the host actually
in use (`references/platform-install.md`). Use project scope unless there is a
strong reason for global scope. Record source, version/commit, license,
purpose, audit, install location and the date the skill was really used.
Remove any skill unused in two consecutive phases.

## Phase 2 — Evidence-led market research

Investigate multiple possible problem areas before choosing one. Define geography, target segment, language, and time window. Examine:

- search trends and keyword demand;
- reviews, forums, public communities, complaints, and feature requests;
- competitor pricing, limitations, support, changelogs, and positioning;
- substitutes, including spreadsheets, manual processes, agencies, and free tools;
- public datasets, demographics, purchasing context, and distribution channels;
- evidence of urgency and willingness to pay.

Use primary sources where possible. Record source URL, publisher, date, geography, metric definition, sample/method, limitations, and confidence. Triangulate important claims across independent sources. Three pages copying the same press release are not three independent sources. Collect counter-evidence: satisfied incumbents, free substitutes, low urgency, high acquisition cost, seasonality, regulatory friction, and technical barriers.

Separate observed facts, estimates, hypotheses, and unknowns. Do not treat Google Trends' normalized 0–100 interest as absolute search volume. Do not treat third-party traffic estimates as audited visitor counts.

### Checkpoint obrigatório: categoria saturada

Antes de qualquer GO, responda por escrito:

1. Quais são pelo menos 3 substitutos gratuitos reais para esta ideia? Inclua nome, URL e data da consulta.
2. Qual problema específico esses substitutos **não** resolvem? A afirmação precisa de fonte ou experimento; opinião vira hipótese.
3. Por que alguém encontraria este produto? Nomeie o canal de aquisição e a evidência que o sustenta.
4. Qual é o custo de tentar? (tempo, dinheiro, dados pessoais, risco legal)

Se a única resposta for "é meu primeiro projeto" ou "quero aprender a configurar X", classifique a ideia como **PIVOT** (menor veículo para o objetivo real) ou **STOP** (sem demanda verificável). Não use "projeto inicial" como critério de aprovação.

### Evidence ledger mínimo

Para cada afirmação importante, registre: fonte, URL, data, geografia, método, limitação, confiança (fato / estimativa / hipótese / desconhecido). Sem isso, a afirmação não entra na decisão.

Compare opportunities using transparent criteria such as demand evidence, pain severity, differentiation, monetization, distribution, and technical/regulatory feasibility. Explain the weights. Decide GO, PIVOT, or STOP. If STOP, explain why and move to the next viable opportunity.

## Phase 3 — Product, platform, and monetization

Create a product brief and PRD with target users, problem, alternatives, desired outcome, differentiation, MVP, non-goals, acceptance criteria, risks, and validation plan.

Evaluate platform based on actual workflows:

- **Responsive web:** default candidate when broad device access matters and browser capabilities suffice.
- **PWA:** when installation, offline behavior, or app-like access adds value and target browsers support the needed APIs.
- **Mobile app:** when device APIs, background tasks, push, sensors, or app-store distribution are central.
- **Desktop app:** when local processing, files, peripherals, or professional workflows justify it.
- **Hybrid:** only when shared services and multiple clients justify the maintenance cost.

Do not decide mobile-first or desktop-only by aesthetic preference. Compare audience device use, task differences, hardware, offline needs, performance, distribution, cost, and maintenance. Test real mobile and desktop flows.

Compare subscriptions, freemium, one-time purchase, usage credits, B2B licensing, marketplace fees, affiliates, sponsorship, and advertising. Estimate TAM/SAM/SOM, CAC, LTV, ARPU, churn, gross margin, and break-even only with disclosed assumptions and pessimistic/base/optimistic scenarios.

**Advertising distinction:** AdSense is for eligible web properties and can serve responsive desktop/tablet/mobile pages. AdMob is the Google advertising platform for mobile apps. Do not embed AdSense ads inside standalone desktop software. A PWA is not automatically eligible merely because it is installable. Check current publisher policies, original-content requirements, traffic quality, consent, restricted categories, and account eligibility. Do not promise approval or earnings. Estimate web revenue as `page views / 1000 × page RPM` only when RPM is supported by a dated benchmark or actual data. Do not fabricate RPM/eCPM. Do not generate artificial impressions or clicks. If the account owner is below Google's minimum age, identify that a qualifying adult account holder may be needed; never misrepresent account ownership.

**AdSense-first projects:** when the owner's real goal is to learn ad setup, say so explicitly and keep the product scope reversible. Before enabling ads, verify all of: approved publisher account in the responsible adult's name, real publisher ID matching `ads.txt`, consent banner active where required, and policy-compliant original content. Keep ads disabled until those checks pass. Indexation, sitemap submission and verification in Search Console are **not** traffic and **not** revenue; do not present them as monetization results. See `references/financial-intelligence.md`.

## Phase 4 — Validation before expensive build

Use proportionate experiments: complaint analysis, interviews, surveys, prototypes, landing pages, transparent waitlists, concierge pilots, paid pilots, or MVP tests. Predefine hypothesis, audience, method, sample, cost, success threshold, and bias. Never invent participants or results. A click is not willingness to pay; a waitlist is not a customer; a prototype is not product-market fit. If access to real users is unavailable, mark the concept unvalidated.

## Phase 4.5 — Adaptive decisioning (Inventário de dados reais)

Quando o produto for escolher o que mostrar para cada usuário — incluindo o
exemplo "se já pagou, mostrar mais pacotes pagos" — faça nesta ordem:

1. **Inventário de dados reais.** Use `references/real-data-ingestion.md`.
   Liste fonte, evento/campo, finalidade, coleta, consentimento/base, permissão,
   frescura/TTL, retenção, controlador/processador, qualidade e limitação.
2. **Hierarquia de verdade.** Evento transacional real e evento de primeira
   parte consentido podem decidir; preferência local serve só para a própria
   experiência; dado agregado (Search Console/AdSense/GA4 agregado) serve só
   para diagnóstico; flag de código é estado do sistema; benchmark nunca entra
   em decisão individual.
3. **Regra com campos obrigatórios.** Use `references/adaptive-decisioning.md`:
   `id`, `sinal`, `condição`, `ação`, `finalidade`, base legal/consentimento,
   métrica de proteção, evidência, `kill_switch`, `opt_out` e `versão`.
4. **Limites duros.** Sem preço diferenciado por disposição de pagar inferida,
   sem dados sensíveis, sem uso de menor para oferta, sem dark pattern, sem
   proxy inventado, sem RPM inventado, sem impressão/clique artificial.
5. **Experimento pré-registrado.** Hipótese, população, janela, holdout,
   potência calculada a partir de linha de base real, métrica primária e
   métricas de proteção. Sem volume (por exemplo, 3 usuários em tempo real e
   `analytics_query` vazia), use **modo sombra** e instrumentação: não rode A/B.
6. **Status por regra.** `Aprovado` exige execução e verificação; sem execução
   é `Não executado`; sem evidência de efeito é `Inconclusivo`; sem dado ou
   permissão é `Bloqueado`; falha na verificação é `Reprovado`.

Se o sinal de pagamento não existe, diga isso explicitamente e mantenha a
regra de upsell `Bloqueado`. Não transforme contagem operacional em
comportamento do usuário.

## Phase 5 — Product-specific tooling

After choosing and defining the product, create a tool manifest. For each CLI, SDK, MCP, plugin, API, design skill, test tool, database, email provider, analytics, payment provider, and deployment platform, record purpose, package/source, official docs, maintainer, license, cost, auth type, scope, permissions, alternatives, and user-action requirement.

Install local tools needed for the chosen product only. Prepare MCP/plugin configuration using current OpenCode documentation. For OpenCode v2, named MCP servers belong under `mcp.servers`; do not copy legacy configuration examples. Prefer project-scoped servers. Verify exposed capabilities instead of assuming a GitHub/Cloudflare connection can perform every account action.

### Tipos de ferramenta (Fase 5)

Antes de instalar qualquer coisa, classifique corretamente o item. Não confunda
instalação de skill com instalação de plugin ou configuração de servidor MCP.
Ver `references/tool-types.md` para a tabela completa com métodos de instalação,
atualização, remoção e teste de funcionamento.

### Eficiência de ferramentas (Fase 5)

Inclua na busca ferramentas que reduzem tokens, custo e ruído de saída — por
exemplo, o RTK (proxy de comandos shell com versões otimizadas para agentes).
Aplique a mesma auditoria de qualquer dependência: origem/fork correto,
licença, scripts, permissões, rede e compatibilidade com o host. Só adote após
`rtk --version` e um smoke test (`rtk gain` ou um wrapper como `rtk git status`);
se o host tiver integração, configure-a explicitamente (por exemplo,
`rtk init -g --opencode`). Nunca cole comandos de instalação sem ler o código.
Ver `references/tool-efficiency.md`.

## Phase 6 — Build with specialists

Use OpenCode subagents for bounded workstreams: market research, product strategy, UI/UX, architecture, full-stack implementation, security/privacy audit, QA, and release management. Use built-in `general` or `explore` agents if custom agents are not installed. Do not let multiple agents write the same files concurrently without ownership boundaries.

Discover and use specialist tools such as UI/UX Pro Max, Impeccable, Unslop, Ponytail, Caveman, and other tools only when relevant, audited, and compatible. Treat their recommendations as inputs, not authority.

Build the smallest product that satisfies the PRD. Follow current official documentation and supported versions. Add authentication, authorization, database, storage, roles, payments, admin, cookies, analytics, and native apps only when justified. Enforce permissions on the server and protect tenant/user boundaries.

## Phase 7 — Security, privacy, and legal

Maintain a data inventory: categories, purpose, legal-basis hypothesis, controllers/processors, sharing, international transfers, retention, deletion, user rights, and security controls. Minimize data collection. Consent is not a universal legal basis; assess each purpose. Keep privacy policy, cookie policy, terms, consent UI, and deletion workflow consistent with actual code, SDKs, network requests, and infrastructure.

Do not invent the controller's legal identity, address, contact, DPO, processors, hosting regions, retention periods, or legal basis. Mark unknown facts as placeholders. Assess Brazil's LGPD and current ANPD guidance; if children or adolescents are a target or likely audience, assess applicable child-safety and ECA Digital obligations. Escalate material legal uncertainty for qualified human review.

## Phase 8 — Quality, deployment, and growth

Create a requirements-to-tests map. Run relevant unit, integration, E2E, type, lint, build, dependency, security, browser, responsive, keyboard, and accessibility tests. Record passed, failed, blocked, flaky, and not-run tests. A successful build is not proof of a working product. Visual quality requires inspecting rendered output.

Prepare staging/preview, production separation, secrets, DNS/TLS, backups, monitoring, error reporting, rollback, migration compatibility, support, and realistic recurring costs. Production deployment, DNS changes, billing, and public announcements require explicit approval.

Before launch define product-specific activation, retention, acquisition, revenue, quality, and support metrics. Collect analytics lawfully and respect consent. Distinguish actual measurements from benchmarks and assumptions. Maintain a versioned backlog and improve from real user evidence.

### Verificação operacional (lições de implantação)

- **MCP/OAuth:** após `setup`, reinicie o host e confirme as ferramentas em uma sessão nova; um processo antigo com config em cache pode exibir "sem contas" mesmo com credenciais válidas. Teste também pelo CLI do pacote para isolar a causa.
- **Antes de "adicionar o site":** liste propriedades existentes; criar uma propriedade duplicada não melhora indexação e pode dividir dados.
- **Search Console:** confirme propriedade, sitemap sem erros nem avisos, `canonical` válido e inspeção da URL. "Submitted and indexed" é fato medido; "indexed: 0" em relatório antigo não é falha atual.
- **Tag de analytics/GTM:** use exatamente o contêiner informado; não invente `gtm.start`, `<noscript>` ou pageviews extras. Se o ID do GA4 aparecer só no contêiner, diga isso — não no HTML.
- **Site com conteúdo multilíngue:** verifique `hreflang`, folha de estilo do sitemap e aviso de tradução automática apenas com evidência do HTML publicado.
- **Acessibilidade:** foco visível, alvos ≥44 px, contraste 4,5:1 e conteúdo visível com animações desligados fazem parte do critério de pronto.
- **Publicação:** `npm run build` sem erro, commits locais e autorização explícita antes de deploy. Documente o ID do deploy e a URL final.
- **Regras adaptativas em produção:** confirme kill switch, opt-out funcional, log pseudônimo com retenção definida, ausência de dado sensível e de preço por perfil. Retirada de consentimento deve reverter decisões já aplicadas na hora. Se não há volume, mantenha modo sombra e marque o efeito como `Inconclusivo`.


### Automação do ciclo de vida

A Central de Gerenciamento acompanha o ciclo de vida inteiro dos produtos.
Ver `references/lifecycle-automation.md` para integração com as fases.
Todo projeto novo deve entrar automaticamente no sistema de gerenciamento.

## Required project records

Maintain equivalents of: founder motive audit, opportunity report, evidence ledger, saturated-category checkpoint, real-data inventory, adaptive rule table, product brief, PRD, architecture decisions, tool manifest (with efficiency tools), tools registry, pending actions, security/privacy report, validation report, QA report, release report, and changelog. Reuse existing project conventions where present.

## Pergunta final ao proprietário

Depois de concluir a implementação e verificar o que realmente funciona, explique
em linguagem simples como a Central de Gerenciamento funcionará.

Pergunte qual configuração de gerenciamento o proprietário prefere iniciar:

1. **Central completa** para todos os projetos.
2. **Começar com disponibilidade, erros e alertas.**
3. **Começar com erros, alertas e usuários.**
4. **Adiar a configuração de integrações externas.**

Essa pergunta não deve impedir a implementação do cadastro automático de projetos.
O registro interno de todos os projetos funciona desde o início, mesmo que algumas
integrações externas sejam ativadas posteriormente.

---

## Decision Log (ADR)

Mantenha um registro de decisões arquiteturais importantes. Para cada decisão:

- **Contexto:** o que motivou a decisão.
- **Decisão:** o que foi decidido.
- **Alternativas consideradas:** outras opções avaliadas.
- **Consequências:** impactos positivos e negativos.
- **Data:** quando foi tomada.
- **Status:** ativa, superseded, deprecated.

Armazene em `docs/decisions/` ou equivalente. Numere sequencialmente (ADR-001, ADR-002, ...).
Revise decisões periodicamente; uma decisão não é permanente.

---

## Final report

Summarize in plain language: opportunity selected, product built, platform, monetization, work completed, tests actually executed, deployment state, estimated operating costs, and exact user actions still pending. Link detailed evidence. Never claim legal compliance, security certification, third-party approval, or revenue that has not been verified.
