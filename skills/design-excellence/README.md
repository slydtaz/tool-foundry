# Design Excellence 2.1.0

Skill-orquestradora de design de produto e design engineering. Coordena especialistas de UI/UX, direção de arte, implementação frontend, motion, Figma, agentes auxiliares e QA para construir interfaces próprias, funcionais e verificáveis.

## O que faz

- Descobre localmente skills, agentes e ferramentas de design/QA sem executar comandos de terceiros.
- Reutiliza especialistas upstream sem copiar suas bases de dados, scripts ou instruções completas.
- Orquestra UI/UX Pro Max, Impeccable, Anthropic Frontend Design, Emil Kowalski, Product Design, Figma e ferramentas de frontend quando realmente disponíveis.
- Coordena Codex, Claude Code, OpenCode, Cursor, GitHub Copilot, Gemini CLI, Roo Code, Kiro, Antigravity, Cline, Kilo Code, Pi, Mistral Vibe Code e Replit Agent.
- Documenta integrações por fluxo de produto para Windsurf, Replit, Claude.ai e OpenAI Responses/Agents API, sem confundir suas capacidades.
- Define direção visual, UX, design system, estados, conteúdo, localização, motion e responsividade.
- Reduz AI slop por crítica contextual, não por proibição arbitrária de estilos populares.
- Inclui QA com screenshots, testes funcionais, acessibilidade, regressão visual e performance.
- Inclui playbook de agentes com papéis, contratos de handoff, paralelismo seguro e resolução de conflitos.

## Estrutura

```text
design-excellence/
├── SKILL.md
├── README.md
├── INSTALLATION.md
├── CHANGELOG.md
├── agents/openai.yaml
├── assets/
│   ├── DESIGN-BRIEF-TEMPLATE.md
│   └── DESIGN-SYSTEM-TEMPLATE.md
├── references/
│   ├── AGENT-INTEGRATION.md
│   ├── AGENT-ORCHESTRATION.md
│   ├── INTEGRATION-CATALOG.md
│   ├── SKILL-ROUTER.md
│   ├── ANTI-SLOP.md
│   ├── DESIGN-SYSTEM.md
│   ├── UX-ACCESSIBILITY.md
│   ├── CONTENT-AND-LOCALIZATION.md
│   ├── MOTION-AND-PERFORMANCE.md
│   ├── PLATFORM-PATTERNS.md
│   ├── IMPLEMENTATION-AND-QA.md
│   ├── VISUAL-QA.md
│   └── UPSTREAM-ECOSYSTEM.md
├── scripts/
│   ├── discover_design_integrations.py
│   ├── install_skill.py
│   └── validate_package.py
└── tests/
    └── test_package.py
```

## Integrações

As integrações são opcionais e verificadas em runtime. A skill diferencia integração presente no disco, integração visível/permitida pelo host e integração realmente invocada. O instalador não instala especialistas externos nem executa hooks.

Leia `references/INTEGRATION-CATALOG.md`, `references/AGENT-INTEGRATION.md` e `references/AGENT-ORCHESTRATION.md` para papéis, caminhos, licenças, permissões e limites.

## Instalação

Consulte `INSTALLATION.md`. Exemplos: `python scripts/install_skill.py --agent codex --scope project` ou `--agent claude-code`. Também há suporte de instalação para Cline, Kilo Code, Pi e Mistral Vibe Code, além de Replit Agent em escopo de projeto.

```bash
python scripts/install_skill.py --agent codex --scope project --dry-run
python scripts/install_skill.py --agent codex --scope project
python scripts/install_skill.py --agent replit-agent --scope project
```

A substituição exige `--replace` e cria backup. O script não usa rede nem modifica configurações globais do host.

## Scripts de manutenção

```bash
python scripts/validate_package.py
python scripts/discover_design_integrations.py --project . --format json
python -m unittest discover -s tests -v
```

O inventário não lê valores secretos nem executa CLIs detectados. Os testes verificam o pacote, os scripts e os destinos simulados; não substituem testes em sessões reais de cada agente.

## Licenciamento e proveniência

Este pacote contém instruções de orquestração, templates e utilitários próprios, além de resumos e links para projetos upstream. Não inclui bancos de dados, scripts, binários, assets nem textos completos de terceiros. Respeite cada licença antes de importar materiais upstream.
