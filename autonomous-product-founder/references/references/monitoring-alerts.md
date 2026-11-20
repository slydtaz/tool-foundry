# Sistema de monitoramento, alertas e incidentes

## Níveis de gravidade

- `CRITICAL`: serviço principal indisponível, perda de dados ou falha grave.
- `HIGH`: funcionalidade importante quebrada ou grande aumento de erros.
- `MEDIUM`: degradação significativa, falhas parciais ou problemas recorrentes.
- `LOW`: avisos, anomalias menores e melhorias recomendadas.

## O que monitorar

- Site fora do ar.
- API indisponível.
- Erros HTTP 4xx e 5xx.
- Aumento anormal de erros.
- Lentidão e aumento de latência.
- Falhas de autenticação.
- Falhas no banco de dados.
- Problemas com pagamentos.
- Webhooks não processados.
- Filas travadas.
- Certificados SSL próximos do vencimento ou inválidos.
- Problemas de DNS.
- Falhas de cron jobs e tarefas agendadas.
- Falhas em serviços externos.
- Deploys que introduziram regressões.
- Consumo de recursos ou limites próximos de serem excedidos.
- Falhas em integrações importantes.

## Regras de alerta

- Utilize monitoramento externo quando necessário (um monitor interno pode não
  detectar a própria indisponibilidade).
- Implemente deduplicação, agrupamento, cooldown e regras de escalonamento.
- Evite spam de alertas.
- Cada incidente deve ter: identificador, projeto afetado, nível de gravidade,
  horário de início/detecção, frequência e duração, usuários afetados, versão
  associada, logs/evidências, causa (identificada ou hipótese), estado atual,
  ação recomendada, registro da resolução.

## Estrutura de incidente

```json
{
  "id": "inc-001",
  "project": "proj-001",
  "severity": "HIGH",
  "startedAt": "2026-11-20T10:00:00Z",
  "detectedAt": "2026-11-20T10:01:00Z",
  "frequency": 42,
  "duration": "15min",
  "affectedUsers": 150,
  "deploy": "dpl_abc123",
  "evidence": ["error-log-1", "metric-spike"],
  "cause": "Database connection timeout after deploy",
  "status": "resolved",
  "action": "Rollback to previous deploy",
  "resolvedAt": "2026-11-20T10:16:00Z"
}
```
