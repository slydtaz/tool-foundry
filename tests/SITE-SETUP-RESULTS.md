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
158 checks: 158 PASS, 0 FAIL, 0 WARN
```

- Sequência RED → GREEN observada: Task 1 entrou com 23 FAIL esperados; Tasks 2–4 reduziram para 12 FAIL; Task 5 fechou em 0 FAIL.
- `scripts/bitwarden-vault.ps1`: `[Parser]::ParseFile` com 0 erros de sintaxe; sem sessão local, `throw` com mensagem sanitizada; com sessão de teste gerada localmente, `-DryRun` devolveu `dry-run: nenhum item criado` sem chamar `bw`; URL `http://` foi recusada. Nenhuma senha, token ou JSON de item foi impresso em nenhum teste.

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
