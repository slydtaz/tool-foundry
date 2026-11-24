# Design — Motor de decisão adaptativa baseado em dados reais

Data: 2026-11-24 · Repositório: `slydtaz/tool-foundry` · Skill: `autonomous-product-founder`

## Intenção

O proprietário quer que a skill ensine o agente a projetar um motor que escolhe
o que mostrar para cada usuário usando **dados reais**, com o exemplo explícito:
"se o usuário já pagou, mostrar mais pacotes pagos". Ele escolheu o limite
**adaptar com limites**: personalizar com consentimento e propósito, sem preço
diferenciado por perfil inferido, sem dark patterns e com saída do usuário.

## Objetivos

- A skill passa a saber **inventariar fontes de dados reais** antes de propor
  qualquer regra adaptativa (freshness, permissão, consentimento, scopos).
- A skill passa a saber **escrever regras de decisão** no formato
  `sinal → condição → ação → finalidade → guardrail → evidência`.
- A skill passa a **reconhecer a ausência de sinal** e classificar a proposta
  como `Bloqueado`/`Inconclusivo`, em vez de inventar o dado.
- A skill passa a exigir **experimento pré-registrado**, holdout, kill switch e
  log de auditoria para toda regra que muda a experiência.

## Não-objetivos

- Não implementar o motor no site `destrava-tech` nesta rodada.
- Não criar checkout, gateway, domínio, serviço, cobrança ou conta nova.
- Não coletar dados novos, não escrever em Search Console/GA4/AdSense.
- Não alterar `SITE.adsEnabled` (continua `false`).

## Anti-objetivos (o que seria falha mesmo funcionando)

- Mostrar preço diferente por disposição de pagar inferida.
- Usar dados sensíveis (saúde, religião, política, orientação sexual) ou
  condição de menor para decidir oferta.
- Esconder informação, criar urgência falsa ou dificultar cancelamento/opt-out.
- Alegar receita, conversão ou causalidade sem medição real.
- Tratar "já pagou" como sinal quando não há evento de pagamento instrumentado.

## Restrições

- Versão `0.1.0-alpha.8` em todas as cópias e no catálogo HTTP (registro
  histórico; a versão atual da distribuição é `0.1.0-alpha.9`).
- `npm run build` e `npm run test:static` com 0 FAIL e exit code propagado.
- Teste de pressão comportamental: T25–T27 já passavam no baseline alpha.7; o
  RED foi o estático T28 (6 FAIL), não um RED comportamental de ética. GREEN
  com alpha.8 e, na rodada seguinte, com alpha.9.
- Publicação apenas no projeto Vercel já existente (`tool-foundry`); sem push
  ao GitHub a menos que pedido.
- Nada de segredos, `.env`, tokens ou credenciais no chat ou na skill.

## Abordagens consideradas

1. **Módulos de conhecimento na skill (escolhida).** Dois arquivos novos em
   `references/` (`real-data-ingestion.md` e `adaptive-decisioning.md`) mais
   gates no `SKILL.md`, atualização de `growth-metrics.md`,
   `financial-intelligence.md`, `security-privacy.md`, testes e versão. É
   reversível, auditável e não toca no produto real. Custo: mais duas
   referências a manter.
2. **Implementar o motor no site agora (rejeitada).** Hoje não há checkout,
   pacotes pagos nem tráfego; o próprio projeto decidiu PIVOT e mantém anúncios
   desligados. Implementar seria overbuilding com dados inexistentes.
3. **Parágrafo genérico sobre personalização (rejeitada).** Não diferencia
   dado real de estimativa, não cobre LGPD, experimento nem auditoria — exatamente
   o modo que o proprietário quer evitar.

## Decisão

Abordagem 1, com o limite "adaptar com limites" escolhido pelo proprietário.
A skill passa a recomendar adaptação **somente quando o sinal existe de fato**;
caso contrário, entrega o inventário do que falta e mantém a regra bloqueada.

## Partes do como (decisões do agente, delegadas pelo proprietário)

- Novo gate na Fase 4.5, entre validação e ferramentas: "Adaptive decisioning".
- Formato único de regra com 11 campos obrigatórios (7 núcleo: sinal, condição,
  ação, finalidade, guardrail, evidência e versão; 4 complementares: base legal,
  métrica de proteção, `kill_switch` e `opt_out`).
- Exemplos extraídos do projeto real: `realtime GA4 = 3`, home indexada,
  `/guias/` desconhecida, `adsEnabled: false`, `$0` em AdSense, sem pagamento.
- Exemplo de adaptação legítima já presente no produto: preferência de
  movimento e tema (dados de primeira parte, consentidos, sem monetização).
- Regra "já pagou → mais pacotes pagos" entra como **exemplo condicional**,
  nunca como receita pronta: exige evento de pagamento real, base legal,
  opt-out e teste com holdout.

## O que fica para a implementação

Atualizar arquivos, sincronizar as quatro cópias, rodar testes, fazer commit,
deploy preview → promote na Vercel e verificar com cache-buster. Nenhuma ação
em conta de terceiros.
