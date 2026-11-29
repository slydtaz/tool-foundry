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

Antes de cada `create_folder`, conferir se o caminho completo já existe: pedir
ao proprietário para executar `bw list folders` no terminal local dele (o MCP
não expõe `list`) ou conferir na interface do cofre. Se existir, reutilizar e
registrar `já existia`; nunca criar duplicata. Se a consulta falhar ou não houver
leitura confiável, marcar `blocked` e perguntar — ausência de evidência não é
evidência de ausência. O mesmo vale para projeto Vercel (`reuse-before-create`
em `vercel.md`).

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
