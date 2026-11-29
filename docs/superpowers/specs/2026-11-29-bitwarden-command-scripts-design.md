# Scripts de comando para Bitwarden/agente — Design Spec (curto)

Status: aprovado - revisado por agente principal (big-pickle) em 2026-11-29
Correção de execução (2026-11-29): o acento correto de `Laudo Rapído` é `í` (U+00ED, 237), não `Í` (U+00CD, 205); a mojibake observada vinha da decodificação CP850 da saída do `bw`.
**Data:** 2026-11-29  
**Relacionado:** `2026-11-28-vercel-identity-bitwarden-design.md`  
**Versão alvo da skill:** `0.2.0-alpha.1` (sem bump; produção continua `0.1.0-alpha.1`)

## 1. Objetivo

Transformar o helper temporário que funcionou (`bw unlock --raw` em janela visível → `bw list folders` → arquivos sanitizados) em três comandos oficiais da skill, com regra de bootstrap quando o arquivo não existir. O agente deve conseguir listar/conferir pastas do Bitwarden e operar um comando visível sem jamais receber senha, token de sessão ou 2FA no contexto.

## 2. Evidência que motivou (RED observado)

- MCP `bitwarden` expõe apenas `status`, `unlock`, `sync`, `create_folder`; **`list` não existe**, então `reuse-before-create` ficou dependente do proprietário digitar `bw list folders`.
- O cache local `data.json` tem `folder_folders`, mas os nomes estão cifrados — inutilizável sem a chave do cofre.
- O helper temporário precisou de duas correções reais: (1) `2>$null` supria o prompt e o unlock falhava; (2) a comparação de `Laudo Rapído` falhou por mojibake (`Laudo Rap├¡do`) vindo da chamada MCP.
- O unlock em janela visível funcionou: `AUDIT_OK count=8`. As quatro pastas esperadas existem (a de acento com o nome errado).

## 3. Não-objetivos e limites duros

- Não criar conta, pagamento, item com senha, push, merge ou deploy.
- Não pedir/colar/imprimir/logar senha, 2FA, captcha, `BW_SESSION` ou client secret no chat, repo, `.env`, argv ou saída de ferramenta.
- Não enfraquecer o gate que proíbe `BW_SESSION =` e `process.env.BW_SESSION` em arquivos servidos.
- Não publicar IDs de pastas nem resposta completa do `bw`.
- A correção da pasta com acento foi autorizada no escopo A desta sessão; a execução real ainda depende do proprietário presente para digitar a senha na janela visível e da verificação por relistagem. Será feita com o script novo, não com MCP.

## 4. Abordagens consideradas

| Abordagem | Trade-off | Decisão |
|---|---|---|
| **A — 3 scripts PowerShell + bootstrap no SKILL.md** | Reusa o padrão já validado nesta máquina; PowerShell 7 é o padrão da skill no Windows; sem dependência nova. | **Escolhida** |
| B — só documentar MCP/web vault | MCP não tem `list`; web vault ficou preso no spinner; não resolve `reuse-before-create`. | Rejeitada |
| C — Python ou Rust | Mais uma dependência e outro runtime para a mesma tarefa; ganho nenhum sobre o helper que já funciona. | Rejeitada |

Para suporte a `agent-browser`/agente: **runner com arquivos sanitizados + abertura da vault web** (opção “Ambos” aprovada), não apenas um dos dois.

## 5. Desenho

### 5.1 `scripts/bitwarden-list.ps1`

