# Financial Intelligence

## O que monitorar

- Receita bruta.
- Receita líquida.
- Receita recorrente mensal e anual (MRR/ARR).
- Assinaturas ativas.
- Cancelamentos.
- Reembolsos.
- Chargebacks.
- Despesas.
- Custos de hospedagem.
- Custos de APIs e serviços externos.
- Custos de aquisição de usuários (CAC), quando mensuráveis.
- Margem e ponto de equilíbrio.
- Projeções de receita e despesas.

## Integrações por modelo de negócio

- Gateways de pagamento (Stripe, PayPal, etc.).
- Plataformas de assinaturas (Stripe Billing, Paddle).
- Lojas de aplicativos (App Store, Google Play).
- Plataformas de publicidade (AdSense, AdMob).
- Hospedagem e infraestrutura (Vercel, AWS, etc.).
- Serviços de faturamento e contabilidade.

## Regras

- Não confunda receita com lucro, faturamento com dinheiro recebido ou
  projeção com resultado real.
- Identifique claramente valores estimados e valores confirmados.
- Priorize integrações de leitura e permissões de menor privilégio.
- Nunca solicite acesso para movimentar dinheiro apenas para consultar receitas.
- Ações financeiras, pagamentos, compras, mudanças de plano ou qualquer operação
  que gere cobrança exigem autorização explícita.

## Indicador de confiabilidade

A Central deve ter um indicador de confiabilidade dos dados, informando quando
a última sincronização ocorreu e se há alguma integração desconectada.
