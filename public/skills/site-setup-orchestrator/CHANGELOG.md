# Changelog — site-setup-orchestrator

Distribuição oficial: `https://tool-foundry-seven.vercel.app/skills/site-setup-orchestrator/SKILL.md`.

## 0.2.0 — 2026-11-29

### Adicionado
- `scripts/bitwarden-list.ps1`: lista pastas com unlock em janela visível, grava só `names`/`count` em UTF-8 e status sanitizado; token nunca é impresso, gravado ou passado por argv.
- `scripts/bitwarden-ensure-folders.ps1`: garante `Sub products Online accounts/<produto>` com comparação ordinal, reutilização antes de criar, `dry-run` por padrão e verificação por relistagem após `-Commit`.
- `scripts/agent-command-runner.ps1`: abre comando local em janela visível por shim `.cmd`, com status `RUNNER_STARTED`/`RUNNER_BLOCKED`; `-OpenUrl` abre a vault web como conferência somente leitura.
- Regra de **bootstrap** no `SKILL.md`: se um script não existir no workspace, recriá-lo pelo contrato publicado, sem senha/sessão no chat.
- `scripts/bitwarden-session.ps1`: cache do **token de sessão** com DPAPI `CurrentUser`, ACL restrita ao arquivo, TTL de 30 min e `-Clear`; a senha mestre nunca é persistida. `bitwarden-list.ps1` reutiliza o cache e, se a listagem falhar, faz um único unlock visível e relista.
- Regra de **exclusão no Bitwarden** e `scripts/bitwarden-delete-duplicates.ps1`: só o que o próprio agente criou, com `-ApprovedByUser` e `-Commit`, aviso `AVISO:` no topo da saída e falha fechada se a pasta-alvo contiver itens; IDs/token nunca em saída.
- **kit executável** com `site-kit-lib.mjs`, `site-inventory.mjs`, `site-plan.mjs`, `site-verify.mjs` e `site-ledger.mjs`: decisões repetíveis por arquivo, uma linha de status, `blocked` sem mutação e ledger fail-closed. Tabela de autonomia `Livre / Só com aprovação / Nunca` no `SKILL.md`.

### Corrigido
- Nomes de pastas com acento: `bitwarden-list.ps1` decodifica a saída do `bw` como UTF-8 (em vez da codepage do console), e a comparação ordinal com payload ASCII `\u00ed` por stdin impede tratar mojibake como equivalência. Medição real: `Laudo Rapído` (í, U+00ED) aparecia como `Laudo Rap├¡do` apenas na leitura.
- `bitwarden-ensure-folders.ps1`: `Get-SiteSetupFolders` não devolve mais array aninhado (`return ,@(...)`); com mais de uma pasta no cofre a reutilização falhava e criava duplicata. Probe com três pastas cobre o caso.
- `bitwarden-delete-duplicates.ps1`: `creationDate` é opcional — o `bw` local devolve só `name`/`object`/`id`; quando existe, o PowerShell 7 converte ISO em `DateTime` e a data é validada. Probe com o formato real cobre o caso.

### Limites
- Release estável: `0.2.0` publicada no Tool Foundry; os itens ainda não executados são registrados na evidência.

## 0.2.0-alpha.1 — 2026-11-28

### Adicionado
- Fluxo de **Identidade de produto**: a conta Vercel pode ser criada com o e-mail de suporte do produto, por `handoff`, quando o proprietário pedir explicitamente. `reuse-before-create` antes de criar outra conta.
- Gate de **Hobby gratuito**: plano pago, payment method ou cobrança na transferência viram `blocked` até nova aprovação.
- Transferência de projeto com requisito de owner/membro, `accept_project_transfer_request` com código real e verificação de `teamId`; `authorize_team_access` ou CLI local quando o MCP responder `403`.
- Adaptador `Bitwarden` com MCP local `@bitwarden/mcp-server@2026.7.0`, permissões mínimas (`unlock`, `status`, `sync`, `create_folder`) e regra **senha nunca no modelo**.
- Script `scripts/bitwarden-vault.ps1` para gravar item no cofre sem passar senha ao modelo: senha gerada localmente, `BW_SESSION` lido do ambiente, `dry-run` por padrão (`-Commit` explícito), payload enviado a `bw` por stdin e consultas falhas fechadas antes de qualquer criação.
- Invariantes estáticos para versão nas três superfícies, ausência de atribuição de `BW_SESSION` em arquivos servidos e ausência de parâmetro de senha no script.

### Limites desta versão
- Criação real de conta Vercel, transferência real e gravação real de item no cofre continuam `não executado` até execução com evidência.
- O MCP Bitwarden não deve ser hospedado em nuvem, rede compartilhada ou exposto a modelo local/pago; a senha mestre entra apenas no diálogo nativo do Windows.

## 0.1.0-alpha.1 — 2026-11-27

Primeira versão alpha do orquestrador de configuração de site/app.

### Adicionado
- `SKILL.md` com o princípio **MCP first with browser/handoff fallback** e o contrato `adapter(serviço, capacidade) -> mcp | browser | handoff`.
- Fluxo operacional de 10 etapas (preflight, inventário, plano por adaptador, Cloud/OAuth, GitHub, Vercel, Search Console/AdSense, Make/webhooks, e-mail de suporte, fechamento). Cada etapa declara entrada, ação, saída verificável e estado `done`/`blocked`/`não executado`/`n/d`.
- Ordem de decisão do adaptador: MCP primeiro; browser seguro com `snapshot → act → verify`; `handoff` para login, captcha, 2FA, pagamento, consentimento e senha; aprovação explícita para mutação externa ou irreversível.
- `reuse-before-create` para conexões Make: inventariar `connectionId` existentes antes de qualquer `connection_create`, inventário por app/team sem segredo e requisito de `secondary account` documentada para MCPs críticos.
- Gates de segredo: nenhuma credencial no chat, repositório, log ou evidência; armazenamento local via DPAPI; `dry-run` como padrão de scripts mutantes.
- Gate de AdSense: `SITE.adsEnabled` permanece `false` até aprovação real, com status, data e propriedade evidenciados.
- Tratamento de toda saída externa como `untrusted` e ledger de evidência com fonte, data, método, limitação, contra-evidência, estado e rollback.

### Limites desta versão
- Aprovação de AdSense, indexação no Search Console, criação de conta e deploy real dependem do provedor; sem evidência observada, o estado fica `blocked`, `não executado` ou `n/d`.
- As referências operacionais e os scripts citados no `SKILL.md` fazem parte do pacote alpha.1 e são publicados no mesmo ciclo.
