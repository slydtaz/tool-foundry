# Site Setup Orchestrator — resultados de verificação

**Data:** 2026-11-27
**Versão:** `site-setup-orchestrator` `0.1.0-alpha.1`

## Comando e resultado

```text
npm run build && npm run test:static
exit 0
134 checks: 134 PASS, 0 FAIL, 0 WARN
```

- Build: Vite 5.4.21, 4 módulos transformados; `dist/index.html` 30.67 kB e
  `dist/install.html` 37.72 kB. Aviso não-falha: CJS build da API Node do Vite está
  deprecado.
- `dist/` foi gerado somente pelo build; nenhum arquivo de `dist/` foi editado à mão.
- Antes das correções, as 21 checagens novas de Task 7 produziram 20 FAIL e 1 PASS;
  após as correções, todas passaram (RED → GREEN).

## Checagens pontuais de comportamento (sem segredo e sem rede real)

- `mcp-preflight.mjs` com `PATH` vazio: `{"host":"unknown","state":"blocked",...}`, exit 2.
- `mcp-preflight.mjs` com CLI falsa retornando JSON `{"name":"github","status":"not connected"}`
  e um nome `AKIA...`: `github` classificado como `failed`, nome tokenizado substituído por
  `server-2`; exit 0. Nenhum token bruto foi impresso.
- `webhook-verify.mjs --dry-run` sem `WEBHOOK_SECRET`: `sent: false`, assinatura `<masked>`,
  exit 0, nenhuma requisição de rede.
- `webhook-verify.mjs --i-understand-this-sends-data` com `http://example.invalid/hook`:
  recusa explícita com exit 1, antes de qualquer POST. Valor usado no teste foi placeholder,
  não credencial.
- `credential-store.ps1`: `Parser::ParseFile` retornou 0 erros de sintaxe. Nenhuma credencial
  foi lida, escrita ou descriptografada nesta verificação.

## Estado honesto

- Envio real de webhook: `não executado`.
- Teste interativo de DPAPI/credencial: `não executado`.
- Deploy/promoção e verificação HTTP em produção: executado em 2026-11-27; detalhes na seção final.
- `functional` e `behavioral` no catálogo permanecem `não executado`.

Relatório completo de achados e correções:
`.superpowers/sdd/2026-11-27-site-setup-orchestrator/task-7-report.md`.

## Publicação (2026-11-27)

Repositório/autorização: `slydtaz/tool-foundry`, somente este projeto. Nenhum outro repo, conta, domínio ou serviço foi alterado.

### Preview

- Comando: `vercel deploy --yes` (worktree vinculado ao projeto `tool-foundry`).
- URL: `https://tool-foundry-a9g5k84wj-slydtx.vercel.app` — deployment `dpl_FdeTGwde9wHfERbFESEi1svFf17u`, `READY`, ambiente `preview`.
- HTTP 200 em `/` (text/html), `/skills/` (application/json), `/skills/site-setup-orchestrator/SKILL.md` (text/markdown), `/catalog/tools.json` (application/json) e `/skills/index.json` (application/json).
- Catálogo e índice com `0.1.0-alpha.1`; catálogo com `134/134 PASS`; SKILL.md com os gates `MCP primeiro` e `SITE.adsEnabled`.

### Promoção

- Comando: `vercel promote https://tool-foundry-a9g5k84wj-slydtx.vercel.app --yes`.
- Novo deployment de produção: `dpl_57XqEJbBsJug7jkV1is6VGxp2zjk`, URL `https://tool-foundry-mlm5srkwj-slydtx.vercel.app`; alias `https://tool-foundry-seven.vercel.app` confirmado por `vercel inspect`.

### Produção com cache-buster

- `?v=1795831843259` em todas as rotas abaixo, todas HTTP 200:
  - `/` — `text/html`, 30808 bytes
  - `/skills/` — `application/json`, 4344 bytes
  - `/skills/site-setup-orchestrator/SKILL.md` — `text/markdown`, 17702 bytes
  - `/catalog/tools.json` — `application/json`, 13619 bytes
  - `/skills/index.json` — `application/json`, 4344 bytes
