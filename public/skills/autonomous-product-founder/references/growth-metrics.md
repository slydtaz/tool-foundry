# Métricas de produto e growth

## North Star Metric (NSM)

O North Star Metric é o indicador principal que representa o valor que o produto
entrega aos usuários. Ele deve:
- Expressar valor para o cliente (não o que a equipe produz).
- Levar a receita (mover antes da receita).
- Ser mensurável e acionável.
- Ser compreensível por toda a equipe.

### Os 6 testes do North Star
1. Expressa valor para o cliente.
2. Leva a receita.
3. É mensurável.
4. É acionável.
5. É compreensível.
6. É um indicador de progresso, não de vaidade.

### Tipos comuns de North Star
- **Engagement:** MAU, DAU, sessões por usuário.
- **Transação:** transações concluídas (valor entregue). "Receita por usuário" só serve como NSM quando representar o valor recebido pelo usuário — se for apenas faturamento, é métrica de negócio.
- **Produtividade:** tarefas concluídas, tempo economizado.
- **Retenção:** taxa de retenção, churn rate.

## Inputs e métricas de suporte

O North Star não deve ser a única métrica. Crie inputs que alimentam o NSM:
- Aquisição: novos usuários, CAC, canais de origem.
- Ativação: taxa de ativação, tempo para primeiro valor (TTV).
- Engajamento: DAU/MAU, sessões, features usadas.
- Retenção: D1, D7, D30, churn.
- Receita: MRR, ARPU, LTV, conversão.

## Regras

- Não escolha métricas de vaidade (page views, downloads) como North Star.
- Não confunda correlação com causalidade.
- Reavalie o NSM periodicamente; ele pode mudar conforme o produto evolui.
- Separe métricas de produto de métricas de negócio: **MRR e ARPU são métricas de negócio, não NSM**. Receita é resultado de negócio, não medida de valor entregue; use-a como contexto, junto com transações concluídas, quando quiser mostrar valor.
- Use o framework OMTM (One Metric That Matters) para foco em uma fase.

## Estratégias de growth

- **Aquisição:** SEO, conteúdo, ads, parcerias, viral loops, referral.
- **Ativação:** onboarding otimizado, time-to-value curto, A/B testing.
- **Retenção:** notificações relevantes, features sticky, comunidade.
- **Monetização:** freemium, upsell, pricing experiments.
- **Viralidade:** compartilhamento, convite, conteúdo gerado pelo usuário.

Não use dark patterns ou práticas enganosas para crescimento.
Não compre usuários ou engajamento artificial.
Registre todas as experimentações com hipótese, método, resultado e decisão.

## Experimento de regra adaptativa

Antes de ativar uma regra que muda a experiência do usuário, pré-registre:

- hipótese observável e critério de sucesso;
- população, janela, variável e holdout aleatorizado;
- tamanho mínimo de amostra calculado a partir de linha de base real;
- métrica primária e métricas de proteção (consentimento, reclamações,
  acessibilidade, saída do site, velocidade);
- regra de parada e critério de inconclusão.

Sem linha de base e sem volume — por exemplo, `analytics_query` de 30 dias
vazia e 3 usuários em tempo real — **não rode A/B**. Use modo sombra,
instrumente decisões e resultados, e marque o efeito como `Inconclusivo`.
Correlação em GA4 não prova causalidade. Contagem de tempo real é métrica
operacional, não evidência de comportamento. Ver
`adaptive-decisioning.md` e `real-data-ingestion.md`.
