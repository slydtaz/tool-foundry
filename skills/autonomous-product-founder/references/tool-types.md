# Tipos de ferramenta e como tratar cada um

Antes de instalar qualquer coisa, classifique corretamente o item. Não confunda instalação de skill com instalação de plugin ou configuração de servidor MCP.

| Tipo | O que é | Como instalar | Como atualizar | Como remover | Teste de funcionamento |
|------|---------|---------------|----------------|--------------|------------------------|
| **Skill (OpenCode)** | Arquivo `SKILL.md` com instruções para o agente, descoberto via catálogo ou local | Referencie no `opencode.json` (global) ou no escopo do projeto; carregue por ID | Baixe nova versão do mesmo catálogo/URL e substitua a referência | Remova a referência do `opencode.json` | Tente descobrir e carregar pelo ID em uma sessão nova |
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