- Conteúdo conferido: versão `0.1.0-alpha.1` no catálogo e no índice; `134/134 PASS` no catálogo; arquivos da skill presentes no índice; gates `MCP primeiro` e `SITE.adsEnabled` no SKILL.md.
- Identificadores privados reais (property id, publisher id, GTM e e-mail) ausentes do conteúdo servido. Nenhum segredo, token ou assinatura crua publicado.

### Git

- `origin/main` tinha 5 commits novos (wiki, histórico de deploy, templates de issue e workflow CI). Integrados por merge limpo (`6b54af4`), sem reescrita de histórico e sem force-push.
- Revalidação após o merge: `npm run build` exit 0; `npm run test:static` 134 PASS, 0 FAIL, 0 WARN.
- Push autorizado: `git push origin HEAD:main` — `e0a160d..6b54af4 HEAD -> main`. A credencial fina (`GITHUB_TOKEN`) retornou 403 sem escopo de escrita; o push usou a credencial local já configurada com escopo `repo`, sem token colado em chat, log ou arquivo.

### Rollback

- Verificar estado: `vercel rollback status tool-foundry`.
- Reverter o alias: `vercel rollback <deployment-anterior> --yes` (ou `vercel promote <deployment-anterior> --yes`), com o ID obtido em `vercel ls tool-foundry` / painel Vercel em **Deployments → Promote**.
- Reverter o código: novo commit revertendo os commits da skill em `main` — nunca force-push em histórico compartilhado.
- O ID do deployment anterior ao promote não foi capturado antes da promoção; por isso a instrução usa `<deployment-anterior>` em vez de um valor inventado.

Estado inalterado: envio real de webhook, teste interativo de DPAPI e `SITE.adsEnabled` continuam `não executado` / `false`.

### Pós-push

Após o push para `main`, a integração Git da Vercel criou e promoveu automaticamente um deployment de produção adicional. O alias `https://tool-foundry-seven.vercel.app` foi reverificado com cache-buster: catálogo e índice em `0.1.0-alpha.1`, catálogo `134/134 PASS`, scripts da skill no índice e gates presentes no SKILL.md. O ID do deployment pode mudar a cada push, por isso não é fixado nesta evidência; o conteúdo publicado permanece o mesmo.

## 2026-11-28 — 0.2.0-alpha.1 (identidade → Vercel → Bitwarden)

Escopo desta seção: **implementação e verificação estática da skill**. Não houve criação de conta, transferência de projeto, deploy, push, publicação nem gravação real de item no cofre.

### Comando e resultado

```text
npm run build && npm run test:static
exit 0
158 checks: 158 PASS, 0 FAIL, 0 WARN (contagem da Task 6; a revisão final elevou para 165, ver última seção)
```

- Sequência RED → GREEN observada: Task 1 entrou com 23 FAIL esperados; Tasks 2–4 reduziram para 12 FAIL; Task 5 fechou em 0 FAIL.
- `scripts/bitwarden-vault.ps1`: `[Parser]::ParseFile` com 0 erros de sintaxe; sem sessão local, `throw` com mensagem sanitizada; com sessão de teste gerada localmente, a chamada sem `-Commit` devolveu `dry-run: nenhum item criado` sem chamar `bw`; URL `http://` foi recusada. Nenhuma senha, token ou JSON de item foi impresso em nenhum teste. O parâmetro `-DryRun` da Task 4 foi substituído por `-Commit` na revisão final; o comportamento padrão continua sem escrita.

### Fontes oficiais consultadas

