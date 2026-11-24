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

## AdSense como objetivo de aprendizado

Quando o proprietário disser que quer "testar AdSense", separe três camadas que
não são a mesma coisa:

1. **Configuração técnica:** conta conectada, publisher real, `ads.txt`,
   tag/contêiner no ar, eventos chegando ao analytics.
2. **Elegibilidade:** aprovação da conta, conteúdo original, consentimento
   válido (LGPD quando aplicável), categoria permitida, titular adulto quando
   exigido.
3. **Resultado financeiro:** impressões e receita efetivas, medidas na conta.

Configurar a camada 1 não prova a 2 nem gera a 3. Verificação de site,
sitemap submetido e URL indexada são pré-requisitos de descoberta, não tráfego.

Regras adicionais:

- Não estime RPM/eCPM sem benchmark datado ou dados reais da conta.
- Não prometa aprovação, pagamento ou valor mínimo.
- Mantenha anúncios desligados enquanto a aprovação e o consentimento não
  estiverem confirmados; registre o estado do código (por exemplo,
  `adsEnabled: false`) como evidência.
- Confira que o publisher de `ads.txt` é exatamente o da conta aprovada.
- Nunca gere impressões ou cliques artificiais.

## Monetização adaptativa exige evento real

Uma regra que reage a "o usuário já pagou" só é projetável quando existe
evento `purchase` com `transaction_id` real, consentido e fresco. Sem gateway,
checkout ou pacotes pagos instrumentados, a regra fica **Bloqueado**: não use
proxy (clique no preço, tempo na página, visita ao catálogo) como compra.

Hierarquia para fins financeiros:

1. transação confirmada no gateway;
2. evento de primeira parte instrumentado e consentido;
3. saldo e pagamentos na conta do ad network;
4. relatório agregado de analytics — diagnóstico, não decisão individual;
5. benchmark ou estimativa — nunca receita do usuário.

Mesmo com pagamento real, **nunca** mude o preço por disposição de pagar
inferida. A adaptação permitida é de conteúdo, ajuda e ofertas transparentes,
com opt-out e métricas de proteção. Ver `adaptive-decisioning.md`.

## Indicador de confiabilidade

A Central deve ter um indicador de confiabilidade dos dados, informando quando
a última sincronização ocorreu e se há alguma integração desconectada.
