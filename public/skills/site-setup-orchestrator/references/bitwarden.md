# Bitwarden (MCP local, sem segredo no modelo)

O servidor é `@bitwarden/mcp-server@2026.7.0`, **local-only**. Nunca hospedar,
nunca expor em rede, nunca gravar atribuição de `BW_SESSION` em arquivo público.
Nunca colocar token de sessão em `.env` versionado, log, evidência ou chat.

**reuse-before-create:** antes de `create_folder` ou de gravar um item, conferir se já
existem pasta e título idênticos e reutilizá-los; nunca criar duplicata. Consulta que
falha não conta como "não existe".

## Permissões mínimas

`bitwarden_* = deny`; liberar apenas `unlock`, `status`, `sync`, `create_folder`.
`create_item`, `get`, `list`, `generate`, `get_send` e ferramentas de administração
permanecem `deny` porque devolvem ou recebem conteúdo secreto.

Configuração medida em 2026-11-28:

```jsonc
"permissions": [
  { "action": "bitwarden_*", "resource": "*", "effect": "deny" },
  { "action": "bitwarden_unlock", "resource": "*", "effect": "allow" },
  { "action": "bitwarden_status", "resource": "*", "effect": "allow" },
  { "action": "bitwarden_sync", "resource": "*", "effect": "allow" },
  { "action": "bitwarden_create_folder", "resource": "*", "effect": "allow" }
]
```

## Unlock

`bitwarden.unlock()` abre o diálogo nativo do Windows; a senha mestre não entra
no MCP, no modelo nem no chat. Se o cofre estiver `unauthenticated`, chamar
`status` antes de `unlock`; nunca pedir a senha no chat. Se o ambiente não tiver
interface gráfica, o estado é `blocked`, não `done`.

## reuse-before-create

Subpastas seguem o padrão `Sub products Online accounts/<produto>` (ex.:
`Sub products Online accounts/destrava tech`). A pasta pai precisa existir antes
da subpasta; o nome completo é o caminho com `/`, não uma pasta independente.

Antes de cada `create_folder`, conferir se o caminho completo já existe com
`scripts/bitwarden-list.ps1` (o MCP não expõe `list`). Se existir, reutilizar e
registrar `já existia`; nunca criar duplicata. Se a consulta falhar ou não houver
leitura confiável, marcar `blocked` e perguntar — ausência de evidência não é
evidência de ausência. O mesmo vale para projeto Vercel (`reuse-before-create`
em `vercel.md`).

## Cache de sessão (somente token)

`scripts/bitwarden-session.ps1` guarda **apenas o token** gerado por `bw unlock
--raw`, com DPAPI `CurrentUser`, ACL restrita ao arquivo e TTL de 30 min. A senha
mestre nunca é persistida. O fluxo é `cache → unlock visível → list`: o cache é
tentado primeiro; se `bw list folders` falhar com token vindo do cache, ele é
invalidado, o proprietário digita a senha na janela visível e a listagem é
repetida uma vez. `bw lock`, `-Clear`, expiração ou arquivo corrompido também
invalidam o cache. O agente lê só presença/ausência e status sanitizado — nunca
o valor do token.

## Exclusão controlada (somente o que o agente criou)

`scripts/bitwarden-delete-duplicates.ps1` existe apenas para limpar duplicatas que o próprio agente criou e confirmou no ledger. Regras:

- **Aprovação explícita:** `-ApprovedByUser` e `-Commit` são obrigatórios; sem eles o script devolve `DRY_RUN` ou `blocked reason=approval_required`.
- **Aviso no topo:** a primeira linha é sempre `AVISO: ...`, impressa antes de qualquer leitura ou exclusão. Nunca esconder a intenção de excluir em texto miúdo no fim de relatório longo.
- **Sem credenciais:** antes de excluir, `bw list items --folderid <id>` deve devolver lista vazia para cada pasta-alvo; qualquer item ⇒ `blocked reason=has_items`. A skill nunca apaga itens, apenas pastas vazias criadas pelo agente.
- **Escopo fixo:** apenas os dois nomes exatos conhecidos (`í` U+00ED e `Í` U+00CD). Se `creationDate` existir, a data precisa ser a da sessão e a mais antiga é mantida; o `bw` local devolve só `name`/`object`/`id`, e nesse caso mantém-se a primeira ocorrência correta registrada no ledger. Qualquer contagem diferente ⇒ `blocked reason=unexpected_state`.
- **Sanitização:** nenhum ID, token ou conteúdo do cofre em stdout ou arquivo de status; a sessão vem do cache DPAPI ou do ambiente local.

## list → ensure → verify (comandos locais)

1. `bitwarden-list.ps1 -OutputPath <json> -StatusPath <txt>`: unlock com prompt
   visível, `bw list folders` e saída com **somente** nomes/count. `stderr` do
   unlock não é redirecionado; a senha é digitada pelo proprietário na janela.
2. `bitwarden-ensure-folders.ps1 -Product <produto> [-Commit]`: compara o
   caminho completo com `[StringComparison]::Ordinal`. Sem `-Commit`, nada é
   criado. Com `-Commit`, cria por stdin UTF-8, relista e só registra `presente`
   quando o nome exato aparece.
3. Verificação: ler o arquivo de status, nunca a resposta bruta do `bw`.
   Acento divergente (ex.: `Laudo Rapído` gravado como mojibake) é divergência,
   não equivalência: marcar `blocked` até correção explícita.

`agent-command-runner.ps1` abre esses comandos em janela visível via shim `.cmd`
e grava só status sanitizado. Para conferência visual, `-OpenUrl
https://vault.bitwarden.com/#/folders` abre a vault web **somente leitura**; se
ela ficar presa no `spinner`, o runner local continua sendo a fonte confiável.
Nunca usar a vault web como autorização para criar: sem status `presente`,
estado `blocked`. Senha, 2FA, captcha, `BW_SESSION` e client secret nunca entram
no chat, no repositório, em argv ou em arquivo servido.

## Gravação de item

Modelo pode gravar e-mail, URL, título e notas **não-secretas**. A senha é gerada
por `scripts/bitwarden-vault.ps1` na máquina do usuário; o modelo recebe apenas
`presente`, `já existia` ou `falhou`. **senha nunca no modelo** — se um plano
pedir `create_item` com valor de senha como argumento, parar e marcar `blocked`.

`bw create` recebe JSON codificado em base64 (medido por `bw create --help`);
o script converte `ConvertTo-Json` → UTF8 → base64 antes de enviar via stdin.
Nunca imprimir o JSON nem a resposta do `bw`.

## dry-run

Sem `-Commit`, `bitwarden-vault.ps1` devolve `dry-run: nenhum item criado` e não
chama `bw create`. `-Commit` exige aprovação explícita do proprietário com pasta,
título e rollback conhecidos. A senha gerada vai para `bw create` por **stdin**,
nunca por argv, log ou stdout.

## Evidência

Registrar data, provedor, pasta/título (não-secretos), método e estado. Nunca
registrar valor de senha, token de sessão ou resposta completa do `bw`. Se o
cofre estiver bloqueado ou `BW_SESSION` ausente no ambiente local, escrever
`blocked`; nunca `done` por inferência.
