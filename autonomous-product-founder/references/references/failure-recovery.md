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
