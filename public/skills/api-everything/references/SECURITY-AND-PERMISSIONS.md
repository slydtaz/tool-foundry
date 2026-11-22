# API Everything: segurança, autorização e privacidade

## 1. Autenticação não é autorização

Autenticação identifica a chamada; autorização decide se aquela identidade pode executar aquela ação naquele objeto e naqueles campos.

Em cada request:

1. valide sessão/token no servidor (assinatura, issuer, audience, expiração, revogação e método adequado ao provedor);
2. obtenha actor, tenant, roles e scopes somente da identidade verificada;
3. aplique function-level authorization para a operação;
4. carregue o objeto já dentro do escopo de tenant/owner permitido;
5. aplique object-level authorization;
6. aceite/retorne somente propriedades allowlisted;
7. execute a lógica de domínio e registre auditoria quando aplicável.

Não confie em `userId`, `tenantId`, `ownerId`, `role`, `isAdmin` no body/query; IDs imprevisíveis também não substituem a policy.

## 2. Admin e user

### Admin (perfil padrão)

- Autenticação administrativa existente e scopes granulares por recurso/operação.
- Escopo de tenant por padrão; acesso global exige papel explícito e separado.
- Leitura e edição de campos operacionais permitidos, sem revelar senhas, hashes, tokens ou secrets.
- Alteração de role, faturamento, dados financeiros, exportação ampla, exclusão e ações irreversíveis exigem scope distinto, step-up/MFA e aprovação/confirmacão apropriada.
- Log de ator, ação, objeto, resultado, instante, request/correlation ID e justificativa quando exigida. Redija PII e secrets.

### User (opt-in)

- Apenas dados públicos aprovados ou recursos pertencentes ao usuário/tenant atual.
- Nunca listagem global ou flags internas/admin, notas privadas ou campos operacionais não necessários.
- Queries filtradas no repositório/DB, não filtradas só depois de carregar todo o conjunto.
- Scopes separados de admin, por exemplo `profile:read`, `profile:write`, `orders:read`.

### Anônimo

É decisão separada. Exponha somente endpoints explicitamente públicos e sem PII ou side effect sensível. Falha de auth nunca deve cair em modo anônimo.

## 3. Threat model: checklist OWASP API Security Top 10 (2023)

| Risco | Controles mínimos |
|---|---|
| API1 BOLA | Policy de objeto em toda rota com ID; tenant/owner no filtro DB; testes com ID de outra pessoa |
| API2 Broken Authentication | Provedor confiável, tokens curtos/revogáveis, issuer/audience/scopes e proteção de sessão |
| API3 Broken Object Property Authorization | DTOs, allowlist de campo de leitura/escrita, schema de saída |
| API4 Unrestricted Resource Consumption | Rate/concurrency limit, paginação, tamanho de body/resultado, timeouts e quotas |
| API5 Broken Function Level Authorization | Matriz de role/scope em todas as rotas e ações |
| API6 Sensitive Business Flows | Anti-abuse, idempotência, step-up e aprovação para operações de valor |
| API7 SSRF | Allowlist de hosts/protocolos, bloquear localhost/private/metadata ranges, validar DNS e redirects |
| API8 Security Misconfiguration | TLS, headers, CORS restrito, debug desligado, secrets, docs e permissões seguras |
| API9 Improper Inventory Management | Inventário de versões/endpoints, remover shadow/debug routes e depreciar legado |
| API10 Unsafe Consumption of APIs | Validar schema/status/content-type upstream, timeout, limites e confiança por serviço |

Não trate o Top 10 como prova de segurança ou substituto de threat modeling específico.

## 4. OAuth, sessão, API keys e service-to-service