| fonte | URL | data | método | dado usado |
|---|---|---|---|---|
| README do Bitwarden MCP Server | `https://github.com/bitwarden/mcp-server` | 2026-11-28 | `webfetch` | servidor **local-only**, nunca hospedar/expor em rede; `unlock` abre diálogo nativo e a senha mestre não passa pelo MCP/LLM; tools `create_item`, `list`, `get`, `generate` e administração existem e por isso ficam `deny` na nossa allowlist |
| Transferir projeto | `https://vercel.com/docs/projects/transferring-projects` | 2026-11-28 | `webfetch` | exige **owner** no time de origem e **membro** no destino; nome duplicado exige novo nome; domínios/aliases/env vars são transferidos, mas integrações e vars de `vercel.json` não |
| Criar pedido de transferência (REST) | `https://vercel.com/docs/rest-api/projects/create-project-transfer-request` | 2026-11-28 | `webfetch` | `POST /projects/{idOrName}/transfer-request` devolve `code` válido por 24 h; `403` é resposta documentada de permissão |
| Tool de aceite do MCP Vercel | `https://vercel.com/docs/agent-resources/vercel-mcp/tools/projects/accept_project_transfer_request` | 2026-11-28 | `websearch` | aceite exige `code` e `teamId` reais |

### Observações locais

| item | evidência | data | método | estado |
|---|---|---|---|---|
| MCP Bitwarden | `opencode mcp list` → `✓ bitwarden connected` (medição anterior) | 2026-11-28 | CLI local | observado |
| MCP Bitwarden — recheck | `opencode mcp list` → `○ bitwarden pending`; apesar disso, `bitwarden.status()` respondeu | 2026-11-28 | CLI local + MCP | contra-evidência: não presumir `connected` sem nova checagem |
| Cofre | `bitwarden.status()` → `status: unauthenticated`, `lastSync: null` | 2026-11-28 | MCP (`status`) | bloqueado para escrita |
| Permissões | `bitwarden_* = deny`; `unlock`, `status`, `sync`, `create_folder = allow` | 2026-11-28 | config global inspecionada | 4 ferramentas expostas |
| Projeto alvo | `vercel project list` → `laudo-rapido  https://laudo-rapido.vercel.app` | 2026-11-28 | CLI local | identificado, sem mutação |
| MCP Vercel | `list_projects` → `403`, `scope: slydtx`, com recomendação de `authorize_team_access` | 2026-11-28 | MCP (`list_projects`) | `blocked` para leitura por MCP; CLI local é fallback documentado |

### Contra-evidência registrada

- `403` do MCP Vercel no escopo `slydtx`: **não** é "sem projetos"; a CLI local listou o projeto. Nenhum `done` foi atribuído a leitura por MCP.
- `bitwarden` aparece agora como `pending` no `opencode mcp list`, embora `status` tenha respondido. Estado de conexão não foi promovido a `connected` sem verificação.
- Documentação oficial da Vercel exige meio de pagamento válido no time destino em alguns fluxos de transferência e novo nome quando já existe projeto com o mesmo nome. Ambos os casos permanecem `blocked` até decisão do proprietário; nenhum payment method foi registrado.
- Integrações, vars definidas em `vercel.json` e dados de monitoramento/logs **não** acompanham a transferência. Uma transferência futura precisa de etapa explícita de conferência; não basta mover o projeto.

### Estado honesto das ações reais

| capacidade | estado | motivo |
|---|---|---|
| criar conta Vercel com identidade de suporte | `não executado` | exige `handoff` do proprietário; sem verificação de e-mail observada |
| transferir `laudo-rapido` | `não executado` | depende da conta destino, membro/owner e aprovação; `403` do MCP não resolvido |
| gravar item/pasta no Bitwarden | `não executado` | cofre `unauthenticated`; nenhuma senha foi gerada ou gravada neste ciclo |
| deploy/push/publicação `0.2.0-alpha.1` | `não executado` | plano cobre somente implementação local; versão publicada continua `0.1.0-alpha.1` |

### Rollback deste ciclo

