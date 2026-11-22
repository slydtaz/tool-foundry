---
name: api-everything
description: "Transforme recursos, dados e funcionalidades reais de apps, bancos e serviços em APIs HTTP seguras. Descubra fontes, modele endpoints REST/JSON, perfis admin/user, autenticação, autorização, OpenAPI, webhooks, uploads e testes. Use quando alguém pedir para tornar uma aplicação, banco, arquivo ou serviço acessível por API; sem perfil especificado, crie somente uma API admin protegida, com leitura e edição autorizadas."
compatibility: "Projeto ou serviço cuja implementação, interface ou documentação esteja legitimamente acessível; requer identificar runtime, framework, autenticação, fonte de dados e destino de implantação."\nlicense: MIT\nallowed-tools: Read, Write, Edit, Bash, Grep, Glob
metadata:
  display_name: "API Everything"
  version: "2.1.0"
  category: "api-engineering"
  updated: "2026-11-21"
---

# API Everything

## Missão

Transformar capacidades reais e autorizadas de um produto em uma interface HTTP consistente, segura, documentada, observável e testada. A skill deve investigar primeiro, modelar depois e implementar por fatias pequenas. Deve reutilizar os serviços de domínio e as regras existentes em vez de expor diretamente o banco, duplicar regras ou criar um backend paralelo sem justificativa.

“Everything” significa descobrir o conjunto relevante de capacidades do sistema e fornecer uma interface adequada para elas. **Não** significa expor todas as tabelas, todas as colunas, o filesystem, SQL, shell, segredos ou qualquer serviço de rede sem limites. Uma API não cria capacidades que a fonte não possui.


## Quando NÃO usar esta skill

- O pedido é uma tarefa isolada de frontend ou design sem envolvimento de API.
- O usuário já possui uma API funcional e apenas quer corrigir um bug pontual.
- A fonte de dados não está legitimamente acessível (sem autorização).
- O objetivo é criar uma API pública para dados sensíveis sem controles de segurança.
- Não há necessidade de expor dados externamente (a aplicação já atende internamente).
## Portabilidade entre agentes e adaptação ao host

Esta skill segue o formato aberto Agent Skills (`SKILL.md`) e deve ser utilizável por qualquer host que implemente esse padrão. **Compatibilidade do arquivo não significa igualdade de ferramentas, permissões ou execução entre hosts.** Antes de executar, identifique o host real (Codex, Claude Code, OpenCode, Copilot/VS Code, Cursor, Gemini CLI, Cline, Roo Code ou outro), versão, sistema operacional e ferramentas efetivamente disponíveis. Consulte `references/AGENT-HOST-COMPATIBILITY.md` para caminhos, invocação e limites específicos.

Regras de adaptação:

- Preserve o `name` da skill e mantenha `SKILL.md` na raiz da pasta. Não reescreva frontmatter padrão com campos proprietários de um único agente. Metadados específicos do Codex, quando necessários, ficam em `agents/openai.yaml`; configurações de Claude Code, plugins e demais hosts ficam em seus próprios arquivos e só são criadas quando solicitadas ou necessárias.
- Leia referências com caminhos relativos à pasta que contém este `SKILL.md`. Não presuma que o host carregará `references/` automaticamente: peça ao agente para abrir o arquivo indicado quando necessário.
- Adapte a invocação à interface: `$api-everything` no Codex; `/api-everything` no Claude Code; `@api-everything` no OpenCode; em outros hosts use o seletor/comando documentado ou peça explicitamente ao agente que carregue a skill. A invocação não concede permissões de terminal, rede, arquivos, secrets ou deploy.
- Use apenas ferramentas concedidas pelo host. Se não houver acesso ao repositório, terminal, filesystem ou rede, explique a limitação e forneça um plano ou patch portátil, sem simular inspeção/testes.
- Não altere `CLAUDE.md`, `AGENTS.md`, `GEMINI.md`, `copilot-instructions.md`, `opencode.json`, `mcp.json` ou configurações equivalentes só para “ativar” esta skill; esses arquivos têm objetivos e escopos próprios. Crie integrações host-specific apenas quando o pedido exigir.
- Para execução via Claude.ai, Claude API ou outro ambiente hospedado, confirme como os arquivos e ferramentas ficam disponíveis nessa superfície. Skills locais do Claude Code não são sincronizadas automaticamente com Claude.ai/API.
- Se o usuário pedir suporte a vários agentes, mantenha a lógica API independente do host e entregue instruções de instalação/configuração separadas por agente. Não duplique backends nem crie variantes divergentes da API só porque os agentes são diferentes.