- Reutilize identidade/auth já existente; não escreva authorization server caseiro.
- Quando OAuth/OIDC for necessário, siga o provedor e RFC 9700. Use Authorization Code + PKCE para clientes públicos conforme orientação atual; evite flows obsoletos.
- Tokens devem ter audience, scopes, expiry e propósito claros. Não coloque tokens em URLs.
- API key é credencial de integração limitada, não identidade de usuário. Limite scopes/quotas, armazene hash quando arquitetura permitir, permita rotação/revogação e mostre o segredo apenas na criação.
- Para service-to-service, prefira identidade de serviço e credenciais curtas. Não encaminhe token de um audience para um upstream diferente sem fluxo autorizado de token exchange.
- Não registre headers Authorization, cookies de sessão, refresh tokens, códigos de auth ou API keys.

## 5. Sessão em cookie, browser e CORS

- Se autenticação usa cookie ambient, analise CSRF para operações mutáveis: SameSite apropriado, CSRF token/origin checks e métodos seguros.
- CORS determina quais scripts de browser podem ler respostas; não autentica nem impede clientes não-browser.
- Não combine `Access-Control-Allow-Origin: *` com credenciais. Use allowlist de origens, métodos e headers necessários.
- Evite confiar exclusivamente em `Origin`/`Referer` como auth; são controles complementares.

## 6. SQL, NoSQL e isolamento de dados

- Use queries parametrizadas, ORM/query builder seguro, schema validation e allowlists para campos/ordenação.
- Respeite RLS/policies e roles da base. Não use credencial service-role no browser.
- Se backend usa credencial privilegiada que bypassa RLS, precisa aplicar autorização e tenant filters de forma independente e testada; idealmente use transações/DB roles com privilégio mínimo.
- Nunca permita SQL ou filtro de documento livre vindo do cliente.
- Não exponha tabelas internas, audit logs completos, sessões, refresh tokens ou credenciais. Admin não torna secret legível.

## 7. Arquivos, uploads e downloads

- Defina diretório/bucket permitido e valide canonical path, symlink, nome, tamanho, extensão e MIME real (não confie no `Content-Type` do cliente).
- Bloqueie path traversal e acesso a arquivos fora da raiz; proteja arquivos temporários e nomes previsíveis.
- Use storage privado e URL assinada com TTL curto, método, objeto e escopo limitados. A URL assinada é bearer capability: não logue ou reutilize amplamente.
- Faça validação/scan de conteúdo conforme risco; limite arquivos zip/archive contra zip bombs e extração recursiva.
- Não permita proxy/download arbitrário de URL externa sem defesa SSRF.

## 8. Dados pessoais e compliance

- Classifique PII, dados financeiros, sensíveis e credenciais antes de expor.
- Minimize campos, retenção, logging, busca e exportação.
- Admin deve receber apenas dados operacionais necessários; mascarar ou redigir dados que não precisam aparecer integralmente.
- Planeje acesso, correção, retenção, exclusão, exportação e incidentes de acordo com leis aplicáveis e política do produto. Não afirme conformidade legal sem revisão competente.

## 9. Revisão antes de merge/deploy

- [ ] Function-, object- e property-level auth em todas as operações.
- [ ] Tenant isolation provada por testes negativos.
- [ ] Sem credenciais privilegiadas no client-side.
- [ ] Sem SQL/shell/proxy arbitrário.
- [ ] Upload, SSRF, CSRF, cache e CORS revisados conforme aplicável.
- [ ] Rate, payload, timeouts, pagination e quotas.
- [ ] Logs redigidos e trilha admin íntegra.
- [ ] OpenAPI não transforma rotas protegidas em anônimas.
- [ ] Migrations e rollback avaliados.
- [ ] Dependências analisadas e lockfile atualizado apenas se necessário.

## Fontes

- OWASP API Security Top 10: https://api-security.owasp.org/editions/2023/en/0x00-header/
- OAuth 2.0 Security BCP (RFC 9700): https://www.rfc-editor.org/rfc/rfc9700.html
- HTTP Semantics (RFC 9110): https://www.rfc-editor.org/rfc/rfc9110.html
- Problem Details (RFC 9457): https://www.rfc-editor.org/rfc/rfc9457.html
