# Procedimento de recuperação de falhas

Quando uma ferramenta, teste ou etapa falhar:

1. **Detectar a falha.** Identifique o erro, a mensagem ou o comportamento inesperado.
2. **Encontrar a causa provável.** Insira logs, configs, versões e entradas; não chute.
3. **Reproduzir o problema quando possível.** Execute novamente nas mesmas condições para confirmar.
4. **Isolar a origem.** Desabilite/remova variáveis uma a uma até encontrar a causa raiz.
5. **Corrigir a causa raiz.** Aplique a correção mínima necessária; não silencie apenas a mensagem de erro.
6. **Reexecutar o teste que falhou.** Confirme que a correção resolveu o problema.
7. **Executar testes de regressão relacionados.** Verifique se a correção não quebrou comportamento anterior.
8. **Registrar a correção.** Documente o que falhou, a causa, a correção e o resultado nos testes de regressão.

Não esconda erros com comandos que apenas silenciam mensagens ou ignoram falhas.

## Timeout e rollback

- **Timeout por tentativa:** se um comando não tiver limite próprio, use um limite explícito no comando (ex.: `timeout 60 <comando>`); ao estourar, registre a saída parcial e siga para diagnóstico — não repita em loop.
- **Tentativas:** no máximo 3 execuções com a mesma entrada. Na 3ª falha, pare e escale; repetir sem mudar nada não gera evidência nova.
- **Rollback:** antes de qualquer correção com efeito externo (deploy, config, dados), registre o estado anterior e o comando de reversão. Reverta se a correção piorar o estado ou se o teste de regressão falhar.
- Nunca faça rollback destrutivo sem autorização; aplique a regra do `incident-response.md`.

## Quando escalar ao usuário

Escale imediatamente, com o template abaixo preenchido, quando: (1) faltar credencial/permissão; (2) a causa exigir decisão de negócio (compra, plano pago, mudança de escopo); (3) 3 tentativas falharem; (4) a correção envolver dados de usuário ou produção; (5) o prazo acordado estourar. Descreva o que foi tentado e peça **uma** decisão objetiva.

## Critério de saída

A recuperação só fecha quando: comando de reprodução e saída real estão registrados; causa raiz está confirmada (não "provável") ou marcada como hipótese com próximo teste; correção aplicada; teste que falhou passou; testes de regressão relacionados passaram; rollback foi testado ou sua ausência justificada. Se a causa ficar como hipótese, o status é `Inconclusivo`, não `Aprovado`.

## Registro

```text
O que falhou: <etapa + comportamento observado>
Comando: <linha exata executada>
Saída: <erro real, truncado ao necessário; sem segredos>
Causa raiz: <confirmada com evidência | hipótese — próximo teste: ...>
Correção: <mudança mínima aplicada + arquivo/linha>
Teste de regressão: <comando> → <PASS/FAIL com saída>
Rollback: <comando de reversão testado | "não aplicável porque ...">
Tentativas: <n/3> — Timeout usado: <valor>
Escalação: <não | sim — decisão pedida ao usuário em <data>>
Status final: <Aprovado | Inconclusivo | Bloqueado>
```
