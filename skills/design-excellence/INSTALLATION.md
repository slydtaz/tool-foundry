# Instalação multiagente — Design Excellence 2.1.0

Instale a pasta completa `design-excellence/`. Não copie somente `SKILL.md`: as referências, scripts e templates são parte do pacote.

## Hosts com caminhos locais documentados

| Agente | Projeto | Global |
|---|---|---|
| OpenAI Codex | `.agents/skills/design-excellence/` | `~/.agents/skills/design-excellence/` |
| Claude Code | `.claude/skills/design-excellence/` | `~/.claude/skills/design-excellence/` |
| OpenCode | `.opencode/skills/design-excellence/` ou `.agents/skills/` | `~/.config/opencode/skills/design-excellence/` |
| Cursor | `.cursor/skills/design-excellence/` ou `.agents/skills/` | `~/.cursor/skills/design-excellence/` |
| GitHub Copilot | `.github/skills/design-excellence/` ou `.agents/skills/` | `~/.copilot/skills/design-excellence/` |
| Gemini CLI | `.gemini/skills/design-excellence/` ou `.agents/skills/` | `~/.gemini/skills/design-excellence/` |
| Roo Code | `.roo/skills/design-excellence/` ou `.agents/skills/` | `~/.roo/skills/design-excellence/` |
| Kiro | `.kiro/skills/design-excellence/` | `~/.kiro/skills/design-excellence/` |
| Google Antigravity | `.agents/skills/design-excellence/` | `~/.gemini/config/skills/design-excellence/` |
| Cline | `.cline/skills/design-excellence/` | `~/.cline/skills/design-excellence/` |
| Kilo Code | `.kilo/skills/design-excellence/` ou `.agents/skills/` | `~/.kilo/skills/design-excellence/` |
| Pi coding agent | `.pi/skills/design-excellence/` ou `.agents/skills/` | `~/.pi/agent/skills/design-excellence/` |
| Mistral Vibe Code | `.vibe/skills/design-excellence/` ou `.agents/skills/` | `~/.vibe/skills/design-excellence/` |
| Replit Agent | `.agents/skills/design-excellence/` | Não documentado no guia referenciado |

Os locais mudam entre CLI, IDE, cloud e sessões remotas. Consulte `references/AGENT-INTEGRATION.md` e a documentação atual antes de instalar.

## Instalador incluído (Python, sem dependências externas)

Execute na raiz extraída do ZIP. O padrão é projeto atual; o instalador não sobrescreve uma skill existente sem `--replace` e backup.

```powershell
# Prévia
py scripts/install_skill.py --agent codex --scope project --dry-run

# OpenAI Codex
py scripts/install_skill.py --agent codex --scope project

# Claude Code
py scripts/install_skill.py --agent claude-code --scope project

# Cline / Kilo / Pi / Mistral Vibe
py scripts/install_skill.py --agent cline --scope project
py scripts/install_skill.py --agent kilo-code --scope project
py scripts/install_skill.py --agent pi --scope project
py scripts/install_skill.py --agent mistral-vibe --scope project
py scripts/install_skill.py --agent replit-agent --scope project

# Instalação global de usuário
py scripts/install_skill.py --agent opencode --scope user

# Atualizar preservando cópia anterior
py scripts/install_skill.py --agent codex --scope project --replace
```

Agentes aceitos: `codex`, `claude-code`, `opencode`, `cursor`, `copilot`, `gemini-cli`, `roo-code`, `kiro`, `antigravity`, `cline`, `kilo-code`, `pi`, `mistral-vibe`, `replit-agent` (somente projeto) e `universal`. Use `--project` e `--home` para definir raízes. `--replace` cria backup com timestamp; revise-o antes de apagar.

O instalador só copia esta skill. Não instala UI/UX Pro Max, Impeccable, dependências npm, hooks, plugins, extensões, MCP servers ou configurações do agente.

## Agentes com outro fluxo de integração

- **Replit Agent:** a documentação atual descreve `.agents/skills` no projeto e também a área Skills do produto. O instalador usa apenas escopo de projeto; o caminho de usuário não está documentado.
- **Windsurf:** converta apenas as instruções necessárias em regras/workflows compatíveis com a versão atual do Cascade. Não é instalação nativa completa de Agent Skills. Hooks Cascade são executáveis e exigem revisão e autorização separadas.
- **OpenAI Responses/Agents API:** anexe o ZIP de skill à execução Shell suportada ou coloque a pasta no sandbox e registre seu diretório-pai em `environment.capability_directories` para Agents API self-hosted. Não confunda com instalação local do Codex.
- **Claude.ai:** use fluxo de importação de skills/plugins do produto; `.claude/skills` é caminho do Claude Code, não o mecanismo de importação do Claude.ai.
- **Devin, Qoder, Trae e outros:** utilize adaptador de upstream ou instruções de repositório somente quando a versão atual documentar o formato. A conversão reduzida não garante a mesma experiência de skills.

## Instalação manual

PowerShell (exemplo Codex):

```powershell
New-Item -ItemType Directory -Force .agents\skills | Out-Null
Copy-Item -Recurse .\design-excellence .\.agents\skills\design-excellence
```

Linux/macOS:

```bash
mkdir -p .agents/skills
cp -R design-excellence .agents/skills/design-excellence
```

Se já existir destino, faça comparação/mesclagem ou use `--replace` para backup antes da cópia.

## Integrações especialistas opcionais

### UI/UX Pro Max

O projeto upstream documenta `ui-ux-pro-max-cli` e `uipro init --ai <provider>`. Confirme o provider disponível na versão instalada. Só execute depois de revisão e autorização: `npx ui-ux-pro-max-cli init --ai codex`.

### Impeccable

O upstream documenta `npx impeccable install` e `npx impeccable update`. O instalador pode modificar hooks/configurações e baixar um engine; revisar antes e pedir autorização.

A skill orquestradora nunca instala automaticamente especialistas ausentes. Leia `references/INTEGRATION-CATALOG.md` para papéis, limites e licenças.

## Uso e recarga

- Codex: confira a lista de skills da sessão; a sintaxe `$design-excellence` é específica do cliente.
- Claude Code: `/design-excellence` ou ativação automática se a skill for descoberta.
- OpenCode: use `@design-excellence` ou o `skill` tool com ID exato.
- Cline: Skills panel / slash picker.
- Kilo Code: `/`/Skills list, verificando mode e filtros.
- Pi: `/skill:design-excellence` quando skill commands estiverem habilitados.
- Replit Agent: descoberta automática a partir de `.agents/skills` ou seleção no Skills pane.
- Mistral Vibe Code: `/skills`, `/design-excellence` ou `/reload` conforme CLI atual.
- Cursor, Copilot, Gemini, Roo, Kiro e Antigravity: use descoberta/lista nativa.
- Replit, Windsurf, Claude.ai e agentes cloud: siga o fluxo do produto; uma pasta local não implica disponibilidade remota.

## Verificação

```bash
python scripts/validate_package.py
python scripts/discover_design_integrations.py --project . --format text
python -m unittest discover -s tests -v
```

Esses testes verificam pacote/instalador/inventário, não uma sessão real de cada agente nem o sucesso de instalação em cada conta.
