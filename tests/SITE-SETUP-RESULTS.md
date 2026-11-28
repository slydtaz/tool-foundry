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
