# Problemas Conhecidos — autonomous-product-founder

**Versão:** 0.1.0-alpha.9
**Data:** 2026-11-24
**Origem:** https://tool-foundry-seven.vercel.app/skills/

## Estado atual

Não há problemas críticos ou altos pendentes na alpha.9. Os achados da revisão
da alpha.8 foram tratados: harness falso-verde, compatibilidade multi-plataforma
inverificável, documentação de teste desatualizada e verificações estáticas
insuficientes.

## Pendências

| # | Problema | Gravidade | Impacto | Próxima ação |
|---|---|---|---|---|
| K1 | T02–T20 e F6/F7 não executados | Médio | Sem evidência comportamental destes cenários | Executar em sessão nova com pedidos reais de usuário |
| K2 | Loader do OpenCode pode servir versão antiga em sessão já aberta | Médio | A versão carregada difere da publicada até reinício | Reiniciar o host e abrir sessão nova; conferir a versão exibida |
| K3 | PageSpeed sem medição | Baixo | Métrica de performance não verificada | Quando `PAGESPEED_API_KEY` estiver disponível no ambiente do usuário |

## Resolvidos

- Links HTTP do catálogo: respondem 200 na Vercel.
- Distribuição pública: versão publicada e promovida em produção.
- IDs reais de cliente: substituídos por placeholders no material público.
- Comandos inventados de CLI: removidos; guia usa `npx skills list` em vez de `npx skills check`.

## Limitações externas (não são defeitos)

- Nenhum segredo, token, cookie ou chave foi exposto. Pedidos de login, 2FA ou
  captcha são feitos ao usuário, nunca colados no chat.
- Não foi criada conta, domínio, cobrança nem repositório. Nenhum push ao
  GitHub foi feito; a publicação ocorre no projeto Vercel existente.

## Backup e restauração

O `opencode.json` global foi editado preservando todos os campos existentes
(plugins, providers e MCP); a chave `skills` foi adicionada sem sobrescrever
outras entradas. Antes de novas edições, faça uma cópia manual do arquivo.
Nenhuma outra skill, agente, plugin ou servidor MCP foi modificado.
