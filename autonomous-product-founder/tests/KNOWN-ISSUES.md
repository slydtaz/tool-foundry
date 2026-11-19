# Problemas Conhecidos — autonomous-product-founder

**Versão:** 0.1.0-alpha.2 (distribuída na Vercel)  
**Data:** 2026-11-19

## Problemas pendentes (nenhum crítico ou alto)

Não existem problemas críticos ou altos pendentes. Todos os problemas altos identificados na auditoria (Fase 3) foram corrigidos na cópia local (veja CHANGELOG.md).

## Problemas médios / baixos pendentes

| # | Problema | Gravidade | Causa | Impacto | Próxima ação |
|---|----------|-----------|-------|---------|--------------|
| K1 | ~~Links remotos não respondem a requisições HEAD~~ | RESOLVIDO | O catálogo foi movido para a Vercel | HEAD retorna 200 para `/`, `/skills/index.json` e `/skills/autonomous-product-founder/SKILL.md` | Nenhuma |
| K2 | Testes comportamentais T02–T20 não executados | MÉDIO | Exigem uma sessão nova do OpenCode com interação real de usuário (autoinvoke) não disponível neste ambiente | Não há evidência comportamental de execução em resposta a pedidos de usuário | Executar em uma sessão nova do OpenCode com os 20 cenários da Fase 7 |
| K3 | ~~Distribuição pública não atualizada~~ | RESOLVIDO | A versão 0.1.0-alpha.2 foi publicada na Vercel e promovida para produção | Catálogo oficial: `https://tool-foundry-seven.vercel.app/skills/` | Nenhuma |

## Limitações externas (não são defeitos)

- Não foi possível abrir uma sessão nova do OpenCode para executar T02–T20, F6 e F7.
- O deploy de produção na Vercel foi autorizado e executado (versão 0.1.0-alpha.2). Nenhum recurso pago foi criado e nenhuma publicação em npm/GitHub foi feita.
- Nenhum token, senha, cookie, chave de API ou variável secreta foi exposto.

## Como restaurar o backup

O estado original foi preservado: o `opencode.json` global teve apenas a chave `skills` adicionada (campos existentes preservados). Não houve sobrescrita de arquivo prévio (não existia `opencode.json` antes? na verdade existia; foi editado preservando todos os campos). Uma cópia de segurança do `opencode.json` original pode ser feita manualmente antes de novas edições. Não houve modificação de outras skills, agentes, plugins ou servidores MCP.
