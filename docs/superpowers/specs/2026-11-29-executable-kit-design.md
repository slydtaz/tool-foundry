# Kit executável e autonomia operacional — desenho

Status: aprovado - revisado por agente principal (big-pickle) em 2026-11-29, com builder check de subagente e conferência das afirmações contra o repositório.

**Data:** 2026-11-29

## Intenção

Transformar as decisões repetidas da `site-setup-orchestrator` em scripts locais verificáveis. O agente deve decidir sozinho o que é leitura e o que é rota segura, e parar apenas nos gates reais (mutação, credencial, pagamento, consentimento, 2FA/captcha, push/deploy, exclusão). Motivo: "mais autonomia" sem evidência executável vira permissão implícita para pular gate — exatamente o risco que a regra de exclusão do Bitwarden acabou de fechar.

## Objetivos

- `inventory` primeiro: preflight + `SITE` com campos observados ou `n/d`, sem inventar e sem segredo.
- `plan`: escolher `mcp → browser → handoff` por capacidade a partir da tabela autoritativa, com classe de risco e gate; nunca executar mutação.
- `verify`: provar efeito observado (marker no corpo/estado), não só HTTP 2xx.
- `ledger`: consolidar linhas, rejeitar célula vazia/segredo/`done` sem efeito e calcular estado agregado por precedência.
- Regra explícita de autonomia no `SKILL.md`: leitura/autoverificação livres; mutação externa só com aprovação por item; credencial nunca.
- Manter a versão `0.2.0-alpha.1` da skill e `0.1.0-alpha.1` publicada. Sem commit, push, deploy ou publicação.

## Não-objetivos

- Não automatizar senha, 2FA, captcha, consentimento OAuth, pagamento, push, merge, deploy ou exclusão.
- Não substituir os MCPs por chamadas diretas inventadas; `handoff` continua `handoff`.
- Não expor ID real, token, segredo ou corpo bruto em saída, log, `public/` ou ledger.
- Não alterar a tabela autoritativa de adaptadores nem enfraquecer a regra de exclusão do Bitwarden.

## Anti-goals (o que tornaria isso uma falha)

- Script que imprime "done" só porque exit code foi `0` ou resposta foi 2xx.
- Input falso de preflight tratado como observação MCP sem registrar a origem local.
- Capacidade desconhecida convertida em `done` por analogia.
- Aprovação de plano reaproveitada como aprovação de item de mutação.

## Restrições

- Node.js 20+, sem dependências; PowerShell 7+ continua só para DPAPI/runner no Windows.
- Toda entrada é `untrusted`: allowlist de campos, validação de formato e sanitização antes de saída.
- Nenhum segredo em argv: entradas e saídas por arquivo local; `--input`, `--output`, `--registry`, `--preflight-file`. Não há `--status`: o status vai em uma linha no stdout.
- `dry-run`/somente leitura por padrão; scripts não chamam MCP de escrita nem mutam serviço externo.
- URL privada/localhost no `verify` exige `--allow-local` explícito (uso de teste/desenvolvimento); o padrão bloqueia para evitar SSRF.
- Saída sanitizada: `n/d` para ausência, `blocked` para falta de evidência/autorização, `done` só com efeito observado.
- `npm run build && npm run test:static` precisa terminar em `0 FAIL`.

## Abordagens

1. **Kit executável (escolhida):** quatro scripts + helper pequeno, com testes estáticos por probe. Custo: mais arquivos para manter; benefício: decisão repetível e evidência gerada pelo próprio runner.
2. **Só política no texto:** barato, mas continua dependendo de disciplina do modelo e não produz saída verificável.
3. **Níveis de autonomia globais sem scripts:** mais ambicioso, porém fácil de usar como desculpa para pular gate; rejeitada.

## Partes decididas (chamadas do agente)

- **Local dos arquivos:** `public/skills/site-setup-orchestrator/scripts/`; documentação em `SKILL.md`, `references/approval-and-evidence.md` e `references/verification.md`; manifesto `public/skills/index.json`.
- **Helper comum:** `scripts/site-kit-lib.mjs` com `ND`, leitura/escrita JSON, `looksSecret`, validação de campos e códigos de saída. Evita quatro cópias da mesma sanitização.
- **Contrato do `site-inventory.mjs`:** `--input <json>` (fatos fornecidos pelo usuário), `--output <json>`, `--preflight-file <json>` opcional para teste/fornecedor local, `--public` para mascarar identificadores reais. Chama `mcp-preflight.mjs` quando não houver arquivo de preflight. Campos: `url`, `repository`, `vercelProject`, `gscProperty`, `ga4PropertyId`, `adsensePublisherId`, `gtmContainerId`, `supportEmail`, `adsEnabled`. Ausência vira `n/d`; `adsEnabled` começa `false` e nunca vira `true` por inferência. Campo com formato de token/chave secreta ⇒ `blocked reason=secret_like_input`, sem gravar saída.
- **Contrato do `site-plan.mjs`:** `--inventory <json>`, `--capabilities <json>`, `--registry <md>` (padrão: `references/adapter-registry.md`), `--output <json>`. Faz parse da tabela autoritativa em vez de duplicá-la. Para cada capacidade: `service`, `capability`, `method`, `reason`, `risk`, `approvalRequired`, `rollback`, `state: não executado`. Preflight `connected` + MCP não-`n/d` ⇒ `mcp`; `needs authentication` ⇒ `handoff`; `failed`/`missing` ⇒ `agent-browser` apenas quando o fallback for `agent-browser`, senão `handoff`/`blocked`; capacidade fora da tabela ⇒ `n/d` + `blocked`. Nenhuma linha de escrita recebe `approvalRequired: false`.
- **Contrato do `site-verify.mjs`:** `--expectations <json>`, `--output <json>`; cada expectativa tem `kind: http-marker` com `url`, `marker`, `method`, `date`, `source`. Faz `GET` somente leitura, exige marker presente no corpo e `content-type` textual; 2xx sem marker ⇒ `blocked reason=marker_absent`. Nunca imprime corpo, cabeçalho ou URL com query suspeita. URL local/privada exige `--allow-local`.
- **Contrato do `site-ledger.mjs`:** `--rows <json>`, `--output <md>`, `--summary <json>`. Campos obrigatórios por linha: `service`, `capability`, `risk`, `source`, `url`, `date`, `method`, `limitation`, `counterEvidence`, `status`. Rejeita `—`, vazio, `provavelmente`, padrão de segredo e `status: done` sem `counterEvidence` avaliada (`n/d` explícito é válido). Agregado por precedência `blocked → não executado → n/d → done`.
- **Autonomia no `SKILL.md`:** tabela "Livre / Só com aprovação / Nunca". Livre: preflight, inventário, plano, verificação de leitura, fechamento de ledger. Aprovação por item: qualquer escrita externa, mesmo reversível. Nunca: senha/token/2FA/captcha/pagamento/consentimento/push/deploy/exclusão de dado. Se o script disser `blocked`, o agente não contorna com analogia.
- **Ordem de implementação:** RED nos gates estáticos → `site-kit-lib.mjs` + `site-inventory.mjs` → `site-plan.mjs` → `site-verify.mjs` → `site-ledger.mjs` → documentação/manifesto/evidência → verde completo. Cada script ganha probe real em `tests/static.mjs`, não apenas checagem de texto.