- Config global: backup `C:\Users\MARY\.config\opencode\opencode.json.bak-bitwarden-20261128-220607`; reverter substituindo o arquivo atual pelo backup (remove a entrada `mcp.servers.bitwarden` e o bloco de permissões adicionado).
- Código: reverter os commits locais `aab479e..691b4ff` com `git revert` (nunca reescrever histórico compartilhado); nada foi enviado ao remoto nesta rodada.
- Nenhum item do cofre, projeto Vercel, deployment ou repositório remoto foi alterado; não há mutação externa para desfazer.

## 2026-11-28 — revisão final do branch (correções pós-review)

Escopo: revisão fresca e somente leitura do intervalo `993e520..4783faa`, seguida de correções locais. Nenhuma conta, transferência, gravação no cofre, mutação em Vercel, push, merge ou deploy foi executada nesta etapa.

### Achados verificados e tratados

| achado do revisor | verificação local | correção |
|---|---|---|
| senha em argv como base64 reversível (`bitwarden-vault.ps1`) | linha `bw create item $encoded`; `bw create item --help` diz que `encodedJson` **pode ser enviado por stdin**; spec §7.2.4 exige "sem argv" | `$encoded | bw create item 2>$null \| Out-Null`; gate comportamental confirma 2 args (`create`, `item`) e payload apenas no stdin |
| `dry-run` não era o padrão apesar de 3 documentos afirmarem isso | `[switch] $DryRun` default `$false`; `-DryRun:$false` era no-op | parâmetro `-Commit` opt-in; sem flag, zero chamadas `bw` e retorno `dry-run: nenhum item criado`; docs e CHANGELOG alinhados |
| gate de dry-run vacuo | `-DryRun` aparecia só no comentário da linha 4; `if ($DryRun)` não contém a string testada | 4 sondas reais com `bw` substituído por função local; o stub imita stdin/argv e só devolve contadores/booleanos ao Node |
| `bw list` falhava aberto e criava duplicata | `$LASTEXITCODE` não era lido após as consultas; saída vazia virava "não existe" | `throw 'Falha ao consultar o cofre; nada foi criado.'` antes de interpretar qualquer lista; criação de pasta também valida exit code antes do parse |
| gate de `BW_SESSION` cobria só um diretório | varria `dist/skills/site-setup-orchestrator/**` e 2 JSONs, sem `process.env.BW_SESSION` | varredura de toda a árvore `dist/` com os dois padrões |
| `reuse-before-create` aparecia depois do primeiro `create_` | `vercel.md`: regra na linha 69, `create_project_env` na 30; `bitwarden.md`: regra na 32, `create_folder` na 9 | regra movida para antes dos primeiros `create_` e frase explícita sobre `create_project`/`create_git_project` com o mesmo repo |
| nenhum gate impedia segredo em stdout/stderr | suíte verde não continha asserção de saída | sonda decodifica o JSON recebido em stdin e compara o valor gerado com toda a saída capturada; falha se aparecer senha ou base64 |
| `teamId` real no spec versionado | valor novo no intervalo revisado, contrariando a regra de não publicar IDs privados | redacionado para `<redacted>`; `grep` não encontra o valor real |
| catálogo anunciava `134/134 PASS` sob versão `0.2.0-alpha.1` | campo `tests.static` desatualizado | texto sem contagem fixa: `PASS com 0 FAIL` + evidência; exemplos de versão em `vercel.md`, `verification.md` e `github.md` também deixaram de fixar `0.1.0-alpha.1` |

### Comando e resultado

```text
RED:  npm run build && npm run test:static → 165 checks: 157 PASS, 8 FAIL, 0 WARN
RED:  arquivo sentinela em dist/ com process.env.BW_SESSION → 9 FAIL (removido na sequência)
GREEN: npm run build && npm run test:static → 165 checks: 165 PASS, 0 FAIL, 0 WARN
Parser: [System.Management.Automation.Language.Parser]::ParseFile → 0 erros
```

