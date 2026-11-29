# Regra de exclusão no Bitwarden — desenho curto

Status: aprovado - revisado por agente principal (big-pickle) em 2026-11-29

**Data:** 2026-11-29

## Intenção
Permitir remover apenas o que o próprio agente criou e errou, com aviso visível e aprovação explícita, sem esconder a ação em relatório longo e sem apagar credenciais.

## Objetivos
- Regra documentada na skill: exclusão só de artefatos criados explicitamente pelo agente e somente com aprovação explícita do usuário.
- Aviso de uma linha no topo da saída, antes de qualquer exclusão; nada de texto miúdo enterrado em relatório longo.
- Remover as quatro pastas extras de `Laudo Rapído` criadas pelo agente, mantendo a original.
- Falha fechada se qualquer pasta-alvo contiver itens.

## Não-objetivos
- Não excluir itens, credenciais ou pastas criadas pelo usuário.
- Não excluir a pasta correta original.
- Não expor ID de pasta, token ou conteúdo do cofre.
- Não publicar versão nova, commit, push ou deploy.

## Restrições
- Sem senha/token em chat, argv, arquivo servido ou saída de ferramenta; sessão existente ou cache DPAPI somente.
- `dry-run` por padrão; `-Commit` e `-ApprovedByUser` obrigatórios para escrever.
- Comparação ordinal; payload e saída tratados como UTF-8.
- `npm run build && npm run test:static` com `0 FAIL`.

## Abordagens
1. **Script dedicado e fixo** (escolhido): um `bitwarden-delete-duplicates.ps1` com alvos fixos, data de criação igual à da sessão, checagem de itens vazios e `-ApprovedByUser`. Vantagem: superfície mínima e impossível reutilizar para apagar qualquer coisa. Desvantagem: serve só a esta limpeza.
2. **Estender `bitwarden-ensure-folders.ps1` com `-DeleteDuplicates`**: menos arquivos, mas mistura criar e apagar no mesmo contrato e amplia o risco de uso indevido.
3. **Exclusão manual pelo proprietário**: mais segura, mas o usuário pediu explicitamente que o agente executasse com aprovação.

## Como ficou decidido
- Abordagem 1.
- Alvos: três pastas com `í` (U+00ED) e duas com `Í` (U+00CD); manter a mais antiga entre as de `í`.
- Critério de "criado pelo agente": nome exato conhecido do ledger + contagem conferida antes da ação; `creationDate` em 2026-11-29 apenas quando o `bw` o expõe (o local devolve só `name`/`object`/`id`).
- Antes de excluir: `bw list items --folderid <id>` para cada alvo; qualquer item ⇒ `blocked reason=has_items`.
- Aviso: `AVISO: ...` impresso antes da listagem e também no status sanitizado; IDs nunca impressos.
