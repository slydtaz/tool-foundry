# API Everything: compatibilidade entre agentes e hosts

Este documento trata **da instalação e execução da skill**, não da compatibilidade da API que ela gera. A API HTTP criada permanece independente do agente usado para escrevê-la.

## Princípio portátil

O pacote usa o padrão aberto Agent Skills: uma pasta por skill, `SKILL.md` na raiz, frontmatter YAML padrão, e referências/scripts opcionais ao lado. O arquivo principal não depende de modelo, fornecedor ou IDE. Entretanto, cada host escolhe seus próprios diretórios, mecanismos de descoberta, políticas de ferramentas, sintaxe de invocação e integração com terminal/rede.

Não adicione metadados proprietários ao frontmatter compartilhado apenas para forçar compatibilidade. Use arquivos auxiliares específicos do host quando documentados. Codex pode ler `agents/openai.yaml`; os demais hosts podem ignorá-lo com segurança.

## Matriz de hosts verificados

| Host | Projeto | Pessoal/global | Invocação/descoberta | Observações |
|---|---|---|---|---|
| OpenAI Codex (CLI/IDE) | `.agents/skills/api-everything/SKILL.md` | `~/.agents/skills/api-everything/SKILL.md` | `$api-everything` ou `/skills` | `/etc/codex/skills` é escopo de administração do sistema; não usar sem autorização. |
| Claude Code | `.claude/skills/api-everything/SKILL.md` | `~/.claude/skills/api-everything/SKILL.md` | `/api-everything` ou seleção automática | Custom skills são filesystem-based. `CLAUDE.md` não substitui o carregamento da skill. |
| OpenCode | `.opencode/skills/api-everything/SKILL.md`; também reconhece `.agents/skills` e `.claude/skills` | `~/.config/opencode/skills`; compatibilidade `~/.agents/skills` e `~/.claude/skills` | `@api-everything` ou seletor `/skills` | Confira as permissões de `skill` do agente selecionado. Evite cópias com IDs duplicados. |
| GitHub Copilot / VS Code Agent | `.github/skills/`, `.agents/skills/` ou `.claude/skills/` | `~/.copilot/skills/` ou `~/.agents/skills/` | Correspondência automática; peça explicitamente que use `api-everything` se necessário | Habilitação pode variar por superfície, conta e política organizacional. |
| Cursor | `.cursor/skills/` ou `.agents/skills/` | `~/.cursor/skills/` ou `~/.agents/skills/` | Correspondência/seleção no painel Skills | Para Cloud Agents, skills pessoais locais precisam de sincronização; skills de projeto no repositório são mais portáteis. |
| Gemini CLI | `.gemini/skills/` ou `.agents/skills/` | `~/.gemini/skills/` ou `~/.agents/skills/` | `/skills list`, `/skills reload` | Skills de workspace exigem workspace confiável. |
| Cline | `.cline/skills/` (também `.clinerules/skills/` ou `.claude/skills/`) | `~/.cline/skills/` | Auto seleção ou menu Skills | Não presumir que o diretório `.agents/skills` é reconhecido diretamente pelo Cline. |
| Roo Code | `.roo/skills/` ou `.agents/skills/` | `~/.roo/skills/` ou `~/.agents/skills/` | Auto seleção no modo compatível | `.roo/skills/` tem prioridade maior que `.agents/skills/`; skills mode-specific são opcionais. |

A matriz é um retrato das documentações oficiais consultadas nesta revisão. Antes de cada instalação, confira as docs da versão exata do host; caminhos, experimental flags e superfícies podem mudar.

## Recomendação prática para uso em vários agentes

- **Repositório compartilhado entre Codex, OpenCode, Cursor, Copilot/VS Code, Gemini CLI e Roo:** prefira `.agents/skills/` como cópia canônica onde o host a reconhece.
- **Claude Code:** instale também em `.claude/skills/` ou use um symlink quando suportado e validado pelo host; Claude Code documenta suporte a pastas de skill symlinkadas. Não assuma que todos os hosts seguem symlinks da mesma forma.
- **Cline:** use `.cline/skills/` para a instalação dedicada. Cline também reconhece `.claude/skills/`; confira a precedência da versão atual.
- Evite copiar cegamente a mesma skill em todo diretório que um host procura: isso pode criar IDs duplicados, shadowing ou versões divergentes. Prefira uma localização canônica por host e verifique a lista de skills após instalar.

## Configuração específica do Codex

`agents/openai.yaml` nesta skill é opcional e serve apenas para interface/metadados Codex. O corpo principal continua em `SKILL.md`. Invocação explícita em Codex CLI/IDE: digite `$` e escolha a skill, use `$api-everything`, ou consulte `/skills`. Codex seleciona automaticamente por `description` quando habilitado; a skill não concede permissões adicionais.

## Configuração específica do Claude Code

Use `.claude/skills/api-everything/SKILL.md` no projeto ou `~/.claude/skills/api-everything/SKILL.md` pessoalmente. Claude Code permite invocação direta `/api-everything` e seleção automática por descrição. Skills são carregadas sob demanda; referências só devem ser lidas quando relevantes. Não coloque `disable-model-invocation: true` se espera que Claude selecione a skill automaticamente. Campos extras de frontmatter do Claude Code devem ser adicionados somente quando houver um motivo concreto, pois não são universais.

Claude.ai/Cowork e Claude API são superfícies separadas: o arquivo local de Claude Code não aparece automaticamente nelas. A interface Claude.ai pode aceitar um ZIP de skill por seu fluxo próprio; envie o ZIP individual correspondente e verifique o estado de ativação na própria superfície. Não confunda upload de skill com acesso ao repositório local ou shell.

## O que esta compatibilidade garante (e o que não garante)

Garante uma estrutura portátil e instruções de uso para hosts que implementem Agent Skills. Não garante que todo host tenha shell, escrita de arquivos, browser, rede, subagentes, conectores, acesso a segredos ou deploy habilitados. A skill deve detectar e respeitar as ferramentas e permissões reais do host.

Não cria uma API por si só, não instala runtime/dependências, não publica endpoints e não conecta automaticamente servidores MCP. API gerada, integração do agente e implantação são etapas distintas.

## Fontes oficiais

- Agent Skills: https://agentskills.io/specification
- Codex: https://learn.chatgpt.com/docs/build-skills
- Claude Code: https://code.claude.com/docs/en/skills
- OpenCode: https://opencode.ai/docs/skills/
- GitHub Copilot: https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills
- VS Code: https://code.visualstudio.com/docs/agent-customization/agent-skills
- Cursor: https://cursor.com/help/customization/skills
- Gemini CLI: https://github.com/google-gemini/gemini-cli/blob/main/docs/cli/using-agent-skills.md
- Cline: https://github.com/cline/cline/blob/main/docs/customization/skills.mdx
- Roo Code: https://roocodeinc.github.io/Roo-Code/features/skills/
