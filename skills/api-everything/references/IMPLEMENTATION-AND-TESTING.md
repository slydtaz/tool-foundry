# API Everything: implementação, validação e release

## Plano por fases

### Fase A: descoberta

- [ ] Ler instruções do repositório, README, arquitetura, testes e estado Git; não sobrescrever trabalho existente.
- [ ] Identificar runtime (Node/serverless/edge/container/worker/etc.), framework, linguagem e versões reais.
- [ ] Localizar autenticação, policy layer, roles/scopes, services de domínio, DB/ORM, RLS e migrations.
- [ ] Inventariar recursos, campos, relações, tenant/owner, PII, segredos, efeitos externos e operações já suportadas.
- [ ] Identificar consumidor, tráfego estimado, latência, disponibilidade, volume e ambiente de destino.
- [ ] Verificar documentação oficial atual de framework, ORM, auth provider, OpenAPI tooling e deployment.

### Fase B: decisão e contrato

- [ ] Perfil padrão `admin` somente; perfil `user` apenas quando solicitado.
- [ ] Delimitar `admin` como tenant-scoped ou plataforma, sem inferir superadmin.
- [ ] Escrever matriz `recurso × operação × perfil × scope × objeto × campo × efeito`.
- [ ] Definir estilo (REST/RPC/GraphQL/webhook/stream) e justificar escolhas não padrão.
- [ ] Definir DTOs de input/output, erros, status, paginação, filtro, idempotência, concorrência e rate limits.
- [ ] Escolher versão OpenAPI baseada em compatibilidade real de validators, generators e gateway.
- [ ] Definir operações críticas explicitamente autorizadas; não incluir delete/reset por omissão.

### Fase C: implementação vertical

1. Policy tests e middleware auth.
2. Uma operação de leitura com DTO de resposta seguro.
3. Uma operação de criação/edição com validação, service de domínio e transaction.
4. Outras capacidades por pequenos grupos.
5. Auditoria, observabilidade, limites, idempotência e concorrência.
6. Webhooks/uploads/jobs somente quando parte do pedido.
7. OpenAPI, exemplos, changelog e documentação operacional.

### Fase D: testes

- Unit tests de policy/domain/DTOs.
- Integration tests com auth, DB, RLS, serviços e transações reais em ambiente de teste.
- Contract tests OpenAPI versus rotas e responses efetivas.
- Negative authorization tests para objeto, tenant, função e propriedade.
- Fuzz/property tests para schemas, ranges, filtros e IDs quando útil.
- Load/abuse tests para paginação, concorrência, rate limits e operações caras.
- SAST/dependency audit/secret scanning de acordo com ferramentas existentes.
- Lint, typecheck, test suite e build; não inventar comandos ou resultados.

## Matriz mínima de aceitação

| Cenário | Resultado esperado |
|---|---|
| Sem credencial em rota protegida | `401` |
| Credencial inválida/expirada | `401` |
| Identidade válida, scope ausente | `403` |
| Admin do tenant A tenta recurso do tenant B | Negado, sem side effect |
| User A tenta recurso do user B | Negado, sem vazamento |
| Body injeta `role`, `tenantId`, `ownerId`, `isAdmin` | Rejeitado/ignorado; sem elevação |
| Response inclui segredo/hash/token | Teste falha |
| Payload inválido ou acima do limite | Rejeição controlada |
| Paginação sem teto/limite enorme | Default/teto aplicado |
| Filtro/ordenação não allowlisted | Rejeitado ou ignorado conforme contrato, sem interpolação SQL |
| POST repetido com a mesma idempotency key | Uma única operação efetiva |
| Versão stale em update condicional | `409`/`412` conforme contrato |
| Serviço upstream falha | Erro normalizado; sem stack/secret |
| CORS para origem não permitida | Sem permissão CORS |
| Rate limit excedido | `429` e comportamento de retry definido |
| URL de fetch aponta para rede privada/metadata | Bloqueada |
| Upload com tamanho/tipo/path inválido | Rejeitado antes de persistir |
| OpenAPI diverge do runtime | Contract test falha |

## Compatibilidade e integração contínua

- Fixe versões compatíveis de runtime/dependências no lockfile; não atualize bibliotecas unrelated.
- Execute gerador OpenAPI no pipeline e falhe quando artefato/contrato ficar desatualizado.
- Execute contract tests tanto para API server quanto para clients gerados quando existirem.
- Não trate cobertura de linha como cobertura de autorização; cada par role/tenant/objeto/campo precisa de caso relevante.
- Use dados sintéticos de teste, não copie produção para fixture sem base legal e autorização.

## Operação e implantação

- Registre request/correlation ID, actor pseudonimizado, recurso/operação, status, duração e auditoria.
- Redija Authorization headers, secrets, payloads sensíveis e PII.
- Defina limites/alerts para latência, erro, quota, fila, falha de webhook, pool de DB e upstreams.
- Admin remoto deve usar TLS, auth, scopes, gateway e restrição de rede quando viável.
- Proteja docs/schema administrativo e endpoints internos.
- Confirme migrations reversíveis, backup/restore, rollback da aplicação e compatibilidade entre versões durante rollout.
- Em serverless/edge, confira limites de execução, streaming, connections DB, cold starts, background tasks e tamanho de bundle.

## Definição de pronto

Só declarar finalizado quando contrato bate com runtime, autorização server-side está provada com testes positivos e negativos, lint/typecheck/test/build executados, docs/vars explicadas, migrations e rollback avaliados e deploy reportado corretamente. Build verde sozinho não comprova segurança, disponibilidade ou produção.
