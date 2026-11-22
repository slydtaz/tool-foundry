# MCP Everything: protocolo, primitivas e transportes

## 1. Modelo mental e core 2026-07-28

MCP conecta **host** (app de IA), **client** (conector dentro do host) e **server** (serviço de dados/capacidades). Mensagens usam JSON-RPC 2.0; o protocolo define operações, metadata, mensagens e bindings de transporte.

A revisão `2026-07-28` introduziu um core stateless: não há handshake `initialize`/`initialized` nem header `Mcp-Session-Id`. Cada request é autocontido e leva protocolo, client info e capabilities em `_meta`. `server/discover` é uma descoberta opcional. A aplicação pode continuar stateful: crie handle explícito e durável e valide-o em cada chamada, em vez de depender de estado oculto da conexão.

No Streamable HTTP atual, verifique os headers de protocolo/roteamento (`MCP-Protocol-Version`, `Mcp-Method`, `Mcp-Name`) e a consistência com o corpo JSON-RPC. Não assuma que headers são a identidade: clientInfo/headers de roteamento não autenticam usuário.

## 2. Escolha das primitivas

| Primitiva | Use quando | Exemplo | Evite |
|---|---|---|---|
| Tool | Modelo precisa consultar/calcular/agir com parâmetros | `admin_search_orders`, `admin_update_order` | Tool genérica que faz tudo |
| Resource | Cliente precisa ler informação por URI | `app://policies/refunds` | Esconder escrita em `read` |
| Resource template | URI precisa de variável | `app://customers/{customerId}` | Usar ID sem autorização por objeto |
| Prompt | Usuário quer escolher template de interação | `prepare_monthly_report` | Tratar prompt como autenticação ou aprovação |
| Extension | Capacidade especializada além do core | Tasks ou MCP Apps | Assumir suporte universal |

A decisão segue a intenção: leitura contextual por URI tende a resource; operação com argumentos ou side effect tende a tool; fluxo selecionado pelo usuário tende a prompt. Alguns casos podem usar tool que retorna `resource_link` para documentos volumosos.

## 3. Tools

- Nome estável, único dentro do server, sem ambiguidade; use verbos de domínio e audience clara (`admin_list_invoices`, `admin_update_invoice_status`). Ferramentas agregadas por vários servers podem colidir, então host/proxy pode precisar prefixar nome com server/namespace.
- Descrição deve dizer o que faz, dados que lê/alterações que produz, restrições, side effects e quando não deve ser chamada.
- `inputSchema` é JSON Schema válido (default 2020-12 na revisão atual se `$schema` ausente); use objeto fechado com `additionalProperties: false` quando apropriado e enums/bounds explícitos. Tool sem args pode aceitar `{ "type": "object", "additionalProperties": false }`.
- `outputSchema` opcional documenta resposta estruturada; se declarado, servidor deve produzir `structuredContent` conforme o schema. Se suportado, inclua representação legível em TextContent para compatibilidade.
- Valide toda entrada no servidor. Não confie em schema do cliente, descrição, annotations nem modelo.
- Separe consulta de mutação; não use `search_and_update` se policy e efeitos forem diferentes.
- Defina rate, timeout, cancelamento, tamanho e paginação.
- Annotations/hints são metadata não confiável quando server não é trusted; nunca as use como permissão, prova de read-only, segurança ou substituto de confirmação.
- `tools/list` suporta paginação/cache. Ordene deterministicamente. O conjunto pode variar conforme autorização apresentada no request, mas cache deve respeitar `cacheScope`/identidade. Cada `tools/call` revalida auth, scope, objeto e campo.
- O `x-mcp-header` é extensão do schema para espelhar certos parâmetros primitivos em HTTP headers na Streamable HTTP. Use só se gateway precisar mesmo; nunca coloque token, password, secret ou PII nesses parâmetros/headers, pois intermediários podem vê-los. Verifique constraints do protocolo/SDK.

## 4. Resultados e erros de tools

- Use `structuredContent` para dados que host precisa interpretar com precisão; TextContent serve para resumo humano. Não force o modelo a extrair IDs/valores críticos de texto livre.
- Resultados podem conter texto, imagens, áudio, resource links ou embedded resources, mas minimize volume/PII e respeite content types.
- Diferencie erro do protocolo JSON-RPC (request inválido/método inexistente) e falha de execução de tool (`isError: true` no resultado completo). Erro de execução deve dar feedback útil para correção sem revelar SQL, stack, token ou segredo.
- Não invente resultado nem retorne `isError: false` em operação que falhou.
- `resource_link` não significa que o conteúdo foi incluído nem que estará em `resources/list`; valide autorização também em `resources/read`.

## 5. Resources e resource templates

