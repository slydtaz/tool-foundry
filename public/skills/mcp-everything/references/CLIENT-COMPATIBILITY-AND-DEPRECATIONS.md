# MCP Everything: compatibilidade, extensões e depreciações

## 1. Matriz de compatibilidade antes da implementação

Registre antes de codificar:

| Dimensão | Verificação |
|---|---|
| Host/client | Nome e versão do aplicativo que realmente vai conectar |
| SDK servidor | Linguagem, versão major/minor e revisão MCP suportada |
| Revisão MCP | `2026-07-28` ou revisão mais antiga comprovadamente exigida pelo host |
| Transporte | `stdio` ou Streamable HTTP; não inferir HTTP remoto pela existência de MCP config |
| Primitivas | Tools/resources/prompts efetivamente suportados |
| Auth | OAuth support, metadata discovery, CIMD/pre-registration, scopes e audiência |
| Extensions | Tasks/MCP Apps/Skills over MCP e versão exata; opt-in dos dois lados |
| Runtime | Processo, env, filesystem, rede, TLS, proxy, serverless/long-running |
| Config | Formato atual do host, localização e secret injection |

A spec oficial não garante que todos os hosts/SDKs implementem todas as features. Prove suporte pelo documento/changelog do host e por teste de integração. Não confunda “SDK implementa” com “cliente suporta”.

## 2. Revisão 2026-07-28: mudanças importantes

A versão publicada em 28/07/2026 tornou o core stateless:

- O protocolo não usa mais o handshake `initialize`/`initialized` nem `Mcp-Session-Id`.
- Cada request é autocontido e carrega protocolo/client info/client capabilities em `_meta`.
- `server/discover` é descoberta opcional, não uma etapa universal obrigatória.
- Streamable HTTP usa headers de método/nome para roteamento; valide consistência entre headers e body JSON-RPC.
- List/read responses podem trazer `ttlMs` e `cacheScope`; respeite privacidade e authorization-specific caching.
- Elicitation e outras interações server-to-client usam Multi Round-Trip Requests, evitando depender de stream bidirecional aberto.
- Tasks foi movido a extension `io.modelcontextprotocol/tasks`; não copie o lifecycle experimental anterior.

Se cliente antigo exigir revisão anterior, implemente um target/adapter compatível de forma explícita e teste ambos. Não misture mensagens, headers, sessão ou semantics de duas revisões no mesmo handler sem negociação/documentação.

## 3. Depreciações anunciadas para a revisão atual

A comunicação oficial da revisão `2026-07-28` marca como depreciados:

- **Roots**;
- **Sampling**;
- **Logging**;
- **HTTP+SSE legado**.

A manutenção de compatibilidade tem janela mínima anunciada de 12 meses desde a revisão; não trate isso como garantia eterna. Novas implementações não devem adotar esses recursos. Para dados locais, passe paths/URIs explícitos ou configuração de servidor em vez de depender de Roots; se servidor precisa de LLM completion, use provider API própria quando apropriado em vez de Sampling legado; use observabilidade própria/OTel em vez de MCP Logging legado. Mantenha suporte apenas quando cliente atual realmente exigir e com plano de migração.

## 4. OAuth atualizado

A revisão atual formaliza mudança para Client ID Metadata Documents (CIMD) e deprecia Dynamic Client Registration (DCR), mantendo DCR para compatibilidade. Também reforça issuer validation, vinculação de client credentials ao issuer e Resource Indicators. Antes de implementar OAuth:

1. Confira as opções disponíveis no provider: CIMD, pré-registro, DCR legado.
2. Siga a prioridade e os requisitos da spec atual; não invente endpoints de discovery.
3. Valide `iss` sem normalização indevida conforme RFC 9207.
4. Use `resource` para identificar o MCP server alvo conforme RFC 8707.
5. Exija token próprio para aquele resource server e audience; envie Authorization em todo request HTTP protegido.
6. Não receba ou repasse tokens de outro audience/authorization server.
7. Em stdio, prefira env/secret manager mínimos; MCP OAuth HTTP não se aplica automaticamente.

## 5. Extensions

Extensions são opt-in e dependem de client e server. Antes de usar, verifique nome, revisão, capabilities e suporte da implementação.

### Tasks (`io.modelcontextprotocol/tasks`)

Para `tools/call` assíncrono, o client deve anunciar extensão. O server pode responder com `resultType: "task"` e handle persistente. O client usa `tasks/get`, `tasks/update`, `tasks/cancel`. O server deve criar o registro durável antes de devolver o handle. Valide actor/tenant em todas as operações. Respeite `pollIntervalMs`, TTL e estados terminais; cancellation é cooperativa e não garante interrupção nem rollback.

Não use `tasks/list` da API experimental antiga. Para clientes sem Tasks, use alternativa documentada: resposta síncrona limitada, status endpoint/resource fora de MCP, ou job id exposto por uma tool normal.

### MCP Apps

Só implemente quando a experiência precisar de UI embutida e o host/SDK oferecer a extensão. UI é apresentação; todas as operações continuam autorizadas no servidor e conteúdo UI não é confiável.

### Skills over MCP

É extensão de distribuição/consumo de instruções estruturadas, não substituto automático de filesystem skills. Use apenas quando host/client desejado suportar. Continue mantendo a skill principal em formato portátil quando necessário.

### Enterprise Managed Authorization

Não assuma que existe no provider/host. Só usar se cliente e servidor implementarem a extensão e o usuário/organização a tiver autorizado.

## 6. Checklist de migração de servidor legado

- [ ] Inventariar revisão, SDK, client e transportes em produção.
- [ ] Identificar dependências de `initialize`, `initialized`, `Mcp-Session-Id`, sticky session e estado de conexão.
- [ ] Migrar identidade/tenant para validação por request; estado de workflow para handles duráveis.
- [ ] Atualizar roteamento HTTP headers e consistência com JSON-RPC body.
- [ ] Rever OAuth discovery, issuer, resource indicator, audience, DCR/CIMD.
- [ ] Migrar elicitation para MRTR e Tasks para a extensão atual.
- [ ] Rever cache scope, TTL, ordenação determinística e notification stream.
- [ ] Remover uso novo de Roots/Sampling/Logging/legacy SSE; manter adapter só por compatibilidade comprovada.
- [ ] Executar testes com client atual e fallback legado real, se suportado.

## Fontes oficiais

- Spec 2026-07-28: https://modelcontextprotocol.io/specification/2026-07-28
- Release notes: https://blog.modelcontextprotocol.io/posts/2026-07-28/
- Tasks extension: https://tasks.extensions.modelcontextprotocol.io/specification/2026-07-28/tasks
- Authorization: https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization
- Transports: https://modelcontextprotocol.io/specification/2026-07-28/basic/transports
- MCP TypeScript SDK v2: https://ts.sdk.modelcontextprotocol.io/
- MCP Python SDK: https://py.sdk.modelcontextprotocol.io/