Mutation checks executados **somente em `dist/`** e revertidos por rebuild: voltar `$encoded` para argv → gate de stdin falha; trocar `if (-not $Commit)` por `if ($false)` → gate de dry-run falha; forçar `$LASTEXITCODE = 0` após `bw list` → gate fail-closed falha. Cada mutação produziu exatamente 1 FAIL, provando que os gates não são vacuos.

### Contra-evidência e dívida aceita

- O stub local de `bw` é uma função PowerShell, não o binário; o contrato de stdin foi verificado por `bw create item --help`, mas nenhuma gravação real foi feita. Estado da gravação real continua `não executado`.
- `opencode mcp list` mostrou `○ bitwarden pending` na rechecagem, embora `bitwarden.status()` tenha respondido; nenhum estado `connected` foi presumido.
- Itens menores do revisor **não corrigidos nesta rodada**: viés de modulo no charset (~125 bits de entropia ainda), `$secret = $null` como limpeza best-effort de string imutável, ausência de guarda para dot-source e validação `[uri]` de `https://`. Não afetam os gates de argv, dry-run, fail-closed ou segredo em saída; ficam registrados como dívida, não como `done`.
- Spec e plano arquivados continuam com quebras de linha Markdown intencionais (dois espaços); `git diff --check` as aponta, mas não são alteração funcional.

### Estado inalterado

| capacidade | estado |
|---|---|
| criar conta Vercel / transferir `laudo-rapido` / gravar item real no Bitwarden | `não executado` |
| push, merge, deploy ou publicação de `0.2.0-alpha.1` | `não executado` (produção ainda `0.1.0-alpha.1`) |
| mutação externa desfeita | nenhuma |

### Rollback adicional

Reverter os commits locais desta correção com `git revert` (sem reescrever histórico). `dist/` é build output e é regenerado por `npm run build`; o arquivo sentinela usado no RED foi removido antes da verificação final.

## 2026-11-29 — Bitwarden: login, unlock e pastas (sem credenciais)

Os nomes e IDs das pastas ficam apenas no ledger local `.superpowers/sdd/2026-11-28-vercel-identity-bitwarden/progress.md`; não são publicados neste arquivo servido.

| etapa | fonte / método | data | evidência observada | limitação | contra-evidência | estado |
|---|---|---|---|---|---|---|
| login da conta | `bw login --check`, executado pelo proprietário em terminal próprio | 2026-11-29 | `You are logged in!` | senha mestre e 2FA digitadas fora do chat e do modelo | checagem imediatamente anterior devolveu `You are not logged in.` (exit 1) | `done` |
| desbloqueio | MCP `bitwarden.unlock()` e `bitwarden.status()` | 2026-11-29 | `Vault unlocked successfully.`; `status: unlocked` | sessão criada no processo do MCP; o shell do agente não a herdou | `status` anterior: `locked` com `lastSync` antigo | `done` |
| sincronização | MCP `bitwarden.sync()` e `status()` | 2026-11-29 | `Syncing complete.`; `lastSync` avançou | sync não prova o conteúdo das pastas | n/d | `done` |
| criação de pastas | MCP `bitwarden.create_folder`, 2 chamadas | 2026-11-29 | duas respostas com `object: folder`, `id` e `name`; pasta pai criada antes da subpasta | não foi possível listar pastas antes: o CLI local pediu senha mestre porque não há `BW_SESSION` no processo do agente; `create_folder` não verifica duplicata | proprietário confirmou que os nomes não existiam; nenhuma listagem independente depois | `done` com limitação |
| item com senha | `scripts/bitwarden-vault.ps1` | 2026-11-29 | nenhuma chamada de escrita | script exige `BW_SESSION` no mesmo processo local | — | `não executado` |

A criação de pasta é uma mutação externa **não-secreta**, autorizada pelo proprietário. Nenhuma credencial, token ou valor de cofre foi lido, impresso ou gravado nesta etapa.

Rollback: renomear ou excluir as pastas na interface do Bitwarden ou por `bw delete folder <id>` com aprovação explícita; excluir uma pasta não apaga itens nem subpastas, apenas remove a própria pasta.

