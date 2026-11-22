# API Everything: design, contratos e semântica HTTP

## 1. Escolha do estilo de API

| Necessidade | Escolha inicial | Alertas |
|---|---|---|
| App web/mobile, parceiros, automações | REST/JSON | Recursos claros, contratos estáveis, autorização por objeto/campo |
| Ação de negócio sem CRUD natural | Endpoint de ação/RPC | Nome explícito; não aceitar comandos arbitrários |
| Consulta relacional com seleção flexível | GraphQL | Limites de custo, profundidade, campos e autorização em cada resolver |
| Evento enviado a consumidor externo | Webhook | Assinatura, replay, deduplicação, retries e SSRF no destino |
| Fluxo contínuo em tempo real | SSE/WebSocket | Backpressure, reconnect, autorização contínua e runtime compatível |
| Comunicação service-to-service tipada | gRPC | Compatibilidade de protobuf, gateway e auth; OpenAPI não é substituto universal |

Não crie múltiplos estilos para parecer completo. Use o menor número de interfaces que satisfaça os consumidores reais.

## 2. Perfil, rota e administração

O default é `admin` somente, normalmente sob `/api/v1/admin/...` se essa convenção não conflitar com o projeto. `user` só entra quando solicitado e pode usar `/api/v1/...` ou outro prefixo consistente. O caminho é organização, não controle de acesso.

Admin não significa superuser. Em multi-tenant, derive tenant do contexto autenticado e filtre a consulta na fonte; um administrador de tenant não pode consultar outro tenant. Um superadmin de plataforma precisa ser papel separado com necessidade explícita, logs e controles adicionais.

## 3. Modelagem de recursos e DTOs

Modele conceitos de domínio, não tabelas ou colunas em bruto. Para cada operação, documente:

- método, rota, objetivo, audiência e scope;
- path/query/header/body params, tipos, defaults e limites;
- DTO de entrada allowlisted e DTO de resposta minimizado;
- regra de propriedade/tenant/estado;
- status de sucesso e erros possíveis;
- transação, idempotência, concorrência e side effects;
- paginação, custo, timeout e rate limit.

Use schemas distintos para criação, atualização parcial e resposta. Evite `Partial<DatabaseRow>` como DTO de update se incluir campos internos. Nunca espalhe o body inteiro em objetos do ORM. Não permita escolher tabela, coluna, operador SQL, sort expression ou nome de include diretamente do cliente.

## 4. Semântica HTTP previsível

Siga HTTP Semantics (RFC 9110):

- `GET` e `HEAD` são seguros e não causam escrita/ação externa.
- `POST` é usado para criar ou invocar ação; trate retries de operações não idempotentes.
- `PUT` é substituição idempotente quando essa semântica fizer sentido.
- `PATCH` é atualização parcial, com allowlist e sem interpretação ambígua de `null`/campo ausente.
- `DELETE` só quando o produto suporta e a operação foi aprovada; não esconda destruição em GET ou query string.
- Use status apropriados: `200`, `201` com `Location`, `202` para trabalho assíncrono aceito, `204`, `400/422` para entrada inválida conforme convenção, `401`, `403`, `404`, `409`, `412`, `415`, `429` e erros `5xx`.
- Considere `ETag` + `If-Match`/versão para evitar lost updates. Responda `409` ou `412` de forma consistente em conflito de estado/versão.
- Use `application/problem+json` (RFC 9457) para erros com `type`, `title`, `status`, `detail` seguro e `instance`/correlation ID; nunca inclua stack trace, SQL ou segredo.

Não transforme `401` e `403` em respostas intercambiáveis. Se houver risco de enumeração de recursos, `404` pode ser a política para objeto fora do escopo, mas documente e teste consistentemente.

## 5. Paginação, filtro, ordenação e busca

- Toda coleção precisa de teto máximo e default seguro. Prefira cursor para dados mutáveis/grandes; offset serve para listas pequenas e estáveis.
- Cursor deve ser opaco, validado, vinculado ao filtro/ordenação e, quando necessário, ao tenant/identidade. Não confie em cursor para autorização.
- Filtros, ordenações, includes e campos selecionáveis vêm de allowlist. Parâmetros não podem ser interpolados como SQL/ORM.
- Defina comportamento para filtro inválido, cursor expirado, empate de ordenação e registros removidos entre páginas.
- Proteja busca textual contra consultas caras, wildcard excessivo e exfiltração por enumeração.

## 6. Contrato OpenAPI

OpenAPI descreve uma interface HTTP; não confunda sua versão com JSON Schema, SDK, gateway ou runtime. Em 21/11/2026, OpenAPI 3.2.1 (10/09/2026) é a versão publicada mais recente localizada. Antes de adotá-la, teste o suporte real do validator, gerador de clientes, gateway e docs renderer. Se houver incompatibilidade, fixe a versão publicada mais recente que passe no toolchain e registre o motivo.

O contrato deve refletir implementação real e conter:

- `openapi`, `info`, `servers`, `paths`, schemas e `securitySchemes`;
- autenticação e scopes globalmente e por operação;
- parâmetros com formato, limites, enum, exemplos e `required` correto;
- schemas separados de input/output, evitando campos internos;
- responses de sucesso/erro, Problem Details, paginação e headers;
- callbacks/webhooks somente quando implementados;
- tags, `operationId` estáveis e `deprecated`/política de versão quando necessário.

Atenção: `security: [{}]` torna a segurança opcional naquele requisito; `security: []` remove a exigência herdada do nível superior. Revise rotas anônimas explicitamente. Não marque documento como completo se paths/schemas não baterem com runtime.

Valide referência `$ref`, schema recursion, exemplos, `format`, segurança e consistência com testes de contrato. Não edite manualmente artefatos gerados sem atualizar a fonte correspondente.

## 7. Versionamento e evolução

- Preserve compatibilidade dentro da versão contratual sempre que possível.
- Mudança incompatível: planeje versão/rota nova, depreciação, telemetria de uso e janela de migração. Não altere tipo/campo/enums silenciosamente.
- Adicione campos opcionais de forma compatível quando os clientes os tolerarem; confirme que clients gerados não rejeitam propriedades inesperadas.
- Mantenha changelog, política de depreciação e inventário de endpoints antigos/ocultos.
- Não crie versionamento artificial para cada deploy.

## 8. Cache e privacidade

- Dados públicos podem usar cache público quando a política permitir.
- Dados pessoais, administrativos e tenant-scoped devem ter regras privadas; para respostas sensíveis, prefira `Cache-Control: private, no-store` ou política estritamente justificada.
- Não permita que CDN/proxy compartilhe responses autenticadas entre identidades/tenants.
- `Vary` e cache keys não substituem autorização. Nunca cacheie uma resposta admin sem identidade/tenant na chave e política adequada.

## 9. Operações assíncronas

Para operações longas, prefira `202 Accepted`, ID de job opaco, endpoint de status, estado terminal, expiração e cancelamento cooperativo quando aplicável. O job precisa carregar actor/tenant e validar acesso em cada consulta/cancelamento. Idempotência evita jobs duplicados. Não segure request HTTP aberto sem necessidade nem declare cancelamento efetivo antes de confirmar estado.

## 10. Fontes normativas

- OpenAPI 3.2.1: https://spec.openapis.org/oas/v3.2.1.html
- HTTP Semantics: https://www.rfc-editor.org/rfc/rfc9110.html
- Problem Details: https://www.rfc-editor.org/rfc/rfc9457.html
- OAuth 2.0 Security BCP: https://www.rfc-editor.org/rfc/rfc9700.html
