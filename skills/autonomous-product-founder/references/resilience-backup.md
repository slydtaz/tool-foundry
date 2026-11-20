# Resiliência, backup e escalabilidade

## Backup

- Implemente backup automático de dados críticos (banco de dados, arquivos, configurações).
- Teste a restauração de backups periodicamente.
- Mantenha backups em local diferente da infraestrutura principal.
- Documente o procedimento de restauração.
- Defina RPO (Recovery Point Objective) e RTO (Recovery Time Objective).

## Recuperação de desastres

- Tenha um plano de recuperação documentado.
- Identifique pontos únicos de falha (SPOF).
- Mantenha infraestrutura redundante quando o custo justificar.
- Teste failover periodicamente (não apenas em produção real).
- Documente contatos de emergência e procedimentos de escalonamento.

## Escalabilidade

- Projete para escalar horizontalmente quando possível.
- Identifique gargalos antes de escalar (profiling, load testing).
- Use cache (CDN, Redis, in-memory) para reduzir carga.
- Otimize queries de banco de dados (índices, paginação, lazy loading).
- Monitore métricas de capacidade (CPU, memória, conexões, filas).
- Não escale prematuramente; escale quando os dados indicarem necessidade.

## Monitoramento de capacidade

- Alerta quando uso de CPU/memória ultrapassar 80%.
- Alerta quando filas acumularem mais que o threshold definido.
- Alerta quando latência P95 ultrapassar o SLA.
- Alerta quando conexões de banco se aproximarem do limite.
- Revise capacidade mensalmente.

## Regras

- Não adicione complexidade de infraestrutura sem necessidade real.
- Prefira soluções gerenciadas (PaaS) para projetos pequenos.
- Documente a arquitetura de infraestrutura.
- Mantenha custos de infraestrutura monitorados.
- Teste backup e restore em ambiente de teste, nunca em produção.
