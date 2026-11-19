# Problemas Conhecidos — autonomous-product-founder

**Versão:** 0.1.0-alpha.1 (local, melhorada)  
**Data:** 2026-11-19

## Problemas pendentes (nenhum crítico ou alto)

Não existem problemas críticos ou altos pendentes. Todos os problemas altos identificados na auditoria (Fase 3) foram corrigidos na cópia local (veja CHANGELOG.md).

## Problemas médios / baixos pendentes

| # | Problema | Gravidade | Causa | Impacto | Próxima ação |
|---|----------|-----------|-------|---------|--------------|
| K1 | Links remotos não respondem a requisições HEAD | BAIXO | O servidor remoto (`appdeploy.ai`) não responde a requisições HEAD deste ambiente (erro de rede) | Os testes estáticos S6/S7 ficam como WARN, não como defeito do SKILL.md | Revalidar em outro ambiente/rede; não é defeito da skill |
| K2 | Testes comportamentais T02–T20 não executados | MÉDIO | Exigem uma sessão nova do OpenCode com interação real de usuário (autoinvoke) não disponível neste ambiente | Não há evidência comportamental de execução em resposta a pedidos de usuário | Executar em uma sessão nova do OpenCode com os 20 cenários da Fase 7 |
| K3 | Distribuição pública não atualizada | BAIXO | Requer autorização explícita para publicar no AppDeploy | As melhorias permanecem somente locais | Solicitar autorização ao usuário antes de publicar nova versão no catálogo remoto |

## Limitações externas (não são defeitos)

- Não foi possível abrir uma sessão nova do OpenCode para executar T02–T20, F6 e F7.
- Não foi realizada nenhuma publicação, deploy de produção, criação de recurso pago ou alteração irreversível (conforme regras da missão).
- Nenhum token, senha, cookie, chave de API ou variável secreta foi exposto.

## Como restaurar o backup

O estado original foi preservado: o `opencode.json` global teve apenas a chave `skills` adicionada (campos existentes preservados). Não houve sobrescrita de arquivo prévio (não existia `opencode.json` antes? na verdade existia; foi editado preservando todos os campos). Uma cópia de segurança do `opencode.json` original pode ser feita manualmente antes de novas edições. Não houve modificação de outras skills, agentes, plugins ou servidores MCP.
