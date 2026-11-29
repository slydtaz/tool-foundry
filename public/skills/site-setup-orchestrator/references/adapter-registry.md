# Registro de adaptadores

Fonte única para responder `adapter(serviço, capacidade) -> mcp | browser | handoff`. Se uma
capacidade não está nesta tabela, ela não está contratada: registre `n/d` e pare antes de
improvisar.

Regras de leitura:

- A coluna `MCP` traz o nome real do adaptador (`github`, `vercel`, `gcp-iam`,
  `gcp-apikeys`, `gcp-resourcemanager`, `search-console`, `make`) e as ferramentas que
  provam a capacidade. Estar no catálogo não significa funcional: o preflight classifica
  cada adaptador como `connected`, `needs authentication`, `failed` ou `missing`, e a
  primeira chamada é sempre de leitura.
- `n/d` na coluna `MCP` significa que nenhum adaptador observado expõe a capacidade. Não
  invente ferramenta, não presuma permissão e não troque o nome por um comando de CLI sem
  aprovação.
- A coluna `fallback` só aceita `agent-browser` (ação segura e reversível no navegador) ou
  `handoff` (login, 2FA, captcha, consentimento, pagamento, senha ou escrita de segredo).
  `handoff` também cobre CLI local com aprovação quando o MCP não expõe a capacidade; a CLI
  nunca aparece na coluna `MCP` e o MCP continua sendo o primeiro caminho. `agent-browser`
  nunca substitui `handoff` quando há credencial na tela.
- A coluna `gate` usa as classes de `approval-and-evidence.md`: `read`,
  `reversible-write`, `external-mutation` ou `irreversible`. Toda linha que não é `read`
  exige **aprovação explícita por item antes da execução** e rollback descrito; a aprovação
  do plano não substitui esse gate.
- A coluna `evidência` descreve o efeito observável que vira linha do ledger. Status HTTP,
  mensagem de sucesso e "parece pronto" não são evidência.

## Tabela autoritativa

