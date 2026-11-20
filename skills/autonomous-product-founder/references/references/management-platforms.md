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
