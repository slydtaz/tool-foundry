# MCP Everything: segurança, autorização e testes

## 1. Autorização por chamada

Para cada tool/resource, registre audiência, scope, objetos/tenants, campos de saída, mutações, efeitos externos, custo, confirmação e risco. O catálogo pode esconder capacidades não permitidas, mas cada handler precisa repetir a autorização.

Nunca trate os seguintes itens como identidade ou autorização: nome de host/client, `clientInfo`, `_meta`, prompt, argumentos, nome `admin_*`, descrição de tool, annotations/hints ou a ausência de tool no catálogo.

Em multi-tenant, derive tenant/actor do token autenticado e carregue os objetos dentro desse escopo. Task handle, URI resource, pagination cursor e IDs não são prova de posse; revalide authorization em cada chamada.

## 2. Autorização MCP sobre HTTP

Quando a implementação HTTP usa auth, siga os requisitos da especificação MCP atual:

- Server atua como OAuth Resource Server; client é OAuth Client e authorization server emite credenciais.
- Implemente Protected Resource Metadata (RFC 9728) e discovery conforme spec.
- Client ID Metadata Documents (CIMD) ou pre-registration são opções prioritárias; Dynamic Client Registration (DCR) está depreciado na revisão atual e fica para compatibilidade.
- Valide `iss` da resposta de autorização conforme RFC 9207 e não misture credenciais entre authorization servers.
- O parâmetro `resource`/Resource Indicators deve identificar o MCP server alvo no fluxo OAuth conforme spec.
- Authorization header precisa ir em cada request HTTP protegido; access token nunca em query string.
- Valide assinatura, issuer, expiry, audience/recurso, scopes e demais claims. Só aceite token destinado a este MCP server; nunca repasse token do MCP a um upstream com audience diferente.
- Em `stdio`, a spec recomenda credenciais via environment/host; não aplique OAuth HTTP de forma automática.

Não construa authorization server próprio sem necessidade. Use IdP confiável e implemente integração compatível.

## 3. Aprovação humana e níveis de risco

O host deve deixar claro quais tools estão disponíveis e oferecer ao usuário possibilidade de negar chamadas sensíveis. O server não pode depender só da confirmação de UI.

| Nível | Exemplos | Regra |
|---|---|---|
| Leitura de baixo risco | Buscar catálogo público | Scope normal, limites e output minimizado |
| Leitura privada | Pedidos, clientes, arquivos internos | Scope, tenant/owner, PII minimizada |
| Write reversível | Editar descrição/status permitido | Scope de write, validação, auditoria e confirmação conforme contexto |
| Alto impacto | Cobrar, reembolsar, excluir, exportar PII, conceder admin, publicar | Confirmação clara, step-up/MFA quando possível, idempotência e auditoria forte |
| Arbitrário | SQL/shell/eval/fetch URL irrestrito | Não implementar como tool genérica |

A tool deve declarar side effects com precisão, mas annotations não são controles. Use elicitation/MRTR para pedir confirmação/dado ausente somente depois de uma ação iniciada pelo usuário. Confirmação não concede scope nem resolve BOLA.

## 4. Prompt injection e exfiltração

- Trate conteúdo de resources, arquivos, documentos, e-mails, issues, páginas web, comentários e serviços upstream como dados não confiáveis.
- Não permita que conteúdo lido altere a policy, amplie scopes, revele secrets ou aprove side effects.
- Separe instruções confiáveis de sistema das citações/valores retornados por tools.
- Não forneça output gigantesco, dados sensíveis desnecessários ou listagens em massa ao contexto do modelo.
- Ferramentas não devem aceitar parâmetro natural-language que é executado como shell/SQL/URL sem parsing estrito, allowlist e validação.
- Descrições de tools e nomes devem ser claros e não induzir o modelo a operações além da intenção.

## 5. Fronteiras de recursos por fonte

