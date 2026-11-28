# Google Cloud, OAuth e API keys

Google Cloud exige separar dois mundos que parecem próximos, mas não são: **criação de OAuth
client e de consent screen acontece no navegador**, com o usuário; **IAM e API keys passam
pelos MCPs** `gcp-iam`, `gcp-apikeys` e `gcp-resourcemanager` quando o preflight mostra
`connected`. Misturar os dois gera client secret no chat ou papel concedido sem evidência.

## Divisão de responsabilidade

| operação | método | adaptador / ferramenta |
|---|---|---|
| listar projetos | MCP | `gcp-resourcemanager` (`search_projects`) |
| ler papel ou deny policy | MCP | `gcp-iam` (`list_roles`, `get_role`, `list_deny_policies`) |
| criar papel customizado ou deny policy | MCP + aprovação | `gcp-iam` (`create_role`, `update_deny_policy`) |
| conceder papel a principal (binding) | navegador + `handoff` | `n/d` no adaptador observado |
| criar, restringir e ler metadados de API key | MCP + aprovação | `gcp-apikeys` (`apikeys_create_key`, `apikeys_update_key`, `apikeys_get_key`) |
| obter o valor da API key | MCP local, sem impressão | `gcp-apikeys` (`apikeys_get_key_string`) → credential store |
| criar OAuth client e consent screen | navegador + `handoff` | `n/d`: não é operação de MCP |
| consentimento do usuário, 2FA e verificação | `handoff` | o usuário executa na página do Google |

Um projeto sem leitura confirmada em `search_projects` fica `n/d`. "Deve existir" não é
evidência. Nunca criar projeto, habilitar cobrança ou aceitar termos no lugar do usuário.

## OAuth client: browser-only

1. Preflight: confirmar projeto observado e escopos necessários; registrar o que é `n/d`.
2. `handoff`: abrir **APIs & Services → Credentials → Create credentials → OAuth client ID**
   e **OAuth consent screen** na conta do usuário. O usuário preenche nome, domínios
   autorizados e URIs de redirecionamento na página do Google.
3. O agente nunca digita senha, 2FA ou captcha e nunca pede que o usuário cole nada no chat.
   Seguir `browser-handoff.md`: `snapshot → identify blocked control → handoff → wait →
   snapshot → verify`.
4. Registrar **somente** client ID (sem secret), escopos realmente concedidos, data do
   consentimento e projeto correspondente. O secret fica na página do provedor ou no
   credential store local; nunca no ledger.
5. Verificar com uma chamada de leitura da capacidade autorizada (ex.: `sites_list` do
   `search-console`). Consentimento concedido não prova acesso; a leitura prova.

Consent screen em modo **Testing** tem limitações de validade de token; registrar como
limitação no ledger, não como erro do adaptador. Publicar o app externo é decisão do
usuário e mudança externa com aprovação explícita.

## Escopos mínimos

Pedir o menor escopo que resolva a capacidade. Nunca pedir `cloud-platform` amplo quando
basta um escopo de leitura.

| capacidade | escopo mínimo |
|---|---|
| ler Search Console | `https://www.googleapis.com/auth/webmasters.readonly` |
| enviar sitemap / submeter URL | `https://www.googleapis.com/auth/webmasters` |
| ler GA4 | `https://www.googleapis.com/auth/analytics.readonly` |
| ler AdSense | `https://www.googleapis.com/auth/adsense.readonly` |
| enviar e-mail de suporte | `https://www.googleapis.com/auth/gmail.send` |
| verificar recebimento de e-mail | `https://www.googleapis.com/auth/gmail.readonly` |
| qualquer outra coisa | `n/d` até o usuário definir a necessidade real |

Separar clientes por ambiente (teste e produção). Escopo adicional pedido depois de aprovado
exige novo consentimento e nova linha no ledger; não reaproveitar o consentimento antigo como
se cobrisse o novo.

## Segredo: onde fica e onde nunca fica

- O client secret e o valor de API key são guardados no PC via
  `scripts/credential-store.ps1` (`Set-SiteSetupCredential` com DPAPI
  `DataProtectionScope.CurrentUser`, `Read-Host -AsSecureString`, sem senha em argv).
- **Nunca** colocar client secret ou valor de API key em texto claro em `opencode.json`,
  `.env` versionado, `public/`, repositório, log, chat, screenshot ou evidência. Em
  `opencode.json` no máximo o **nome** de uma variável de ambiente de referência; o valor
  permanece no DPAPI ou no ambiente local.
- `gcp-apikeys.apikeys_get_key_string` devolve o valor da chave: usar apenas no canal local
  que alimenta o credential store. Não imprimir a resposta, não colar no ledger e não
  devolver ao chat. No ledger, registrar `presente`/`ausente` e o id da chave.
- Restrições de API key são obrigatórias: restringir por API e por origem/IP quando o
  provedor permitir; registrar as restrições observadas. Key sem restrição é achado de
  revisão, não atalho.
- Se um segredo for exposto em chat, log ou arquivo, tratar como incidente: não repetir o
  valor, recomendar revogação/rotação ao usuário via `handoff` e registrar o incidente sem o
  conteúdo.

## Gate e evidência

- Leitura de projeto, papel e metadados de chave: `read`, sem aprovação.
- Criação/edição de papel, chave, client ou consentimento: `external-mutation`, com
  aprovação explícita e rollback (desativar/excluir chave, excluir client, revogar papel).
- Exclusão de projeto ou chave em uso, troca de segredo que quebra produção:
  `irreversible` — confirmar impacto antes.
- `done` exige: client ID sem secret, escopos concedidos, data do consentimento, leitura de
  prova aprovada e contra-evidência avaliada (ex.: cliente criado em projeto diferente do
  esperado). Sem isso: `blocked`, `não executado` ou `n/d`.

## Rollback

- Revogar consentimento na página da conta do Google (`handoff`).
- Excluir OAuth client criado nesta execução, somente se o usuário confirmar que não está
  em uso.
- Desativar ou excluir a API key criada nesta execução; nunca apagar chave preexistente.
- Reverter papel customizado ou deny policy ao estado lido antes da mutação.
- Rollback não apaga o ledger: registrar o que foi removido, o que permaneceu e o motivo.
