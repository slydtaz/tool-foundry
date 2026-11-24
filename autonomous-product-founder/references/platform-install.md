# Instalação por plataforma — comandos reais e verificação

Use na Fase 1 e sempre que esta skill for distribuída para outro host.
Comandos validados contra a CLI `skills` em 2026-11-24. Node.js 22.20+ é
necessário **apenas** para a Skills CLI e para o RTK; o formato Agent Skills
em si não exige Node.

## Agentes válidos na CLI

`claude-code`, `cursor`, `codex`, `github-copilot`, `opencode`, entre outros.
O identificador `copilot` **é inválido**: use `github-copilot`. Não existe
comando `npx skills check`; para checar instalação use `npx skills list`.

## Comandos universais

```bash
# descobrir sem instalar
npx skills find "file conversion"
npx skills add <owner/repo> -l
npx skills use <owner/repo>@<skill>            # mostra o prompt; não instala
npx skills use <owner/repo> --skill <skill> --agent claude-code

# instalar (escopo de projeto é o padrão)
npx skills add <owner/repo> -s <skill> -a claude-code -y
npx skills add <owner/repo> -s <skill> -a cursor -y
npx skills add <owner/repo> -s <skill> -a codex -y
npx skills add <owner/repo> -s <skill> -a github-copilot -y
npx skills add <owner/repo> -s <skill> -a opencode -y

# global, somente quando o escopo de projeto não faz sentido
npx skills add <owner/repo> -s <skill> -a claude-code -g -y

# listar, atualizar, remover
npx skills list -a <agent> --json
npx skills update <skill> -p -y          # projeto; -g para global
npx skills remove <skill> -a <agent> -y
```

Evite `--all`: ele instala todas as skills do pacote em todos os agentes.
Use `-s/--skill` e um `-a` por vez. Para desativar telemetria da CLI:
`DISABLE_TELEMETRY=1`.

## Instalação manual (fallback sem CLI)

| Agente | Projeto | Global | Teste de funcionamento |
|---|---|---|---|
| OpenCode | `.opencode/skills/<id>/`, `.agents/skills/<id>/`, `.claude/skills/<id>/` | `~/.config/opencode/skills/<id>/`, `~/.agents/skills/<id>/` | ferramenta `skill` com o `id`; reiniciar sessão se o cache mostrar versão antiga |
| Claude Code | `.claude/skills/<id>/` | `~/.claude/skills/<id>/` | `/reload-skills` se necessário; invocar `/<id>` ou pedir tarefa que dispare a `description` |
| Codex | `.agents/skills/<id>/` até a raiz do repo | `~/.agents/skills/<id>/` | `$<id>` ou comando `/skills`; reiniciar se não aparecer |
| Cursor | `.cursor/skills/<id>/` ou `.agents/skills/<id>/` | `~/.cursor/skills/<id>/`, `~/.agents/skills/<id>/` | lista `/` no Agent chat; conferir `SKILL.md` na pasta |
| GitHub Copilot | `.github/skills/<id>/`, `.claude/skills/<id>/`, `.agents/skills/<id>/` | `~/.copilot/skills/<id>/`, `~/.agents/skills/<id>/` | `/skills add <pasta>` no CLI; `gh skill` pode existir em versões recentes — confirmar com `gh skill --help` |

`~/.agents/skills/` é alias cross-runtime reconhecido por Codex, Cursor,
Copilot e OpenCode; é a opção mais portátil quando não se quer duplicar pastas.

## Como a skill é ativada

A `description` é o mecanismo principal, **não o único**:

- Claude Code / Cursor: `disable-model-invocation` no frontmatter pode exigir
  chamada explícita.
- Codex: `agents/openai.yaml` com `policy.allow_implicit_invocation`.
- OpenCode: `metadata.opencode/autoinvoke` e a permissão de ferramenta `skill`.
- Invocação explícita existe em todos: `@<id>`, `$<id>` ou `/<id>` conforme o host.

Esta skill usa apenas campos padrão de frontmatter (`name`, `description`,
`license`, `compatibility`, `metadata`). `metadata.opencode/autoinvoke` é
host-specific e deve ser ignorado, não copiado, por outros agentes. O corpo
também separa o que é OpenCode-only: `opencode --version`, `mcp.servers`,
subagentes nativos e `rtk init -g --opencode`. Em outro host, use o equivalente
do próprio agente ou marque a etapa como `Não executado`.

## Critério de saída

Para cada host: (1) `npx skills list -a <agent> --json` contém a skill;
(2) o `SKILL.md` na pasta declarava a versão esperada; (3) uma tarefa real
disparou a skill em sessão nova; (4) atualização e remoção foram testadas em
um projeto descartável. Se o loader mostrar versão antiga depois da
instalação, reinicie o host e abra sessão nova antes de concluir — cache de
sessão não é falha de publicação. Registre versão, host, comando, data e
resultado observado.