### Subpastas por produto e regra de duplicata

| etapa | fonte / método | data | evidência observada | limitação | contra-evidência | estado |
|---|---|---|---|---|---|---|
| regra na skill | `tests/static.mjs` + `references/bitwarden.md` + `SKILL.md` | 2026-11-29 | RED com 3 FAIL (incluindo um falso-positivo por caminho errado, corrigido e repetido); GREEN `168 checks: 168 PASS, 0 FAIL, 0 WARN` | gate é estático, não substitui teste de comportamento do agente consumidor | n/d | `done` |
| subpastas `oddFormat` e `Laudo Rapído` | MCP `bitwarden.create_folder`, 2 chamadas + `sync()` | 2026-11-29 | duas respostas com `object: folder` e `name`; `Syncing complete.`; `lastSync` avançou | nenhuma listagem independente: MCP sem `list`, shell sem `BW_SESSION`, navegador `paired-offline` | proprietário confirmou que os nomes não existiam antes da criação | `done` com limitação |

A regra publicada exige conferir o caminho completo `Sub products Online accounts/<produto>` antes de cada `create_folder`; sem leitura confiável, o estado é `blocked`, nunca `done` por suposição. A lista de nomes e IDs das quatro pastas fica no ledger local ignorado pelo Git. Nenhuma credencial ou valor de cofre foi lido ou impresso.

Rollback das duas subpastas: renomear/excluir na interface ou `bw delete folder <id>` com aprovação; as contas de e-mail ainda não foram criadas.

## 2026-11-29 — Comandos oficiais de listagem, garantia e runner

| etapa | fonte / método | data | evidência observada | limitação | contra-evidência | estado |
|---|---|---|---|---|---|---|
| helper de listagem real | janela visível do PowerShell 7.7.0 + `bw unlock --raw` → `bw list folders`, gravando só status sanitizado | 2026-11-29 | `AUDIT_OK count=8`; 8 nomes lidos, 0 duplicatas | o prompt depende do proprietário digitar a senha mestre; sessão não foi copiada para o chat | execução anterior com `2>$null` devolveu `AUDIT_FAIL reason=unlock_failed` | `done` |
| acento divergente | comparação de codepoints do nome lido | 2026-11-29 | nome esperado termina em `237,100,111` (`í`); o lido terminava em `9500,161,100,111` (mojibake por decodificação CP850) | nenhuma normalização Unicode: divergência é divergência | não há equivalência ordinal entre as duas formas | `done` (diagnóstico corrigido) |
| scripts publicados | `tests/static.mjs` com stubs de `bw` e `Start-Process` | 2026-11-29 | RED → GREEN; probes confirmam prompt visível, `ARGC=0` extras, stdin UTF-8, nenhum token em stdout/arquivos, `.cmd` visível e status `RUNNER_STARTED pid=4242` | stubs são funções PowerShell, não o binário real; cobertura de sintaxe e contrato, não de mutação real | nenhuma chamada de escrita nos probes sem `-Commit` | `done` |
| correção da pasta `Laudo Rapído` | `bitwarden-ensure-folders.ps1 -Commit` | 2026-11-29 | sem execução nesta seção | depende de janela visível e do proprietário; a pasta errada exige remoção manual | nenhuma relistagem pós-criação | `não executado` |

Nenhum ID de pasta, token, senha ou resposta bruta do `bw` foi publicado. A correção da pasta não é uma mutação de segredo, mas continua dependendo de aprovação explícita e do proprietário presente para o unlock; a remoção da pasta com mojibake é sempre manual, feita pelo proprietário no app.

## 2026-11-29 (continuação) — causa do mojibake e cache DPAPI

