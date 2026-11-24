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

## Severidade e SLA de resposta

Valores abaixo são o **padrão inicial proposto**, sujeito a confirmação do proprietário. Registre o SLA acordado no projeto; se ele divergir, o valor acordado prevalece.

| Severidade | Limiar observável | Reconhecimento | Mitigação/comunicação | Atualização |
|---|---|---|---|---|
| SEV1 | Serviço principal fora do ar, perda de dados, pagamento falhando para todos ou vazamento de dado pessoal | ≤ 5 min | ≤ 30 min | a cada 15 min |
| SEV2 | Função importante quebrada, taxa de erro 5xx > 5% por 5 min, ou P95 acima do SLA em parte dos usuários | ≤ 15 min | ≤ 4 h | a cada 1 h |
| SEV3 | Degradação leve, falha intermitente, erro 4xx atípico, aviso de certificado a vencer em < 14 dias | ≤ 1 h útil | ≤ 2 dias úteis | diária |

Se dois limiares se aplicarem, use o mais alto. A contagem do SLA começa no horário de detecção, não no de investigação.

## Critério de saída

O incidente só é fechado quando: severidade e horários estão registrados; fatos e hipóteses estão em blocos separados; a causa foi confirmada por evidência direta ou marcada como hipótese com plano de verificação; a ação executada foi autorizada; a verificação pós-ação mostrou o serviço normal (comando/teste e saída anexados); medidas preventivas têm responsável e prazo. Sem verificação pós-ação, o estado é `Mitigado — em observação`, nunca `Resolvido`.

## Registro

```text
ID / projeto: <inc-000 / nome>
Severidade: <SEV1 | SEV2 | SEV3> — limiar que a disparou: <qual>
Detectado em: <ISO-8601> | Reconhecido em: <ISO-8601> | Encerrado em: <ISO-8601>
Impacto: <usuários afetados, funções, duração, versão/deploy>

Fatos (evidência direta — log/métrica/trace, com link):
- <fato 1>
- <fato 2>

Hipóteses (sem evidência direta — como verificar):
- <hipótese 1> → teste: <comando/consulta>

Ação autorizada por: <nome> — <data> — <comando executado>
Verificação pós-ação: <comando/teste> → <saída observada>
Estado: <Aprovado | Mitigado — em observação | Bloqueado>
Prevenção: <ação> — responsável: <nome> — prazo: <data>
```
