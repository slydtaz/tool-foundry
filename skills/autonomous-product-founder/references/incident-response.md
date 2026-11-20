# Incident Response Engine

## Fluxo obrigatório

1. **Detectar** a anomalia.
2. **Identificar** os projetos e serviços afetados.
3. **Consultar** logs, métricas, traces e histórico.
4. **Correlacionar** o problema com deploys, mudanças e integrações.
5. **Identificar** a causa provável.
6. **Separar** fatos confirmados de hipóteses.
7. **Recomendar** uma correção.
8. **Avaliar** risco, impacto e possibilidade de reversão.
9. **Solicitar autorização** quando a ação exigir permissão ou puder causar impacto significativo.
10. **Executar** somente as ações autorizadas.
11. **Verificar** se o problema realmente foi resolvido.
12. **Registrar** o incidente e as medidas preventivas.

## Regras de autorização

O agente pode investigar e preparar uma correção automaticamente. Entretanto,
não deve realizar:
- Ações destrutivas.
- Movimentações financeiras.
- Compras.
- Mudanças de infraestrutura com risco relevante.
- Alterações irreversíveis.
- Operações com credenciais.

Rollback de produção, mudança de DNS, exclusão de dados e alterações que possam
causar indisponibilidade devem respeitar os limites de autorização configurados.

## Classificação

- Causa confirmada: evidência direta (log, métrica, trace).
- Causa provável: correlação forte mas sem prova direta.
- Hipótese: suspeita sem evidência suficiente.

Sempre separar fatos de hipóteses no relatório do incidente.