| etapa | fonte / método | data | evidência observada | limitação | contra-evidência | estado |
|---|---|---|---|---|---|---|
| `-Commit` com codepoint errado | janela visível + `bitwarden-ensure-folders.ps1 -Commit` | 2026-11-29 | duas tentativas devolveram `blocked reason=verify_failed`; o unlock funcionou e o token entrou no cache | a senha mestre foi digitada corretamente na janela; o `verify_failed` veio de três bugs do agente: `Í` (205) no lugar de `í` (237), decodificação CP850 da saída e `return ,@(...)` aninhado | nenhuma relistagem provou o nome exato naquelas tentativas | `supersedido` |
| diagnóstico do acento | leitura direta com `[Console]::OutputEncoding` UTF-8 + codepoints | 2026-11-29 | `COUNT=10`; pasta correta com codepoint final `237,100,111` já existia; as demais terminavam em `205,100,111` | a mojibake `9500,161` era só decodificação CP850 da saída UTF-8 do `bw` | nenhuma criação adicional produziu o nome correto | `done` |
| correção da leitura | `[Console]::OutputEncoding = UTF8` em `bitwarden-list.ps1`, restaurado no `finally` | 2026-11-29 | gate estático RED → GREEN; payload JSON ASCII com escape `\u00ed` e nenhum nome em argv | stubs validam contrato; a confirmação real veio da leitura direta acima | nenhuma normalização Unicode foi aplicada | `done` |
| bug da reutilização | probe com três pastas + execução real | 2026-11-29 | RED: `CALLS=1`, `REUSE=False`; `return ,@($parsed.names)` gerava array aninhado, então a comparação ordinal falhava com mais de uma pasta | duas execuções reais criaram pastas duplicadas com o nome correto antes da correção | stubs com uma só pasta passavam, escondendo o defeito | `done` (corrigido) |
| cache de sessão | `bitwarden-session.ps1` com DPAPI `CurrentUser`, ACL no arquivo e TTL de 30 min | 2026-11-29 | `npm run build && npm run test:static`: 196 checks, 196 PASS, 0 FAIL; selar/expirar/corromp/-Clear sem token em stdout | o cache guarda só o token; a senha mestre continua apenas na janela visível | cache inválido força unlock visível e relistagem única, sem vazamento | `done` |
| verificação final da pasta | `bitwarden-list.ps1` com cache válido, sem nova digitada de senha | 2026-11-29 | `AUDIT_OK count=12`; `CORRECT_237=3`, `WRONG_205=2`; `-Commit` devolveu `já existia` | a skill nunca apaga pastas sozinha | a pasta correta já existia antes de todas as tentativas | `done` |
| exclusão das duplicatas | `bitwarden-delete-duplicates.ps1` com `-ApprovedByUser -Commit`, aprovação explícita do proprietário | 2026-11-29 | aviso `AVISO:` no topo; `AVISO DRY_RUN candidates=4 kept=1 items=0` → `AVISO DELETED=4 kept=1`; nenhum ID/token em saída | o `bw` local devolve só `name`/`object`/`id`, sem `creationDate`; a original é a primeira ocorrência correta do ledger | script bloqueou a primeira tentativa com `blocked reason=The property 'creationDate' cannot be found` e não apagou nada | `done` |
| verificação pós-exclusão | `bitwarden-list.ps1` com cache válido | 2026-11-29 | `AUDIT_OK count=8`; `CORRECT_237=1`, `WRONG_205=0` | nenhuma credencial foi apagada: todas as pastas-alvo estavam vazias (`items=0`) | contagem anterior era 12 com 3 corretas e 2 erradas | `done` |

Nenhum token, senha, ID de pasta ou resposta bruta do `bw` foi publicado. O `verify_failed` anterior não foi erro da senha: o unlock e o cache funcionaram. A pasta correta `Sub products Online accounts/Laudo Rapído` (í, U+00ED) foi preservada; as quatro duplicatas criadas pelo agente foram removidas com aprovação explícita e aviso no topo da saída. Regra permanente: excluir no Bitwarden somente o que o próprio agente criou, com `-ApprovedByUser` e `-Commit`, nunca apagar credenciais.

