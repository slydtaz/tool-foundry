# Cache local de sessão Bitwarden — Design Spec (curto)

Status: aprovado - revisado por agente principal (big-pickle) em 2026-11-29
**Data:** 2026-11-29
**Relacionado:** `2026-11-29-bitwarden-command-scripts-design.md`
**Versão alvo da skill:** `0.2.0-alpha.1` (sem bump)

## 1. Intenção

Evitar que o proprietário digite a senha mestre a cada comando do cofre, sem transformar a senha em credencial persistente. O cache deve guardar **apenas o token de sessão** gerado por `bw unlock --raw`, com regras rígidas e validação antes de cada reutilização.

## 2. Abordagens

| Abordagem | Trade-off | Decisão |
|---|---|---|
| Guardar a senha mestre com DPAPI | Simples, mas vira credencial persistente; qualquer processo do mesmo usuário consegue descriptografar | **Rejeitada** |
| Guardar só `BW_SESSION` com DPAPI, TTL curto e apagável | Reduz prompts; token é revogável por `bw lock` e expira; senha continua só na janela visível | **Escolhida** |
| Continuar pedindo a senha em toda operação | Mais seguro, mas o proprietário rejeitou o custo | Rejeitada |

## 3. Não-objetivos

- Nunca persistir senha mestre, 2FA, captcha ou client secret.
- Nunca enviar token a chat, repo, `.env`, argv, stdout ou arquivo servido.
- Não enfraquecer o gate existente que proíbe `BW_SESSION =` e `process.env.BW_SESSION` em arquivos servidos.
- Não criar conta, item com senha, push, deploy ou publicação.

## 4. Desenho

### 4.1 `scripts/bitwarden-session.ps1`

- Script de funções, dot-sourced por `bitwarden-list.ps1`; não imprime token.
- `Set-CachedBitwardenSession`: lê o token de `$env:BW_SESSION` (colocado localmente pelo próprio unlock), monta payload `token`/`issuedAt`, cifra com DPAPI `CurrentUser` e grava em `%LOCALAPPDATA%\site-setup-orchestrator\bw-session.bin` com ACL só do usuário.
- `Get-CachedBitwardenSession`: descrifra, valida idade < 30 min e devolve o token **apenas ao chamador local**, sem nunca imprimir. Expirado ou corrompido → remove o arquivo e devolve vazio.
- `Clear-CachedBitwardenSession`: remove o arquivo; invocação direta com `-Clear` imprime só `SESSION_CACHE_CLEARED`.
- Sem parâmetro de token/senha no script; funções internas leem/escrevem o ambiente local, nunca argv.

### 4.2 Integração em `bitwarden-list.ps1`

- Antes de `bw unlock --raw`: tentar `Get-CachedBitwardenSession`; se válido, aplicar com `Set-Item Env:\BW_SESSION -Value ...` e marcar origem `cache`.
- Se `bw list folders` falhar com token vindo do cache: limpar cache, remover a sessão local, fazer unlock visível e repetir a listagem uma vez.
- `-KeepSession` continua valendo para chamadores com múltiplas etapas; o cache é independente e sobrevive ao processo enquanto não expirar.
- Status continua `AUDIT_OK count=N` / `AUDIT_FAIL reason=<código>`; nenhum campo novo com token.

### 4.3 Regras rígidas

1. Token só nasce de unlock em janela visível.
2. DPAPI `CurrentUser` + ACL privada, fora do repo.
3. TTL de 30 minutos; expirado é apagado.
4. `bw lock`, falha de listagem com token em cache ou `-Clear` invalidam o cache.
5. Modelo vê só presença/ausência e status sanitizado.
6. Nada de senha mestre em arquivo, nem mesmo cifrado.

## 5. Testes e verificação

- Gates estáticos: arquivo publicado no `index.json`, ausência de `Read-Host`/parâmetro de senha, uso de `ProtectedData` com `CurrentUser`, presença do TTL, inexistência de `BW_SESSION =` em arquivo servido.
- Probe com DPAPI real do usuário e caminho de cache temporário: selar → ler devolve o mesmo token; corromper arquivo → vazio e arquivo removido; expirar (`MaxAgeMinutes 0`) → vazio; `-Clear` remove e imprime apenas `SESSION_CACHE_CLEARED`; token de teste nunca aparece em stdout.
- Probe de integração: cache válido evita `bw unlock`; cache inválido com falha de listagem faz unlock e relista; nenhum token em saída.
- `npm run build && npm run test:static` com `0 FAIL`.

## 6. Rollback

Remover o script, a chamada em `bitwarden-list.ps1`, a entrada no `index.json` e os gates; o arquivo cifrado(local) é apagado com `-Clear`. Nenhum push, merge ou deploy.
