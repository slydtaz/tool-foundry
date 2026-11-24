# Tipos de ferramenta e como tratar cada um

Antes de instalar qualquer coisa, classifique corretamente o item. Não confunda instalação de skill com instalação de plugin ou configuração de servidor MCP.

| Tipo | O que é | Como instalar | Como atualizar | Como remover | Teste de funcionamento |
|------|---------|---------------|----------------|--------------|------------------------|
| **Skill (OpenCode)** | Pasta com `SKILL.md`, descoberta via catálogo ou arquivos locais | Instale por pasta (`.opencode/skills/<id>/` no projeto, `~/.config/opencode/skills/<id>/` global) ou informe a URL/fonte no `opencode.json`. **Carregar por ID é chamada da ferramenta `skill` em runtime**, não campo do config | Substitua a pasta ou a URL pela versão auditada | Remova a pasta ou a entrada de config | Ferramenta `skill` com o ID em sessão nova; `SKILL.md` contém a versão esperada |
| **MCP server** | Servidor que expõe ferramentas ao OpenCode via protocolo MCP | Adicione em `mcp.servers` do `opencode.json` (OpenCode v2), preferencialmente escopo do projeto | Atualize a URL/versão no `mcp.servers` | Remova a entrada de `mcp.servers` | Liste as ferramentas expostas e execute uma delas |
| **Plugin OpenCode** | Extensão do OpenCode que adiciona capacidades | Instale via mecanismo oficial de plugins do OpenCode | Siga a documentação oficial do plugin | Desinstale via mecanismo oficial | Verifique as novas capacidades expostas |
| **CLI / pacote npm** | Ferramenta de linha de comando ou biblioteca | `npm install` (projeto) ou `npm install -g` (global) apenas após auditoria | `npm update` / reinstale versão nova | `npm uninstall` | Execute `--version` e um comando de smoke test |
| **CLI de eficiência** | Proxy de saída para reduzir tokens (ex.: RTK) | Instale a partir do fork/origem auditado; configure o host só após smoke test | Atualize a versão conferida e repita o smoke test | Desative o hook e remova o binário | `rtk --version`, `rtk gain` e um wrapper simples, comparando com o comando direto |
| **Bundle / template** | Conjunto de arquivos de projeto ou esqueleto | Baixe do repositório oficial e extraia no diretório alvo | Substitua pelos arquivos da nova versão | Delete o diretório extraído | Verifique a estrutura e rode os scripts de validação do template |

Para cada ferramenta, verifique: compatibilidade, documentação oficial, dependências, permissões, licença, origem, riscos de segurança, método de instalação, método de atualização, método de remoção e teste de funcionamento. Nunca instale dependências desconhecidas sem inspecionar sua origem e comportamento.

Atenção extra com MCP local: depois de OAuth/setup, o host pode continuar
usando um processo antigo com configuração em cache. Reinicie o host e confirme
as ferramentas em sessão nova; use o CLI do pacote para separar falha de
credencial de falha de processo. Detalhes em `references/tool-efficiency.md`.

## Comandos reais da Skills CLI por host

Use `-a` com um agente por vez; `-s/--skill` escolhe a skill dentro do pacote. Escopo de projeto é o padrão; `-g` é global.

```bash
# instalar (mesmo pacote, cinco hosts)
npx skills add <owner/repo@skill> -s <skill> -a claude-code -y
npx skills add <owner/repo@skill> -s <skill> -a cursor -y
npx skills add <owner/repo@skill> -s <skill> -a codex -y
npx skills add <owner/repo@skill> -s <skill> -a github-copilot -y
npx skills add <owner/repo@skill> -s <skill> -a opencode -y

# listar / atualizar / remover
npx skills list -a claude-code --json
npx skills update <skill> -p -y          # -g para global
npx skills remove <skill> -a opencode -y
```

**Atenção:** `-a copilot` é inválido — o ID correto é `github-copilot`. Não existe `npx skills check`; para verificar instalação use `npx skills list -a <agent> --json`. Detalhes e fallback manual em `platform-install.md`.

## Verificação de versão

Antes e depois de cada operação, registre: `npx skills --version`, saída de `npx skills list -a <agent> --json`, campo `version` do `SKILL.md` na pasta instalada e resultado da ferramenta `skill` em sessão nova. Se o host mostrar versão antiga, reinicie-o e abra sessão nova antes de concluir — cache de sessão não é falha de publicação.

## Critério de saída

Para cada ferramenta: classe identificada na tabela; fonte e licença verificadas; comando real executado com saída salva (instalação, listagem, atualização e remoção testadas em projeto descartável); versão conferida no `list --json` e no `SKILL.md`; ativação observada em sessão nova. Comando inexistente ou ID de agente inválido invalidam o teste.

## Registro

```text
Ferramenta / classe: <nome> — <linha da tabela>
Fonte: <repositório/URL> — licença: <tipo> — versão: <valor>
Host e ID usado em -a: <claude-code|cursor|codex|github-copilot|opencode>
Comandos executados: <instalar | listar | atualizar | remover> → <saída resumida>
Verificação: npx skills --version → <valor> | list --json → <valor> | SKILL.md → <valor>
Ativação em sessão nova: <como foi observada>
Estado: <Aprovado | Bloqueado — ...> — data: <YYYY-MM-DD>
```