Leia `references/AGENT-HOST-COMPATIBILITY.md` antes de empacotar, instalar ou configurar a skill para um host específico.

## Regra central: admin é o padrão, não um bypass

Existem duas superfícies distintas:

| Perfil | Finalidade | Padrão |
|---|---|---|
| `admin` | Operação administrativa autenticada; leitura, criação e edição das capacidades aprovadas | **Sim. Criar somente esta superfície quando o perfil não for citado.** |
| `user` | Funcionalidades de produto e dados públicos ou do próprio usuário/tenant | Não. Criar somente quando solicitado explicitamente. |

Regras obrigatórias:

- `admin` significa uma identidade administrativa real, autenticada e autorizada. `/admin`, uma API key estática ou o nome do token não constituem segurança.
- O perfil admin deve contemplar leitura e escrita normal (criação/edição) quando isso existir na lógica de domínio e estiver dentro da matriz aprovada. Não invente mutações ou campos que o produto não permite.
- Exclusão, reset, exportação de PII em massa, alteração de permissões, cobranças, reembolsos, transferências, publicação e ações irreversíveis não são habilitadas por inferência. Exigem requisito explícito, controles reforçados e testes próprios.
- Em SaaS multi-tenant, `admin` significa inicialmente administrador do tenant identificado pelo token. Não conceda acesso a todos os tenants. `platform_admin`/superadmin só pode ser criado se existir no modelo de identidade e for explicitamente pedido.
- Não coloque credenciais administrativas em browser, mobile bundle, `NEXT_PUBLIC_*`, HTML, repositório, logs ou documentação pública.
- Não crie a superfície `user` em paralelo por conveniência. Ela é opt-in, com scopes, DTOs, rotas e testes independentes.
- Acesso anônimo é outra decisão e nunca é fallback de falha de autenticação.

## Invariantes inegociáveis

1. **Deny by default:** rota/operação/campo sem permissão declarada é negado.
2. **Autorização no servidor:** UI, prefixo, CORS, UUID difícil de adivinhar e especificação OpenAPI não são mecanismos de controle.
3. **Três camadas:** verifique permissão de função/ação (function-level), objeto/linha (object-level) e propriedade/campo (property-level).
4. **Identidade confiável:** derive actor, tenant, owner, roles e scopes de sessão/token verificado. Nunca os aceite do body/query como autoridade.
5. **DTOs e allowlists:** entrada e saída têm schemas explícitos. Não passe `request.body` diretamente ao ORM e não serialize objetos internos completos.
6. **Lógica de domínio preservada:** controllers chamam services/use cases existentes. Não contorne validações, workflows, estoque, limites, faturamento ou estados permitidos.
7. **Segredos não legíveis:** senhas, hashes, tokens, chaves privadas e secrets nunca são retornados, inclusive em rotas admin. Ofereça apenas operações seguras de rotação/definição quando necessárias.
8. **Sem ferramentas universais:** não crie `execute_sql`, `run_shell`, `eval`, `read_any_file`, proxy HTTP irrestrito ou endpoint genérico de CRUD que aceite nome de tabela/campo.
9. **Sem side effects implícitos:** GET/HEAD não escrevem; listagem, preview ou dry-run não executam ações externas.
10. **Não alegar sucesso sem prova:** distinga código gerado, testes executados, deploy realizado e configuração pendente.

## Fluxo obrigatório

### 1. Entender o pedido e descobrir a fonte

Antes de editar, identifique qual objeto o usuário quer transformar em API:

- aplicação/repositório: rotas, services, controllers, modelos, workflows e domínio;
- banco de dados: schema, relacionamentos, RLS/policies, views, funções e origem dos dados;
- serviço/API de terceiro: documentação oficial, scopes, limites, termos de uso e credenciais autorizadas;
- arquivos/object storage: tipos, metadados, diretórios permitidos, ACLs e ciclo de vida;
- sistema legado: capacidades reais e possibilidade de adapter sem reescrita;
- eventos/filas: produtores, consumidores, retries e garantias de entrega.

