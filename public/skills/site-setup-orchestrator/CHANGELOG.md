# Changelog — site-setup-orchestrator

Distribuição oficial: `https://tool-foundry-seven.vercel.app/skills/site-setup-orchestrator/SKILL.md`.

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
