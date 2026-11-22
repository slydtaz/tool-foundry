# API Everything: webhooks, eventos, uploads e operação

## 1. Webhooks de saída

- Defina eventos de domínio estáveis (`invoice.paid`, `customer.updated`) e payload versionado; não publique objetos internos completos.
- Entregue um `event_id` único e timestamp. O consumidor precisa conseguir deduplicar.
- Assine payload bruto com HMAC forte e segredo por endpoint/tenant; inclua timestamp na assinatura e aceite apenas janela de replay limitada.
- Permita rotação de segredo com sobreposição controlada, revogação e exibição do segredo somente quando criado.
- Faça retries limitados com exponential backoff + jitter; trate códigos 2xx como aceitos conforme contrato. Registre tentativas e mantenha fila/DLQ para falhas persistentes.
- Nunca retente operações não idempotentes no destino sem mecanismo de deduplicação.
- Não inclua secrets, headers de auth, credenciais, dados pessoais excessivos ou links bearer long-lived.

## 2. Webhooks de entrada

- Verifique assinatura sobre raw body conforme especificação do provedor, timestamp/replay window e rotação.
- Valide schema, evento esperado e estado antes de aplicar efeitos.
- Responda rápido quando o provedor exigir ACK; mova processamento pesado para fila com event ID idempotente.
- Não confie só no IP de origem ou nome de evento.
- Proteja endpoint contra abuso/rate, replay, payload gigante, eventos fora de ordem e duplicados.

## 3. Segurança de destinos de webhook (SSRF)

Se produto permite que usuário configure URL de callback:

- exija HTTPS em produção salvo caso excepcional justificado;
- bloqueie localhost, link-local, private, multicast, metadata endpoints e IPs não permitidos;
- valide DNS antes da conexão e revalide redirects/resolve para reduzir DNS rebinding;
- não siga redirects arbitrários; limite portas, protocolo, tamanho, timeout e número de redirects;
- considere egress proxy/allowlist e prevenção de acesso ao plano de controle cloud;
- não permita que URL carregue credenciais.

## 4. Uploads e downloads

- Valide autorização antes de emitir URL assinada.
- Use storage privado, TTL curto, limite de tamanho, tipo e prefixo do objeto.
- Verifique conteúdo real (magic bytes quando relevante), extensão, MIME e policy de quarentena/scan.
- Proteja processamento de ZIP/archive contra zip bomb, path traversal, symlink e extração recursiva.
- Registre metadados e resultado de scan, não conteúdo sensível integral.
- Nunca exponha uma função de fetch proxy ou download arbitrário sem defesa SSRF.

## 5. Observabilidade

- Use request ID/correlation ID e trace distribuído sem registrar credenciais.
- Métricas úteis: taxa de chamadas, latência percentil, erro por rota, rate-limit hit, quota, DB pool, upstream latency, fila, webhook delivery e retries.
- Audite operações administrativas: actor, tenant, recurso, ação, resultado e tempo. Redija campos sensíveis.
- Não logue Authorization, cookies, API keys, passwords, refresh tokens, URLs assinadas, dados de pagamento ou bodies completos por default.
- Defina alertas e retenção condizentes com o risco; logs não são banco de dados de negócio.

## 6. Resiliência

- Defina timeout total e por upstream, limites de conexão e circuit breaker quando apropriado.
- Retry apenas erros transitórios e operações idempotentes; use backoff com jitter e orçamento de retry.
- Evite cascata de retries em API gateway + worker + cliente. Defina qual camada é responsável.
- Proteja concorrência, rate e quota por IP, identidade, tenant e recurso caro.
- Para job assíncrono, persista estado, actor/tenant, progresso útil, TTL, resultado e falha. Cancelamento é cooperativo, não promessa de rollback.

## 7. Checklist antes de produção

- [ ] TLS/HTTPS e autenticação habilitados.
- [ ] Admin API atrás de proteção de rede/gateway quando viável.
- [ ] CORS limitado e CSRF tratado para cookies.
- [ ] Rate/concurrency/payload/timeouts configurados.
- [ ] Logs/auditoria redigidos.
- [ ] Webhook signatures, replay protection, retry e DLQ.
- [ ] Upload privado, validação e limits.
- [ ] Cache não compartilha dados de tenants/identidades.
- [ ] Backup/restore, rollback, migrations e incident response descritos.
- [ ] Docs/schema internos protegidos.