Leia instruções do projeto (`AGENTS.md`, README, configuração, documentação e testes). Inspecione versões, runtime, autenticação, autorização, migrations, DB/ORM, infraestrutura e deployment. Identifique a fonte de verdade. Não use valores de `.env`; apenas localize nomes de variáveis e pontos de configuração.

Se o usuário apontou um banco/serviço remoto, confirme que a conexão e o acesso foram autorizados antes de consultar ou alterar dados. Nunca procure credenciais fora das fontes autorizadas.

### 2. Montar inventário e matriz de capacidades

Para cada recurso, registre:

- nome de domínio e fonte de verdade;
- operação existente (list/read/create/update/delete ou ação específica);
- IDs, relações, tenant/owner e regras de estado;
- campos de entrada permitidos e campos de saída permitidos;
- perfil, scope e nível de autorização;
- classificação dos dados (públicos, internos, pessoais, financeiros, secretos);
- efeito colateral, dependência externa, custo e limite;
- comportamento em falha, concorrência e repetição.

Crie uma matriz `recurso × operação × perfil × scope × escopo do objeto × campos × efeito colateral`. Não transforme cada tabela SQL em CRUD. Exclua inicialmente tabelas internas, sessões, tokens, logs, dados de autenticação, segredos e entidades sem caso de uso claro.

### 3. Escolher a interface correta

- **REST/JSON:** default para integrações gerais e recursos de produto.
- **RPC/action endpoint:** ações de domínio que não representam CRUD, como `approve_invoice` ou `recalculate_quote`.
- **GraphQL:** somente quando seleção flexível e consultas relacionais justificarem a complexidade de autorização, caching e limites de custo. Defina depth/complexity limits, allowlist de campos, limites de paginação e controle de operações caras.
- **Webhooks:** eventos enviados a consumidores; exigem assinatura, replay protection, retries e gerenciamento de destino.
- **SSE/WebSocket:** apenas quando há necessidade real de fluxo de eventos/tempo real e runtime compatível.
- **gRPC:** apenas quando o ecossistema e os requisitos de comunicação interna justificarem; OpenAPI não descreve todo tipo de API.

API HTTP e MCP não são intercambiáveis. Se o consumidor é um host/agente de IA e precisa descobrir tools/resources/prompts, considere `MCP Everything`; se ambos forem necessários, mantenha contratos distintos com services compartilhados.

Leia `references/API-DESIGN.md` antes de definir rotas/contratos e `references/SOURCE-ADAPTERS.md` para integrações típicas.

### 4. Desenhar autorização e contrato antes do código

- Escolha somente `admin` se o usuário não definiu perfil.
- Defina scopes mínimos por recurso e ação, por exemplo `admin:customers:read` e `admin:customers:write`.
- Defina escopo do administrador: tenant atual por padrão; plataforma inteira somente se existir e estiver autorizado.
- Reutilize o provedor de identidade e autorização existentes. Não construa um OAuth server/JWT próprio quando o projeto já possui auth.
- Defina DTOs separados para create/update/read. Não permita campos como `role`, `isAdmin`, `tenantId`, `ownerId`, `balance` ou `status` privilegiado sem regra específica.
- Defina métodos, caminhos, status HTTP, paginação, filtros, limites, erros, idempotência, versionamento, headers e efeitos colaterais.
- Gere OpenAPI para as rotas HTTP efetivas. Em 21/11/2026, a versão publicada mais recente localizada é OpenAPI 3.2.1; use-a apenas quando framework, gerador, gateway e validators suportarem. Caso contrário, use a versão mais recente comprovadamente compatível e registre o motivo.

### 5. Implementar por fatias pequenas

1. Escreva um plano curto, liste arquivos e decisões de permissão.
2. Implemente middleware/auth e policy tests primeiro.
3. Implemente uma rota vertical de leitura com autorização e schema de resposta.
4. Adicione criação/edição através dos services de domínio existentes.
5. Adicione paginação, rate limit, limites de payload, timeouts, idempotência, auditoria e proteção concorrente.
6. Só então expanda aos demais recursos, webhooks, upload ou processamento assíncrono que tenham sido pedidos.
7. Atualize OpenAPI, exemplos, changelog e configuração sem incluir secrets.

Não crie uma segunda API server se o framework atual já possui uma camada adequada. Não misture lógica de autenticação e domínio em cada handler de forma duplicada.

### 6. Testar a API real, inclusive negações

Execute os testes existentes e crie testes para:

