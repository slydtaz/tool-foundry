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

## RPO/RTO por classe de dado

Valores são o **padrão inicial proposto**; confirme com o proprietário e registre o valor acordado antes de operar.

| Classe de dado | Exemplo | RPO (perda máxima aceitável) | RTO (tempo máximo de indisponibilidade) | Backup |
|---|---|---|---|---|
| Crítico transacional | Pagamentos, contas, pedidos | ≤ 15 min | ≤ 1 h | Automático, contínuo ou a cada 15 min, cópia em outra região |
| Operacional | Conteúdo publicado, configuração, logs de auditoria | ≤ 24 h | ≤ 4 h | Diário, fora da infraestrutura principal |
| Recuperável | Dados de teste, cache, derivados | ≤ 7 dias | ≤ 24 h | Semanal ou regenerável a partir da fonte |
| Segredo/credencial | Tokens, chaves | Não se aplica — nunca em backup de texto | Restauração imediata via cofre | Cofre gerenciado, nunca em arquivo do repositório |

Se a classe não estiver definida, trate como **crítica** até o proprietário decidir.

## Agenda de restore-test

| Classe | Frequência do teste | Evidência obrigatória |
|---|---|---|
| Crítico | Mensal + após cada mudança no pipeline de backup | `restore.log` com horário, origem, destino em ambiente de teste, contagem de registros e checksum comparado |
| Operacional | Trimestral | Comando de restore + saída + confirmação de que a configuração está íntegra |
| Recuperável | Semestral | Comando de regeneração + saída |
| Failover | Semestral | Resultado do teste em ambiente de teste + tempo medido vs. RTO |

O teste conta como executado somente com a evidência anexada. "Backup configurado" não é "restore testado".

## Critério de saída

Backup de cada classe em uso tem RPO/RTO acordados e registrados; agendas de restore e failover definidas; último teste dentro do prazo com evidência anexada; tempo medido compatível com o RTO; contagem/checksum do restore confere com a origem; procedimento de restauração escrito e executável por outra pessoa. Fora do prazo ou sem evidência: `Bloqueado` com a data do próximo teste.

## Registro

```text
Classe / sistema: <classe> — <nome do sistema>
RPO acordado: <valor> | RTO acordado: <valor> | Aprovado por: <nome> — <data>
Último backup: <ISO-8601> — local: <localização fora da infra principal>
Teste: <tipo> — executado em: <data> — próximo: <data>
Comando de restore: <linha exata em ambiente de teste>
Evidência: <caminho do log/saída> — registros: <n> — checksum: <igual/diferente>
Tempo medido: <valor> — dentro do RTO: <sim/não>
Estado: <Aprovado | Bloqueado — ...>
```