| serviço | capacidade | MCP | fallback | gate | evidência |
|---|---|---|---|---|---|
| GitHub | localizar repositório e branch | `github` (`search_repositories`, `list_branches`, `get_file_contents`) | `agent-browser` | `read` | `owner/repo`, branch padrão e SHA observados na resposta |
| GitHub | ler commits, PR e diff | `github` (`list_commits`, `get_commit`, `list_pull_requests`, `pull_request_read`) | `agent-browser` | `read` | número do PR, estado, SHA de origem e de destino |
| GitHub | inspecionar workflow e nomes de secrets referenciados | `github` (`get_file_contents`, `search_code`) | `agent-browser` | `read` | nomes `secrets.X` extraídos do workflow, sem valor algum |
| GitHub | confirmar presença de secret do repositório | `n/d` (o adaptador observado é somente leitura) | `handoff` | `read` | `presente`/`ausente` por nome, verificado na página do provedor; conteúdo sempre `n/d` |
| GitHub | criar ou alterar secret | `n/d` | `handoff` | `external-mutation` | nome `presente` na página, data e origem; valor nunca lido nem registrado |
| GitHub | commit, push ou merge | `n/d` (escrita não exposta no adaptador observado) | `handoff` (CLI local com aprovação) | `external-mutation` | `get_commit`/`list_branches` confirmam o SHA no remoto após o push |
| GitHub | force-push em histórico compartilhado | `n/d` (escrita não exposta no adaptador observado) | `handoff` (CLI local com aprovação) | `irreversible` | confirmação explícita por escrito, alternativa `git revert` recusada e SHA remoto conferido depois |
| Vercel | ler projeto, deployments e origem git | `vercel` (`list_projects`, `get_project`, `list_deployments`, `get_deployment`, `get_git_deployment_context`) | `agent-browser` | `read` | projeto, deployment id, commit, branch e repositório do deployment |
| Vercel | listar env vars e ambientes | `vercel` (`get_project_env`, `filter_project_envs`) | `agent-browser` | `read` | nomes e escopos (`production`, `preview`, `development`); valor nunca é lido nem impresso |
| Vercel | criar ou editar env var | `vercel` (`create_project_env`, `edit_project_env`) | `handoff` | `external-mutation` | nome presente no ambiente esperado e comportamento que só existe com a variável; valor registrado como `presente` |
| Vercel | deploy de preview ou produção | `vercel` (`create_deployment`) | `handoff` (CLI local com aprovação: `vercel deploy`) | `external-mutation` | deployment `READY`, com commit/branch esperados, acessível na URL |
| Vercel | promover para produção | `vercel` (`request_promote`, `list_promote_aliases`) | `handoff` (CLI local com aprovação: `vercel promote`) | `external-mutation` | alias de produção aponta para o deployment promovido e markers conferidos na URL |
| Vercel | rollback de produção | `vercel` (`request_rollback`) | `agent-browser` | `external-mutation` | deployment anterior servindo o alias de produção, com data e id |
| Vercel | criar conta com identidade de suporte | `n/d` (criação de conta é só na interface) | `handoff` | `external-mutation` | conta visível na página, verificação concluída e Hobby gratuito confirmado; sem payment method |
| Vercel | transferir projeto entre times | `vercel` (`accept_project_transfer_request`, `get_project`) | `handoff` | `external-mutation` | `teamId` conferido por `get_project` após o aceite; sem membro no time destino = `blocked` |
| Bitwarden | ler status e desbloquear cofre local | `bitwarden` (`status`, `unlock`, `sync`) | `handoff` (diálogo nativo) | `read` | cofre `unlocked` observado por `status`; senha mestre nunca lida nem registrada |
| Bitwarden | gravar item com senha gerada no dispositivo | `n/d` (`create_item` é `deny`) | `handoff` (script local `bitwarden-vault.ps1`) | `external-mutation` | estado textual `presente`/`já existia` sem valor de senha; `dry-run` não cria item |
| Google Cloud | listar projetos acessíveis | `gcp-resourcemanager` (`search_projects`) | `agent-browser` | `read` | `projectId` e número observados; ausência vira `n/d` |
| Google Cloud | ler papel ou deny policy | `gcp-iam` (`list_roles`, `get_role`, `list_deny_policies`, `get_deny_policy`) | `agent-browser` | `read` | papel/policy e permissões efetivas na resposta |
| Google Cloud | criar ou alterar papel customizado ou deny policy | `gcp-iam` (`create_role`, `update_deny_policy`) | `handoff` | `external-mutation` | releitura do papel/policy com as permissões esperadas |
| Google Cloud | conceder papel a principal (binding) | `n/d` (binding não está exposto no adaptador observado) | `handoff` | `external-mutation` | principal listado na página de IAM com o papel esperado e teste de leitura aprovado |
| Google Cloud | criar, restringir ou rotacionar API key | `gcp-apikeys` (`apikeys_create_key`, `apikeys_update_key`, `apikeys_get_key`) | `handoff` | `external-mutation` | key id, restrições e data; o valor de `apikeys_get_key_string` vai direto ao credential store, nunca ao chat ou log |
| Google Cloud | criar OAuth client e consent screen | `n/d` (criação é só de interface) | `handoff` | `external-mutation` | client ID sem secret, escopos concedidos e data do consentimento (ver `google-cloud-oauth.md`) |
| Search Console | ler propriedade, sitemap, inspeção e cobertura | `search-console` (`sites_list`, `sitemaps_list`, `inspection_inspect`, `indexing_status`, `diagnostics`) | `agent-browser` | `read` | propriedade listada, sitemap com status e data, resultado da inspeção da URL |
| Search Console | enviar sitemap ou pedir indexação | `search-console` (`sitemaps_submit`, `indexing_submit`) | `handoff` | `external-mutation` | nova leitura mostra o sitemap submetido e o pedido registrado; indexação em si é `n/d` até o provedor processar |
| AdSense | ler status da conta e do site | `search-console` (`adsense_accounts`, `adsense_report`) | `handoff` | `read` | status com data e publisher `pub-XXXX`; `SITE.adsEnabled` continua `false` |
| AdSense | ativar anúncios ou alterar configuração de aprovação | `n/d` (fora do escopo do agente) | `handoff` | `irreversible` | somente o usuário executa; o ledger registra a decisão dele, nunca uma ativação feita pelo agente |
| Make | ler ambiente, organização e teams | `make` (`environment_get`) | `agent-browser` | `read` | zone, organização e teams observados na resposta; limite: sem MCP, a UI pode não expor os ids exatos |
| Make | inventariar conexões e cenários (`reuse-before-create`) | `make` (`custom_app_connection_list`, `scenario_list`, `scenario_get`) | `agent-browser` | `read` | `connectionId` em uso, app, rótulo e status por cenário; divergência entre as fontes vira contra-evidência |
| Make | criar conexão nova | `make` (`connection_create`, `connection_get`) | `handoff` | `external-mutation` | `requestId` guardado e `connection_get` com `status`, `connectionId` e `grantedScopes` |
| Make | rodar cenário e ler execução | `make` (`scenario_run`, `scenario_execution_list`, `scenario_execution_get`) | `handoff` | `external-mutation` | execução com o mesmo `correlationId` do payload e módulo que processou o evento |
| Make | ativar ou desativar cenário | `make` (`scenario_activate`, `scenario_deactivate`) | `agent-browser` | `external-mutation` | `scenario_get` mostra o estado esperado após a ação |
| e-mail | criar conta de suporte | `n/d` | `handoff` | `external-mutation` | conta criada, verificação concluída e credencial no DPAPI como `presente` |
| e-mail | enviar e receber mensagem de teste | `make` (`scenario_run` no app `google-email`) | `handoff` | `external-mutation` | mensagem recebida com `correlationId` no assunto, data e remetente; 2xx sozinho não conta |
| e-mail | registrar identidade `secondary account` | `n/d` | `handoff` | `external-mutation` | entrada no inventário com `connectionId`/app/estado, sem senha, token ou client secret |