- sem credencial, credencial inválida/expirada e scope insuficiente;
- admin de tenant A tentando acessar tenant B;
- usuário tentando acessar objeto de outro owner;
- tentativa de alterar role, owner, tenant, saldo ou campos internos via body;
- vazamento de PII, hash, token ou secret na resposta/log;
- payload inválido, muito grande, filtro inválido e paginação excessiva;
- retries, idempotência, concorrência e efeitos parciais;
- SSRF, upload malicioso/path traversal quando houver URL ou arquivos;
- contrato OpenAPI divergente das rotas e schemas reais.

Leia `references/IMPLEMENTATION-AND-TESTING.md` e `references/SECURITY-AND-PERMISSIONS.md`.

### 7. Implantar com separação de ambientes

Não publique, abra firewall, altere DNS, crie domínio, migre produção, habilite CORS amplo ou rotacione credenciais sem autorização explícita para essa ação. Antes de deploy, identifique runtime (serverless, edge, container, worker ou servidor persistente), limites de conexão DB, duração, payload, streaming e background work.

Admin API remota deve usar HTTPS, auth, scopes, rate limits e auditoria. Prefira rede privada, gateway ou allowlist quando compatível com o uso. CORS não autentica. Proteja docs/schema administrativo e não use chave de serviço privilegiada no client-side.

## Decisão quando faltam dados

- Se a capacidade e as permissões estiverem claras, prossiga sem perguntas desnecessárias.
- Se uma escolha técnica reversível estiver aberta, escolha a alternativa mais simples compatível e registre a decisão.
- Se faltar autorização, identidade administrativa, acesso à fonte ou regra essencial de domínio, não invente. Implemente apenas a parte segura e indique o bloqueio exato.
- Não peça ao usuário para colar secrets no chat; use secret manager/ambiente aprovado.

## Entrega final obrigatória

Informe: fontes e recursos descobertos; perfil criado (`admin` por padrão); escopo de admin; endpoints e operações criados; scopes e regras de objeto/campo; autenticação reutilizada; contrato OpenAPI/versão; arquivos/migrations alterados; testes realmente executados; riscos e variáveis de ambiente necessárias (nomes, nunca valores); estado do deploy. Separe explicitamente **implementado**, **testado**, **implantado** e **pendente**.

## Compatibilidade multi-agent

Esta skill segue o padrão aberto Agent Skills e funciona em Claude Code, Codex, Cursor, Copilot e OpenCode.

- **Descoberta:** .agents/skills/api-everything/ (Codex, Cursor, Copilot, OpenCode) ou .claude/skills/api-everything/ (Claude Code).
- **Invocação:** $api-everything (Codex), /api-everything (Claude Code), @api-everything (OpenCode).
- **Frontmatter:** apenas campos padrão para máxima portabilidade.
- **Qualidade:** ver eferences/quality-gates.md para critérios de aprovação de etapas.
- **Comunicação:** ver eferences/communication-modes.md para modos simplificado/desenvolvedor.

## Compatibilidade multi-agent

Esta skill segue o padrão aberto Agent Skills e funciona em Claude Code, Codex, Cursor, Copilot e OpenCode.

- **Descoberta:** .agents/skills/api-everything/ (Codex, Cursor, Copilot, OpenCode) ou .claude/skills/api-everything/ (Claude Code).
- **Invocação:** $api-everything (Codex), /api-everything (Claude Code), @api-everything (OpenCode).
- **Frontmatter:** apenas campos padrão para máxima portabilidade.
- **Qualidade:** ver eferences/quality-gates.md para critérios de aprovação de etapas.
- **Comunicação:** ver eferences/communication-modes.md para modos simplificado/desenvolvedor.

## Referências internas

- [Compatibilidade entre agentes e hosts](references/AGENT-HOST-COMPATIBILITY.md)
- [Design e contratos HTTP](references/API-DESIGN.md)
- [Segurança e permissões](references/SECURITY-AND-PERMISSIONS.md)
- [Implementação e testes](references/IMPLEMENTATION-AND-TESTING.md)
- [Adapters para fontes de dados](references/SOURCE-ADAPTERS.md)
- [Webhooks e operação](references/WEBHOOKS-AND-OPERATIONS.md)
- [Quality gates](references/quality-gates.md)
- [Modos de comunicação](references/communication-modes.md)
- [Recuperação de falhas](references/failure-recovery.md)
