# MCP Everything: compatibilidade entre agentes e clientes MCP

## Duas compatibilidades independentes

1. **Skill host:** o aplicativo que carrega este pacote Agent Skills para orientar o agente que escreve/corrige o servidor (Codex, Claude Code, OpenCode etc.).
2. **MCP client host:** o aplicativo que efetivamente se conecta ao servidor MCP gerado (pode ser o mesmo produto, outro host ou uma aplicação própria).

Não presuma que, por um host aceitar `SKILL.md`, ele também seja cliente MCP, suporte Streamable HTTP, OAuth, elicitation, Tasks ou MCP Apps. Verifique separadamente os dois lados.

## Onde instalar esta skill

| Host | Projeto | Pessoal/global | Invocação/descoberta | Notas |
|---|---|---|---|---|
| OpenAI Codex (CLI/IDE) | `.agents/skills/mcp-everything/SKILL.md` | `~/.agents/skills/mcp-everything/SKILL.md` | `$mcp-everything` ou `/skills` | A instalação da skill não registra um MCP server em Codex. |
| Claude Code | `.claude/skills/mcp-everything/SKILL.md` | `~/.claude/skills/mcp-everything/SKILL.md` | `/mcp-everything` ou auto seleção | Configurar servidores MCP no Claude Code é outra etapa; confira docs atuais e permissões. |
| OpenCode | `.opencode/skills/` ou `.agents/skills/` | `~/.config/opencode/skills/` ou `~/.agents/skills/` | `@mcp-everything` ou seletor | A configuração de MCP servers do OpenCode não é a localização de Agent Skills. |
| GitHub Copilot / VS Code Agent | `.github/skills/`, `.agents/skills/` ou `.claude/skills/` | `~/.copilot/skills/` ou `~/.agents/skills/` | Auto matching / seletor | A conexão MCP e a skill são customizações distintas. |
| Cursor | `.cursor/skills/` ou `.agents/skills/` | `~/.cursor/skills/` ou `~/.agents/skills/` | Auto matching / painel Skills | Confirme se o host/client MCP suporta o transporte e auth usados pelo servidor. |
| Gemini CLI | `.gemini/skills/` ou `.agents/skills/` | `~/.gemini/skills/` ou `~/.agents/skills/` | `/skills list`, `/skills reload` | Conectores/servidores MCP são configurados separadamente das skills. |
| Cline | `.cline/skills/` ou `.claude/skills/` | `~/.cline/skills/` | Auto matching / menu Skills | A skill orienta a criação; o MCP server precisa ser registrado no cliente compatível. |
| Roo Code | `.roo/skills/` ou `.agents/skills/` | `~/.roo/skills/` ou `~/.agents/skills/` | Auto matching | Configure MCP servers separadamente no Roo Code. |

## Instruções por host (skill host)

- **Codex:** instale em `.agents/skills/mcp-everything/` no repositório ou `~/.agents/skills/mcp-everything/` no escopo pessoal; invoque `$mcp-everything` ou selecione em `/skills`. `agents/openai.yaml` apresenta nome/descrição na UI, mas não conecta o servidor.
- **Claude Code:** instale em `.claude/skills/mcp-everything/` ou `~/.claude/skills/mcp-everything/`; invoque `/mcp-everything`. Não confunda a skill com a configuração `mcpServers` de Claude Code. O usuário ainda precisa registrar/autorizar o servidor quando a implementação estiver pronta.
- **OpenCode:** use `.opencode/skills/` ou diretórios compatíveis `.agents/skills`/`.claude/skills`; invocação `@mcp-everything`. MCP server configuration é uma feature separada em OpenCode.
- **Copilot/VS Code e Cursor:** use a localização de skills do host; depois configure o MCP client usando o formato que a versão do IDE/host documenta. Não presuma que a CLI, IDE, Cloud Agent e code review partilhem os mesmos conectores ou configs.
- **Gemini CLI, Cline e Roo Code:** usam `SKILL.md` em caminhos próprios e podem fornecer controles de confiança/ativação. Confirme que o usuário autorizou ler os recursos empacotados e que o cliente MCP alvo é suportado.

## Instalação em vários agentes

Para manter uma cópia compartilhada em um repositório, `.agents/skills/` é um caminho de interoperabilidade útil para Codex, OpenCode, Cursor, Copilot/VS Code, Gemini CLI e Roo Code. Claude Code precisa da sua localização `.claude/skills/`; Cline recomenda `.cline/skills/` e também reconhece `.claude/skills/`. Ao instalar cópias adicionais, evite IDs duplicados ou divergentes em locais que um mesmo host varre simultaneamente. Se usar symlink, confirme suporte do host e mantenha `name` igual ao ID do diretório.

## Limites importantes

- Claude Code e Claude.ai/Cowork/API são superfícies diferentes, com instalação e permissões diferentes. Upload do ZIP de skill no Claude.ai não registra automaticamente MCP servers em Claude Code.
- Copiar a skill para Codex não adiciona um servidor à configuração MCP do Codex; a conexão exige um arquivo/registro de servidor separado, conforme a documentação vigente.
- O servidor MCP remoto/local deve ser testado com o cliente exato, versão, revisão do protocolo, transporte e flow de autorização alvo.
- Se o host alvo não tiver cliente MCP ou não suportar um recurso opcional, não afirme que ele consegue conectar. Escolha um cliente com suporte documentado ou entregue instruções para integração do lado do aplicativo.

## Fontes oficiais

- Agent Skills: https://agentskills.io/specification
- Codex Skills: https://learn.chatgpt.com/docs/build-skills
- Claude Code Skills: https://code.claude.com/docs/en/skills
- OpenCode Skills: https://opencode.ai/docs/skills/
- OpenCode MCP servers: https://opencode.ai/docs/mcp-servers/
- GitHub Copilot Skills: https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills
- VS Code Agent Skills: https://code.visualstudio.com/docs/agent-customization/agent-skills
- Cursor Skills: https://cursor.com/help/customization/skills
- Gemini CLI Skills: https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/using-agent-skills.md
- Cline Skills: https://github.com/cline/cline/blob/main/docs/customization/skills.mdx
- Roo Code Skills: https://roocodeinc.github.io/Roo-Code/features/skills/