## Resolução da capacidade

1. O adaptador está `connected` e a capacidade aparece na tabela → executar por MCP, com a
   primeira chamada de leitura.
2. O adaptador está `needs authentication` → `handoff` para autorizar na página do provedor;
   depois repetir o preflight. Não tentar "resolver" autenticação por outro caminho.
3. O adaptador está `failed` → registrar a falha real (mensagem, horário, ferramenta) e
   seguir para `agent-browser` apenas se a ação for segura e reversível; caso contrário,
   `blocked`.
4. A capacidade é `n/d` na coluna `MCP` → `handoff`. Nunca converter `n/d` em execução por
   analogia ("deve existir um comando").
5. A capacidade é de escrita → aprovação explícita por item, rollback escrito e leitura
   posterior que prove o efeito. Aprovação de uma capacidade não autoriza outra.

## Identidade e contas

- MCPs críticos (identidade, e-mail, webhooks, deploy ou qualquer escrita) exigem a conta
  principal do usuário e uma `secondary account` documentada no inventário. A secundária é
  fallback; a primária continua sendo a identidade auditável.
- No Make, `reuse-before-create` precede qualquer `connection_create`: consultar
  `environment_get`, `custom_app_connection_list` e `scenario_list`/`scenario_get` e
  reutilizar o `connectionId` já autorizado. `scenario_get` é a fonte de verdade para
  conexões em uso por cenários, mesmo quando `custom_app_connection_list` retorna `[]`; a
  divergência é registrada como limitação e contra-evidência.
- Inventário de contas guarda `appName`/team, `connectionId`, rótulo, e-mail visível,
  escopos concedidos, estado e origem da descoberta. Senha, token, client secret, 2FA e
  captcha nunca entram no inventário nem no ledger.
- O adaptador `bitwarden` é local-only e roda com allowlist mínima: `unlock`, `status`,
  `sync` e `create_folder`; `create_item`, `get`, `list`, `generate` e administração
  ficam `deny`. Escrita de credencial passa pelo script local, nunca pelo modelo
  (ver `bitwarden.md`).

## Fora do escopo

Domínio, cobrança, aumento de plano, compra de serviço e criação de conta paga não são
adaptadores: são decisões do usuário. O agente pode abrir a página via `handoff`, mas não
confirma compra, não aceita termos e não registra meio de pagamento.

## Manutenção

Ao descobrir uma ferramenta real nova, acrescente a linha com o nome exato observado no
catálogo e a evidência que ela produz. Ao descobrir que uma ferramenta listada não executa
a capacidade, rebaixe a célula para `n/d` e registre o motivo na coluna `evidência` da linha
do teste que falhou — a tabela é um contrato, não um catálogo de intenções.