## Contrato canônico (fechado pelo agente após builder check)

- **Saída:** todo script grava JSON legível em `--output` e imprime **uma** linha `STATE=<state> OUTPUT=<path>`; quando bloqueado, acrescenta ` REASON=<code>`. Nada de JSON no stdout, nada de corpo/token/ID. Formatos de arquivo:
  - `site-inventory`: `{ "state": "done"|"blocked", "preflight": {...}, "SITE": {...}, "sources": {...}, "reasons": [] }`.
  - `site-plan`: `{ "state": "done"|"blocked", "capabilities": [ { "service", "capability", "method", "reason", "risk", "approvalRequired", "rollback", "state": "não executado" } ] }`.
  - `site-verify`: `{ "state": "verified"|"blocked", "checks": [ { "kind", "url", "marker", "method", "date", "source", "status", "reason" } ] }`.
  - `site-ledger`: Markdown em `--output` e `{ "state": <agregado>, "rows": <n>, "counts": { "done": 0, "blocked": 0, "não executado": 0, "n/d": 0 } }` em `--summary`.
- **Exit code:** `0` quando o arquivo de resultado foi escrito, mesmo com `state: blocked`/`n/d` (é uma decisão confiável, não uma mutação); `2` para invocação inválida, entrada ilegível ou falha de escrita — quando não há resultado confiável. `mcp-preflight.mjs` mantém exit `2` próprio; o inventário o converte em resultado `blocked`.
- **Paths:** valores passados em `--input/--output/--preflight-file/--registry` são relativos ao cwd; defaults (`mcp-preflight.mjs`, `adapter-registry.md`) são resolvidos a partir de `import.meta.url`, nunca do cwd. Isso permite rodar da raiz do repo ou da pasta da skill.
- **Matching de capacidades:** comparação exata após `trim` + colapso de espaços internos, case-insensitive, nos dois campos `service` e `capability`. Sem aliases, sem match parcial, sem inferência. Fora da tabela ⇒ `method: n/d`, `risk: n/d`, `state: blocked`, `reason: capability_not_in_registry`.
- **Máscara `--public`:** `url → https://example.com`, `repository → owner/repo`, `vercelProject → vercel-project`, `gscProperty → https://example.com/`, `ga4PropertyId → GA4_PROPERTY_ID`, `adsensePublisherId → pub-XXXX`, `gtmContainerId → GTM-XXXX`, `supportEmail → Suporte@Exemplo.com`; `adsEnabled` permanece booleano e o resultado marca `"masked": true`. Mesmo sem `--public`, URL com userinfo ou query é recusada como `secret_like_input`.
- **Verificação HTTP:** `fetch` com `redirect: 'manual'` (3xx ⇒ `blocked reason=redirect_not_followed`), timeout de 5 s, sem seguir redirects e sem imprimir corpo. `content-type` textual = `text/*`, `application/json`, `application/xml`, `application/x-www-form-urlencoded`, `application/javascript` ou `*+json`; marker é substring literal. Host privado/loopback/link-local/ULA só com `--allow-local`, usado pelo probe de teste.
- **Ledger:** `--summary` tem exatamente as chaves acima; `state` do agregado segue a precedência `blocked → não executado → n/d → done`. `done` agregado é proibido com qualquer linha pendente.

## O que fica para o builder

- Formato das mensagens de erro internas e número final de checks; critério é `0 FAIL`.
- Executar plano em `docs/superpowers/plans/` via `writing-plans`, sem escalar o trabalho sem aviso se o tamanho mudar.

## Risco e rollback

- Risco principal: falso positivo de autonomia. Mitigação: todo script só lê/escreve arquivos locais; `done` agregado é proibido com pendência; gates estáticos cobrem os casos de falha.
- Rollback: apagar os arquivos novos e revert edits em `SKILL.md`, `references/`, `CHANGELOG.md`, `index.json`, `static.mjs` e `SITE-SETUP-RESULTS.md`. Nenhuma mudança externa é feita, então não há rollback de serviço.