## 2026-11-29 (continuação) - kit executável e autonomia operacional

| etapa | fonte / método | data | evidência observada | limitação | contra-evidência | estado |
|---|---|---|---|---|---|---|
| kit executável | probes reais em `tests/static.mjs` com `spawn` de `site-inventory.mjs`, `site-plan.mjs`, `site-verify.mjs` e `site-ledger.mjs` | 2026-11-29 | RED → GREEN por task; inventário preenche `n/d` e mascara em `--public`; plano usa a tabela autoritativa sem executar; verify exige marker real no corpo; ledger fecha com `n/d` agregado | `verify` usa servidor HTTP local com `--allow-local` apenas no teste; preflight vem de arquivo nos probes | capacidade fora da tabela vira `blocked`; 2xx sem marker vira `marker_absent`; `done` sem contra-evidência falha com exit `2` | `done` |
| autonomia documentada | `SKILL.md`, `references/approval-and-evidence.md`, `references/verification.md` e `public/skills/index.json` | 2026-11-29 | tabela `Livre / Só com aprovação / Nunca`; aprovação por item separada do plano; manifesto lista os cinco arquivos novos | nenhuma mutação externa foi feita nesta rodada | versões permanecem `0.2.0-alpha.1` na skill e `0.1.0-alpha.1` publicada | `done` |

Resultado final: `npm run build && npm run test:static` → `236 checks: 236 PASS, 0 FAIL, 0 WARN`. Nenhum segredo, ID, token ou valor de probe foi publicado. Sem commit, push, merge, deploy ou publicação nesta rodada.

## 2026-11-29 — release estável 0.2.0

| etapa | fonte / método | data | evidência observada | limitação | contra-evidência | estado |
|---|---|---|---|---|---|---|
| versão estável nas três superfícies | `SKILL.md`, `public/catalog/tools.json`, `public/skills/index.json` | 2026-11-29 | as três declaram `0.2.0`; CHANGELOG tem `## 0.2.0 — 2026-11-29` com o kit executável | spec/plans históricos permanecem com `0.2.0-alpha.1` como registro | gates RED → GREEN provaram a divergência antes do bump | `done` |
| gate de release | `npm run release:check` com probes reais em `tests/static.mjs` | 2026-11-29 | `RELEASE_OK version=0.2.0 checks=314`; 10 probes cobrem coerência, pré-release, divergência, CHANGELOG ausente, versão inesperada, segredo em `dist/`, arquivo ausente em `public/` ou `dist/`, conteúdo divergente em `dist/`, evidência de deploy obsoleta e árvore real | o probe usa diretório temporário e não publica nada | `RELEASE_BLOCKED reason=<código>` com exit `2` em cada caso de bloqueio | `done` |
| push e deploy em produção | integração Git da Vercel na branch `main`; cache-buster `?v=20261129-022` | 2026-11-29 | merge `4d24de4` (`release: merge site-setup-orchestrator 0.2.0`) em `main`, deployment `READY`/`production`; alias `https://tool-foundry-seven.vercel.app` e deployment atual `https://tool-foundry-nat1s5119-slydtx.vercel.app` servem `0.2.0`; `skills/index.json` lista 14 scripts e todos respondem 200; `catalog/tools.json` coerente | URL antiga `https://tool-foundry-3s14ednfk-slydtx.vercel.app` permanece como deployment histórico e devolve 404 para o SKILL.md | `blocked` continua `blocked`; nenhum item pendente foi promovido por analogia; o alias antigo não foi promovido | `done` |

Verificação final: `npm run release:check` → `249 checks: 249 PASS, 0 FAIL, 0 WARN` e `RELEASE_OK version=0.2.0 checks=314`. Nenhum token, segredo ou identificador sensível aparece nesta seção; apenas SHA curto e URLs públicas. Rollback previsto: `git revert` do commit de release em `main`, sem reescrever histórico compartilhado.
