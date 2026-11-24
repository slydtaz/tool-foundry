# Descoberta de plataforma de gerenciamento

## Não construa uma Central personalizada do zero

Antes de construir, pesquise ferramentas modernas que possam assumir a maior
parte do gerenciamento, reduzindo manutenção, custos e complexidade.

## Ferramentas a investigar

Lista inicial (não obrigatória):
- Better Stack (uptime, incidentes, logs).
- PostHog (analytics, comportamento, erros de produto).
- Grafana Cloud (métricas, logs, traces).
- Datadog (observabilidade completa).
- New Relic (APM, infraestrutura).
- Sentry (erros e performance).
- Vercel Observability (nativo da hospedagem).
- OpenTelemetry (portabilidade entre fornecedores).

Também considere soluções especializadas em finanças, pagamentos, suporte e
gestão de clientes. Uma ferramenta de observabilidade não substitui um sistema
financeiro.

## Critérios de comparação

- Cobertura funcional.
- Facilidade de integração.
- Compatibilidade com as tecnologias usadas.
- Qualidade das notificações.
- Capacidade de gerenciar múltiplos projetos.
- APIs e automação.
- Suporte a agentes de IA e MCP.
- Segurança e permissões.
- Privacidade.
- Limites gratuitos.
- Custos conforme o crescimento.
- Dependência de fornecedor.
- Facilidade de migração.

## Regras

- Não assuma que uma única plataforma consegue monitorar perfeitamente infraestrutura,
  receita, usuários, feedback e suporte.
- É aceitável utilizar uma pequena combinação de serviços se isso produzir uma
  solução melhor, mais confiável e mais econômica.
- Não adicione ferramentas desnecessárias a projetos pequenos.
- Se houver uma solução gratuita que atenda ao estágio atual, prefira-a antes
  de recomendar planos pagos.
- Não ative recursos pagos automaticamente.
- OpenTelemetry deve ser avaliado quando houver necessidade de portabilidade
  entre fornecedores para métricas, logs e traces.

## Escolha adaptativa

- Site simples: monitoramento externo + alertas + analytics básico.
- Aplicação com usuários/auth/pagamentos/backend: estrutura mais completa.
- Portfólio com muitos produtos: plataforma central ou camada própria de integração.
- A recomendação deve considerar o orçamento identificado pelo Owner Readiness Engine.

## Matriz gratuito/pago por estágio

Confirme os limites atuais de cada plano na documentação oficial antes de recomendar — mudam sem aviso.

| Estágio | Necessidade | Começar gratuito com | Migrar para pago quando |
|---|---|---|---|
| Ideia / protótipo | saber se a URL responde | monitor externo free + analytics básico + repositório | nunca neste estágio, salvo necessidade de domínio próprio |
| Site simples publicado | disponibilidade e erros de front | monitor externo free, analytics free, logs do provedor | histórico/alertas do free tier insuficientes para o SLA acordado |
| App com auth/pagamentos/backend | rastrear erro até sessão e deploy | plano free de captura de erros + logs/métricas limitados | retenção de eventos ou volume de erros do free tier atingido por 2 ciclos consecutivos |
| Portfólio com vários produtos | visão central e automação | ferramenta free com API + camada própria de agregação | tempo de manutenção da camada própria custar mais que o plano pago |
| Operação com SLA/auditoria | RPO/RTO, retenção, controle de acesso | apenas free se atender explicitamente os requisitos | requisito de conformidade, retenção ou SLA não atendido no free |

### Critério de migração

Migre somente quando houver **evidência** de um destes gatilhos: limite do free atingido em dois ciclos seguidos; funcionalidade necessária (ex.: RPO/RTO, retenção, permissões, API) ausente no free; custo de manutenção do workaround maior que o plano pago; risco de segurança/privacidade sem correção no free. Registre: gatilho com dados, plano atual, alternativa avaliada, custo mensal aprovado pelo proprietário, passos de exportação e rollback. **Nunca ative cobrança sem autorização explícita** (`security-privacy.md`).

## Critério de saída

Para cada ferramenta recomendada: estágio identificado, plano compatível com o orçamento do Owner Readiness, limites atuais conferidos na fonte oficial, gatilho de migração escrito, plano de exportação/rollback registrado e nenhum recurso pago ativado sem aprovação.

## Registro

```text
Ferramenta / papel: <nome> — <observabilidade | analytics | finanças | ...>
Estágio: <ideia | site | app | portfólio | SLA> | Plano: <free | pago aprovado>
Limite conferido em: <URL oficial> — data: <YYYY-MM-DD>
Gatilho de migração: <qual> — evidência: <dado observado>
Custo mensal aprovado por: <nome> — data: <YYYY-MM-DD>
Exportação / rollback: <como> | Estado: <Aprovado | Bloqueado — ...>
```
