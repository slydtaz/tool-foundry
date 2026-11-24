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

## Limiares concretos (padrão inicial)

Ajuste ao SLA real do projeto e registre o valor acordado; na ausência de acordo, use estes como ponto de partida:

| Sinal | Limiar | Janela | Severidade |
|---|---|---|---|
| Site/API fora do ar | 2 verificações externas consecutivas falhando | 1 min entre checagens | CRITICAL |
| HTTP 5xx | > 5% das requisições | 5 min | HIGH |
| Latência P95 | acima do SLA publicado (ou > 2× a linha de base medida) | 5 min | HIGH |
| Certificado TLS | válido por < 14 dias ou inválido | diário | MEDIUM / CRITICAL |
| Fila | crescimento sustentado por 3 janelas consecutivas | 5 min por janela | MEDIUM |
| CPU/memória | > 80% | 5 min | MEDIUM |
| Cron job | 1 execução esperada ausente | janela do job | HIGH |

## Deduplicação e cooldown

- Chave de dedupe: `<projeto>:<sinal>:<recurso>` (ex.: `proj-001:5xx:/api/checkout`).
- Enquanto o incidente estiver **aberto**, atualize o mesmo registro; não crie outro alerta.
- Cooldown após resolução: 15 min para CRITICAL/HIGH e 60 min para MEDIUM/LOW. Repetição dentro do cooldown reabre o incidente existente.
- Agrupe por causa comum (ex.: mesmo deploy afetando vários sinais) em um único incidente; escalonamento após 2 janelas sem redução ou conforme a tabela de severidade.

## Teste do monitor externo

Monitore de fora da infraestrutura: um monitor interno pode não detectar a própria indisponibilidade. Teste com: (1) desligar intencionalmente o endpoint em ambiente de teste ou bloquear o domínio no DNS do monitor; (2) confirmar que o alerta chegou ao canal configurado dentro do SLA; (3) restaurar e confirmar a resolução automática; (4) repetir a falha dentro do cooldown e verificar que **não** houve alerta duplicado. Guarde horários e saídas.

## Critério de saída

Cada monitor entregue precisa ter: limiar e janela explícitos, severidade mapeada, chave de dedupe, cooldown, canal de destino com permissão confirmada e resultado do teste externo (falha detectada → alerta recebido → recuperação → sem duplicata). Sem o teste externo, o status é `Inconclusivo`.

## Registro

```text
Monitor: <nome> | Projeto/recurso: <id>:<recurso> | Sinal: <qual da tabela>
Limiar: <valor> | Janela: <valor> | Severidade: <CRITICAL|HIGH|MEDIUM|LOW>
Chave de dedupe: <projeto:sinal:recurso> | Cooldown: <minutos>
Canal: <destino autorizado> | Teste externo: <data/hora>
Falha induzida detectada em: <ISO-8601> — chegou em: <ISO-8601> — dentro do SLA: <sim/não>
Recuperação confirmada: <sim/não> — duplicata no cooldown: <sim/não>
Estado: <Aprovado | Inconclusivo | Bloqueado>
```
