# Inventário de dados reais — antes de qualquer decisão adaptativa

Use na Fase 4.5 e sempre que uma regra for usar comportamento do usuário.
Objetivo: impedir que sinal inventado, métrica operacional ou estimativa vire
"dado do usuário".

## Hierarquia de verdade

| Nível | Fonte | Pode decidir individualmente? | Regra |
|---|---|---|---|
| 1 | Evento transacional real do gateway (`purchase`, `transaction_id`) | Sim, se consentido e fresco | É o único sinal válido para "já pagou" |
| 2 | Evento de primeira parte instrumentado e consentido | Sim, dentro da finalidade declarada | Registre como e quando foi coletado |
| 3 | Preferência local do próprio usuário (tema, movimento, idioma) | Sim, para a própria experiência | Não é consentimento de marketing |
| 4 | Dados agregados (Search Console, AdSense, GA4 agregado) | **Não** | Não identificam pessoa; use só para diagnóstico do produto |
| 5 | Configuração do código (`SITE.adsEnabled`, flags) | Não | É estado do sistema, não comportamento |
| 6 | Benchmark de terceiros, estimativa, Google Trends, palpite | **Nunca** | Nunca entra em decisão individual |

Se o nível 1 não existe, a regra "quem já pagou vê mais pacotes pagos" está
**Bloqueado**. Não substitua por proxy (visita ao preço, clique em botão, tempo
na página): proxy é hipótese, não compra.

## Métrica operacional ≠ evidência de comportamento

- `3 usuários em tempo real` é contagem instantânea do GA4. Não é histórico,
  não é preferência, não é amostra e não dá potência para teste.
- `analytics_query` de 30 dias vazia é ausência de histórico consultável. Não
  significa "usuários não gostaram" nem "a regra funcionou".
- `$0 em pagamentos` e `adsEnabled: false` são estado da conta e do código.
  Não são receita por usuário nem taxa de conversão.
- Nada disso pode ser usado como `sinal` de uma regra decision-making.

## Ledger de fontes (preencha antes de propor regra)

Para cada fonte, registre:

| Campo | O que escrever |
|---|---|
| Fonte e evento/campo | Nome exato do evento ou coluna |
| Finalidade | Para que a decisão existe, em linguagem simples |
| Como foi coletado | Instrumentação, SDK, importação, código local |
| Base legal / consentimento | Consentimento, execução do serviço, interesse legítimo — ou "desconhecido" |
| Permissão e escopo | Leitura/escrita, conta, escopo OAuth, quem autorizou |
| Frescura / TTL | Idade máxima aceitável do sinal; expirado → comportamento padrão |
| Retenção | Quanto tempo o dado e o log de decisão ficam |
| Controlador / processador | Quem responde e quem processa |
| Qualidade | fato / estimativa / hipótese / desconhecido |
| Limitação | O que o dado não prova |

Fonte sem consentimento válido, sem frescura ou sem permissão de uso não entra
no motor. Marque `Bloqueado` e diga o que falta.

## Regras de coleta

- **Leitura primeiro.** Prefira APIs somente de leitura e menor privilégio.
- **Nada novo sem autorização.** Não instrumente novo evento, não ative pixel,
  não crie cookie de marketing e não escreva em conta de terceiro sem permissão
  explícita do proprietário.
- **Nada de segredo no chat.** Nunca cole `.env`, token, chave de API ou
  credencial na skill, no log ou na documentação.
- **Minimização.** Colete só o campo necessário à decisão. Use ID pseudônimo no
  log de auditoria; não registre e-mail, telefone, endereço ou dados sensíveis.
- **Retirada de consentimento.** Pare a regra na hora, desfaça decisões já
  aplicadas, purgue estado temporário e derivados, e mantenha só o mínimo de
  auditoria permitido pela política. Se a retenção não estiver definida, marque
  como **desconhecido** e escale — nunca invente um prazo.

## Exemplo preenchido com IDs mascarados (2026-11-24)

| Fonte | Achado | Uso permitido |
|---|---|---|
| GA4 `GA4_PROPERTY_ID` | 3 usuários em tempo real; `analytics_query` 30d vazia | Diagnóstico; sem decisão individual, sem A/B |
| Search Console | Home "Submitted and indexed"; `/guias/` "URL is unknown to Google" | Diagnóstico de descoberta; não é tráfego |
| AdSense `pub-XXXX` | `READY`, `$0`, mesmo publisher de `ads.txt` | Checagem de elegibilidade; não é receita |
| Código | `SITE.adsEnabled: false`, GTM `GTM-XXXX` exato | Estado do sistema; não é sinal de usuário |
| Navegador | Tema e movimento persistidos localmente | Preferência de 1ª parte para a própria experiência |
| Pagamento | Nenhum gateway, checkout ou pacote pago | **Ausente** → regra de upsell fica bloqueada |

## Gate de saída

O inventário só está **Aprovado** quando toda fonte usada por uma regra tem
finalidade, consentimento/base, permissão, frescura, retenção, qualidade e
limitação registrados. Caso contrário: `Bloqueado` (falta acesso/consentimento)
ou `Inconclusivo` (evidência insuficiente). Nunca preencha a lacuna com otimismo.