- Parâmetros: `-OutputPath`, `-StatusPath` (padrão sob `%TEMP%\site-setup-orchestrator\`).
- Se `$env:BW_SESSION` estiver ausente, chama `bw unlock --raw` no mesmo processo; `stderr` permanece visível para o proprietário digitar a senha; o token é capturado apenas em variável local e aplicado com `Set-Item Env:\BW_SESSION -Value ...` (sem literal `BW_SESSION =` no arquivo servido, sem argv, sem impressão).
- Chama `bw list folders` e grava **somente** `names` e `count` em JSON UTF-8. Status: `AUDIT_OK count=N` ou `AUDIT_FAIL reason=<código fixo>`.
- Nunca imprime token, nunca grava resposta bruta, nunca aceita senha por parâmetro.

### 5.2 `scripts/bitwarden-ensure-folders.ps1`

- Parâmetros: `-Product` (obrigatório), `-Parent` (padrão `Sub products Online accounts`), `-Commit` (opt-in).
- Chama a listagem acima, compara o caminho completo `Parent/Product` com comparação ordinal sensível a Unicode (detecta mojibake em vez de escondê-lo).
- Sem `-Commit`: `dry-run: pasta não criada`. Com `-Commit`: só cria se a leitura foi confiável; usa argumento UTF-8 do PowerShell 7 (não MCP) para evitar o `í` corrompido; relista para verificar e só então registra `presente`.
- Leitura falha, nome duplicado ou acento divergente → `blocked`/falha, nunca criação por suposição.

### 5.3 `scripts/agent-command-runner.ps1`

- Parâmetros: `-ScriptPath`, `-ArgumentList`, `-StatusPath`, `-OpenUrl` (conforme implementado; `-ResultPath` e `-WindowStyle` ficaram fora de escopo).
- Abre janela visível usando um `.cmd` temporário que aponta para o `pwsh.exe` real (o atalho do WindowsApps falhou com `Start-Process` direto nesta máquina). O `.cmd` contém apenas caminhos, nunca segredo.
- O script filho escreve status/resultado sanitizados; o agente lê só esses arquivos.
- `-OpenUrl` abre `https://vault.bitwarden.com/#/folders` para conferência visual via `agent-browser`/`handoff`; se o cofre travar no spinner, o runner continua sendo a fonte confiável.

### 5.4 Bootstrap e documentação

- `SKILL.md`: nova subsecção em “Scripts da skill” com o contrato mínimo de cada comando e a regra: **se o arquivo não existir no workspace, recriá-lo pelo contrato antes de continuar**; nunca substituir por senha/token no chat.
- `references/bitwarden.md`: fluxo `list → ensure → verify`, caminho da vault web como fallback somente leitura, e regra de que acento divergente é `blocked` até correção explícita.
- `CHANGELOG.md`: entrada `Unreleased` (sem bump de versão).
- `public/skills/index.json`: incluir os três scripts na lista de arquivos.

## 6. Testes e verificação (RED → GREEN)

1. `tests/static.mjs` primeiro (RED): novos arquivos, Marcadores de bootstrap, e gates de comportamento com stub `bw`.
2. GREEN: `npm run build && npm run test:static` com `0 FAIL`; gates existentes continuam passando, inclusive o de nenhum `BW_SESSION =` em arquivo servido.
3. Probe de comportamento: sem `-Commit` → zero `create`; com `-Commit` e pasta existente → reutiliza; com `-Commit` e nome inexistente → cria e relista; com lista falhando → falha fechada; com acento `Í` (U+00CD) → comparação correta; nenhum token em arquivos de saída.
4. `tests/SITE-SETUP-RESULTS.md`: registrar a verificação real (`AUDIT_OK count=8`) e o mojibake como achado, sem IDs.
5. Correção da pasta `Laudo Rapído` só após os scripts existirem e com sua saída verificada; a errada continua com o proprietário para remoção manual.

## 7. Rollback

- Arquivos novos: remoção dos scripts e das entradas em `SKILL.md`/`index.json`/`CHANGELOG.md` via `git revert` do commit local.
- Pasta criada com `-Commit`: o proprietário remove no app da Bitwarden; a skill nunca apaga itens automaticamente.
- Nenhum push, merge ou deploy nesta rodada.

## 8. Gate de aprovação

Escopo A, opção “Ambos” e este contrato (três scripts + bootstrap + fronteira de segredo) foram aprovados antes de `writing-plans` e da implementação. A revisão real comparou as afirmações deste documento com `tests/static.mjs`, `SKILL.md`, `references/bitwarden.md`, `public/skills/index.json`, `package.json` e os três scripts; as divergências encontradas (parâmetros do runner e codepoint do acento) foram corrigidas acima.
