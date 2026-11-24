# Eficiência de ferramentas — tokens, custo e ruído

Use na Fase 5 (manifesto de ferramentas). Além de escolher ferramentas que
executem o produto, escolha ferramentas que tornem o trabalho do agente mais
barato e confiável.

## Categorias a pesquisar

| Categoria | Exemplo | Benefício | Risco a auditar |
|---|---|---|---|
| Proxy de comandos shell | RTK (Rust Token Killer) | Saída compacta de `git`, `read`, `grep`, `test`, `lint` | Origem/fork errado, hook que altera comandos, perda de detalhes importantes |
| Roteador/proxy de modelos | omniroute e equivalentes | Comparação de modelos gratuitos, quota, cache | Escopo excessivo, chaves em log, dependência de serviço local |
| Catálogo de skills/MCP | Tool Foundry e equivalentes | Descoberta e versionamento | Catálogo grande consome contexto; instalar tudo sem necessidade |
| Filtros de saída | wrappers de log, diff resumido | Menos tokens em logs longos | Esconder erro relevante; sempre guardar o log completo |

## RTK — verificação antes de usar

1. Confirme o projeto/fork correto. O fork citado em ambientes locais é
   `akillness/rtk`, que acompanha `rtk-ai/rtk`; o `install.sh` pode baixar
   artefatos do projeto original. Leia o script antes de executar.
2. Verifique a instalação com `rtk --version`. Se o comando não existir ou for
   outro pacote com o mesmo nome, **pare** e corrija a origem.
3. Faça smoke test: `rtk gain` (quando disponível) e um wrapper simples como
   `rtk git status`. Compare com o comando direto.
4. Só depois configure integração automática com o host, se existir. Em
   OpenCode, a opção documentada localmente é `rtk init -g --opencode`.
5. Registre no manifesto: versão, origem, licença, comando de remoção e o que
   muda na saída.
6. Nunca redirene segredos (`.env`, tokens, credenciais) para ferramentas de
   compressão ou logs de terceiros.

## Regras

- Ferramenta de eficiência não substitui verificação: se um wrapper esconde um
  erro, rode o comando completo antes de declarar sucesso.
- Não instale várias ferramentas sobrepostas "para testar". Escolha uma,
  meça, mantenha ou remova.
- MCPs e catálogos consomem contexto só por existirem. Ative apenas o
  necessário pela fase atual e prefira escopo de projeto a escopo global.
- Após login OAuth ou escrita de config, **reinicie o host** e confirme as
  ferramentas em sessão nova. `loadConfig()` em cache pode fazer credenciais
  válidas parecerem inválidas; teste o CLI do pacote para isolar a causa.
- Documente o retry com evidência: comando, saída, versão e resultado.

## Critério de aprovação

A ferramenta entra no manifesto quando: origem auditada, versão conferida,
smoke test executado, permissões entendidas, impacto no contexto medido e
procedimento de remoção registrado. Caso contrário: **Bloqueado** com
justificativa.
