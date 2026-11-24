# Notificações, analytics e feedback

## Canais de notificação

Avalie os canais disponíveis:
- E-mail.
- Notificações push.
- Telegram.
- Discord.
- Slack.
- Webhooks.
- SMS (quando realmente necessário).

Recomende os canais mais úteis e econômicos. Priorize avisar rapidamente quando
um serviço importante ficar indisponível, apresentar falhas críticas ou sofrer
degradação significativa.

Não envie notificações para contas ou destinos sem autorização e configuração
apropriadas. Se for necessário conectar uma conta, criar um bot ou fornecer uma
credencial, explique o que falta e solicite apenas a autorização necessária.

### Regra de escolha de canal

Escolha o canal pela **urgência × audiência × custo**, nesta ordem:

| Situação | Canal preferido | Por quê |
|---|---|---|
| SEV1 (fora do ar, perda de dados), precisa de resposta em minutos | Push/SMS para o plantonista + webhook para o sistema de incidentes | Entrega rápida e registro automático; SMS só se o custo estiver aprovado |
| SEV2 (função importante quebrada) | Slack/Teams ou Telegram no canal do time | Acknowledge em minutos sem custo de SMS |
| SEV3 / avisos diários, resumo de custos e capacidade | E-mail | Menor urgência, histórico pesquisável |
| Aviso ao usuário final sobre a conta dele | E-mail ou push **com consentimento** | Canal declarado pelo próprio usuário |
| Integração entre sistemas (sem pessoa na linha) | Webhook com retry e assinatura verificada | Evita dependência de caixa de entrada |

Se o canal preferido não estiver autorizado ou configurado, use o próximo da lista e registre a limitação — nunca envie para destino improvisado.

### Teste de entrega e consentimento

Antes de considerar a notificação pronta: (1) envie um evento de teste para o destino real e confirme o recebimento com horário; (2) desligue e religue a preferência do destinatário e confirme que o envio para quando devido; (3) verifique se o destinatário autorizou **aquele tipo** de mensagem (alerta operacional ≠ marketing); (4) confirme que o payload não contém segredo nem dado pessoal desnecessário; (5) teste o comportamento de retry/falha do webhook. Guarde as saídas. Sem os itens 1–3, o canal está `Bloqueado`.

## Analytics e experiência do usuário

Integre ferramentas de analytics apropriadas para acompanhar:
- Usuários ativos diários, semanais e mensais (DAU/WAU/MAU).
- Novos usuários.
- Retenção.
- Abandono e churn.
- Sessões.
- Páginas e funcionalidades mais utilizadas.
- Funis de conversão.
- Erros associados à experiência do usuário.
- Comportamentos que indicam dificuldades de utilização.

Não confunda visitantes, sessões, contas cadastradas e usuários ativos.
Quando tecnicamente possível, correlacione erros com sessões e versões do
produto para descobrir problemas que afetam usuários reais.

Proteja a privacidade: não colete dados pessoais desnecessários, não grave
informações sensíveis em logs e respeite consentimento, LGPD e requisitos
aplicáveis a menores de idade.

## Feedback de usuários

Crie uma forma de reunir feedback dos produtos:
- Formulários de feedback.
- Tickets de suporte.
- Avaliações em lojas.
- Comentários e reclamações.
- Pesquisas de satisfação.
- Relatos de erros.
- Sugestões de funcionalidades.

Classifique e agrupe os relatos por projeto, categoria, frequência, gravidade
e impacto. Identifique reclamações repetidas e procure correlacioná-las com
erros técnicos, mudanças recentes ou funcionalidades específicas.

Não exponha publicamente dados pessoais dos usuários nem copie informações
sensíveis desnecessárias para o painel.