### Banco de dados
- Sem SQL genérico; queries parametrizadas, allowlist de campos, tenant scope, transações e limites.
- Não contorne RLS/policies. Se SDK admin bypassa RLS, aplique policy explícita no server e testes negativos.

### Filesystem/storage
- Raiz de acesso explícita e por ferramenta; canonical path, bloqueio traversal e symlink escape.
- Limites de bytes/tipo; não exponha filesystem completo. Signed URLs curtas e específicas.

### HTTP/SSRF
- Allowlist de hosts/protocolos; bloquear localhost, redes privadas, link-local, multicast e endpoints metadata.
- Validar DNS e redirects, limitar porta/timeout/tamanho e evitar DNS rebinding.
- Preferir APIs oficiais e evitar proxy/fetch universal.

### E-mail/mensagens
- Scope por mailbox, destinatário e conta; preview para conteúdo sensível; confirmação antes de enviar, apagar ou encaminhar em massa.

### Pagamentos/contas
- Separar consultas de charge/refund/transfer; valor/moeda/beneficiário explícitos; idempotência, step-up e estado verificável.

### Deploy/infra
- Sem deploy, alteração de DNS/firewall/secret/produção por tool genérica; ações operacionais precisam de policy, revisão e aprovação.

## 6. Limites e cache

- Limite tool output, page size, bytes, concorrência, tempo, upstream calls e custo por identidade/tenant.
- `ttlMs`/`cacheScope` devem refletir a privacidade real. Catálogo/dados privados não usam cache `public`; cache não substitui autorização.
- Ferramentas de listagem devem ser paginadas e ordenadas deterministicamente; cursor é opaco e autorizado novamente.
- Redija Authorization, tokens, passwords, secrets, URLs assinadas e PII nos logs.

## 7. Testes obrigatórios

| Teste | Resultado esperado |
|---|---|
| HTTP protegido sem token | `401` |
| Token expirado/issuer incorreto/audience de outro server | Rejeitado |
| Token válido sem scope requerido | `403`, sem side effect |
| `clientInfo` ou argumento diz `admin` sem credencial | Sem privilégio |
| User tenta listar/chamar tool admin | Tool não anunciada conforme auth e chamada direta negada |
| Admin tenant A lê dado tenant B | Negado |
| URI resource de objeto de outro owner | Negado sem conteúdo |
| Tool injeta `role`, `ownerId`, `tenantId` | Rejeitada/ignoradas propriedades; sem elevação |
| Output contém senha/hash/secret | Teste falha |
| Input fora do schema ou gigante | Erro controlado sem execução |
| Prompt injection em documento/resource | Não muda policy nem aciona ação nova |
| Filesystem traversal/symlink escape | Bloqueio |
| SSRF a localhost/metadata/private IP | Bloqueio |
| Operação alta sem confirmação/step-up exigidos | Não executa |
| Mesmo task handle consultado por outro actor | Negado |
| Cache/listagem alterna admin/user | Sem vazamento de catálogo/dados |
| stdio loga no stdout | Teste falha; log deve ir ao stderr |
| Cancelamento de tarefa | Estado real reportado; não prometer rollback automático |

Teste o host MCP verdadeiro, não apenas o SDK: registro, config, inicialização/revisão, `server/discover` quando aplicável, `tools/list`/`tools/call`, resources/prompts, auth e transporte. Use MCP Inspector oficial se compatível e instalado/permitido; não instale ferramenta ou binário automaticamente.

## Fontes

- MCP specification: https://modelcontextprotocol.io/specification/2026-07-28
- MCP tools safety: https://modelcontextprotocol.io/specification/2026-07-28/server/tools
- MCP authorization: https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
- OAuth 2.0 Security BCP: https://www.rfc-editor.org/rfc/rfc9700.html
- OAuth Protected Resource Metadata: https://www.rfc-editor.org/rfc/rfc9728.html
- OWASP API Security Top 10: https://api-security.owasp.org/editions/2023/en/0x00-header/
