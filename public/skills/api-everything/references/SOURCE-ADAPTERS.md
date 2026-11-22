# API Everything: adapters para fontes e plataformas

Este documento orienta a descoberta e integração da fonte de verdade. É um checklist de decisões, não uma afirmação de que todos os serviços ou SDKs estão presentes.

## 1. Aplicação e domínio existentes

- Prefira expor uma camada de aplicação/service existente em vez de chamar ORM direto no endpoint.
- Localize validações, políticas, transições de estado, transações, eventos e efeitos colaterais já usados pela UI.
- Se só existe uma lógica na camada client-side, mova a regra crítica para server-side antes de expô-la; regras apenas no browser podem ser contornadas.
- Crie adapter/anti-corruption layer para sistema legado. Preserve semântica e faça validação de resposta.
- Evite criar outro backend, microservice ou event bus sem necessidade mensurável.

## 2. SQL, ORM e banco relacional

- Inspecione schema/migrations/constraints/indexes/views/funções/triggers e relações. Não suponha que uma tabela represente entidade pública.
- Use ORM/query builder/SQL parametrizado. Nunca aceite nome de tabela, coluna, operador, expressão, join ou SQL do cliente.
- Paginação/ordenação devem usar colunas allowlisted e índices adequados; limite consultas caras e N+1.
- Mantenha transações e invariantes do domínio (saldo, estoque, sequência de estados) no banco/service correto.
- Para multi-tenant, defina como `tenant_id` é derivado e aplique escopo em queries, writes, unique constraints e testes.

## 3. Supabase/Postgres/PostgREST

- Descubra se as chamadas existentes passam por Supabase client/PostgREST, Edge Functions, backend próprio ou conexão Postgres direta.
- Entenda roles, JWT claims, grants, RLS policies, views e RPCs. RLS é defesa importante, mas não substitui autorização de negócio nem testes.
- A service-role/secret key pode contornar RLS. Nunca a coloque no browser/mobile bundle, nem a exponha em API response; se o backend precisar dela, trate como credencial de altíssimo privilégio e imponha autorização explícita no servidor.
- Preferir usuário autenticado com JWT/RLS quando arquitetura permitir; se o backend usa role privilegiada, aplicar tenant/owner policy independente e provar com testes negativos.
- Não criar um endpoint genérico para tabela Postgres sem allowlist de tabelas, colunas, operações e regras.

## 4. Firebase/Firestore/serviços semelhantes

- Diferencie SDK cliente sujeito a Security Rules do Admin SDK/credenciais servidor que podem operar com privilégio maior.
- O servidor precisa aplicar a autorização de aplicação ao usar SDK privilegiado; não suponha que regras do client protegem Admin SDK.
- Firestore document paths, subcollections, rules e consultas devem manter isolamento. Teste leitura e escrita cross-user/cross-tenant.
- Limite query depth/size, fan-out e operações caras. Use transações/batches com limites reais do serviço.

## 5. APIs e SaaS de terceiros

- Use documentação e endpoints oficiais. Não raspe HTML, não dependa de endpoints privados não documentados e respeite contrato, quota e termos do fornecedor.
- Registre serviço, scopes OAuth, audience, owner da credencial, quota/rate limit, idempotência, timeouts e comportamento de erro.
- Prefira OAuth delegado e credenciais server-side com menor privilégio. Não reutilize tokens para outro audience nem armazene refresh tokens sem proteção aprovada.
- Valide response schema, status, content-type, tamanho, redirects e erros do upstream. Trate upstream como input não confiável.
- Faça retry somente em operações seguras/transitórias e com backoff/jitter; não repita charge/create sem idempotência.
- Para webhooks do upstream, verifique assinatura usando raw body quando exigido pelo provedor, timestamp e replay window.

## 6. Filesystem e object storage

- Defina raiz de diretórios/buckets e operações por perfil. Canonicalize paths e bloqueie traversal, symlink escape e nomes especiais.
- Preferir metadados e URL assinada curta para transferir arquivos, em vez de trafegar grandes blobs pela API.
- Restrinja URL assinada por objeto, método, TTL e tamanho. Evite exposição pública de buckets privados.
- Validar MIME real, tamanho, extensão, archive depth e malware conforme risco.
- Nunca criar uma rota `readFile(path)` que permita arbitrary filesystem access.

## 7. Filas, eventos e jobs

- Identifique entrega at-least-once/exactly-once (normalmente não prometer exactly-once sem mecanismo real), ordering, deduplication e DLQ.
- Faça handler idempotente e registre event ID; controle retry e poison messages.
- Use job ID opaco e verifique owner/tenant em status/cancel/download.
- Para operação longa, devolva estado/handle consultável; não mantenha request aberto indefinidamente.

## 8. Inventário de evidências

Antes da implementação, registre por integração: docs consultada e data, versão SDK, ambiente, scopes/permissions, fonte de verdade, limites conhecidos, erros/retries e testes que comprovam o comportamento. Não declare uma integração viável antes de confirmar acesso e suporte do SDK/framework.