- Use URI estável, esquema próprio bem definido, `name`, descrição e MIME type corretos.
- Use template para recursos endereçáveis por ID/parâmetro; normalize/canonicalize URI e valide o formato.
- `resources/read` é leitura. A autorização é por request, URI, objeto e tenant; UUID não substitui policy.
- Defina limites de bytes, linhas, páginas, retenção e filtros. Para coleção grande, use tools paginadas em vez de resource gigantesco.
- Use annotations para audience/priority/lastModified quando úteis, mas elas são metadados, não controle de segurança.
- Declare subscribe/listChanged somente se cliente/SDK suportarem e implementação realmente enviar updates.
- No core `2026-07-28`, list/read result podem carregar `ttlMs` e `cacheScope`; defina TTL conservador e nunca use scope `public` em conteúdo privado. Cache compartilhado entre usuários/tenants é vazamento.

## 6. Prompts

Prompts MCP são templates enumerados/listados e selecionados pelo usuário no client. Argumentos do prompt parametrizam conteúdo; prompt não autentica nem concede scope. Não coloque segredo, tokens ou instruções capazes de mudar policy de servidor. Se prompt recomendar uma tool, a chamada ainda precisa da autorização normal e confirmação adequada.

## 7. Elicitation e Multi Round-Trip Requests (MRTR)

Na revisão atual, a elicitação é dirigida por ação iniciada pelo usuário/host. Se faltar dado ou for necessária confirmação, o servidor pode retornar `InputRequiredResult` (`resultType: input_required`) com `inputRequests`; o client recolhe aceitação/declínio/cancelamento e reenvia a chamada original com `inputResponses` e, quando fornecido, `requestState`.

- Não abra pedido de informação inesperado fora de uma chamada iniciada.
- Peça apenas campos necessários; schemas pequenos e sem secrets desnecessários.
- `requestState` é estado opaco de continuidade; proteja integridade, escopo, expiração e replay. Não confie nos valores de inputResponses como autorização.
- Use elicitation para consentimento/intenção, não como substituto de scope, step-up auth ou autorização server-side.
- JSON-RPC request ID da nova tentativa deve ser diferente do request original.

## 8. Extensions e Tasks

Extensões MCP são opt-in: client anuncia suporte por request e server declara suporte em discovery/capabilities. Nunca assuma Tasks, MCP Apps ou Skills over MCP em qualquer host.

A extensão `io.modelcontextprotocol/tasks` permite que `tools/call` retorne `resultType: "task"` e handle durável. O ciclo inclui `tasks/get`, `tasks/update` e `tasks/cancel`; não assuma o `tasks/list` experimental antigo. Só crie task depois de garantir persistência durável do handle e estado acessível; cliente só faz polling se o server informar intervalo recomendado. Task é vinculada a actor/tenant e cada get/update/cancel revalida autorização.

Cancelamento é cooperativo: ACK de cancel não garante que o trabalho parou nem que terminou em estado `cancelled`. Se side effect já ocorreu, registre e retorne estado verdadeiro. Trate TTL/expiração, recuperação depois de restart e falha de worker.

## 9. Transportes

### stdio local

- O host inicia processo; mensagens newline-delimited em stdin/stdout.
- stdout é exclusivo para frames de protocolo; logs/debug/status vão para stderr.
- Passe somente env vars necessárias, não todo o ambiente. Proteja command, args, working directory e executável.
- Não abra porta de rede para uma integração estritamente local.
- Teste startup, erros, shutdown, signals, subprocess e paths em Windows/macOS/Linux quando aplicável.

### Streamable HTTP remoto

- Uma única rota MCP com HTTP POST; respostas JSON ou SSE scoped à requisição, conforme revisão/uso.
- HTTPS/TLS, Authorization em cada request protegido, auth/scopes, rate/concurrency/body caps, timeout, observabilidade e proteção de proxy/gateway.
- Não dependa de sticky sessions ou state store protocolar para identidade; persista estado de negócio em storage e use handles explícitos.
- Verifique cabeçalhos de protocolo e roteamento com o body; reject mismatches conforme spec.
- Autorização, audience e tenant precisam ser validados em todo request, inclusive list/read e task operations.

### Legado

HTTP+SSE legado deve existir somente por compatibilidade documentada com cliente antigo. Não misture protocolo de revisão antiga no servidor novo sem adapter/version negotiation explicitamente testada.

## 10. Fontes oficiais

- MCP spec 2026-07-28: https://modelcontextprotocol.io/specification/2026-07-28
- Transports: https://modelcontextprotocol.io/specification/2026-07-28/basic/transports
- Tools: https://modelcontextprotocol.io/specification/2026-07-28/server/tools
- Resources: https://modelcontextprotocol.io/specification/2026-07-28/server/resources
- Prompts: https://modelcontextprotocol.io/specification/2026-07-28/server/prompts
- Authorization: https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
- Tasks extension: https://tasks.extensions.modelcontextprotocol.io/specification/2026-07-28/tasks
- Release notes: https://blog.modelcontextprotocol.io/posts/2026-07-28/
