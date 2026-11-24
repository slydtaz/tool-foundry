# Motor de decisão adaptativa — adaptar com limites

Use na Fase 4.5, depois do `references/real-data-ingestion.md`. O limite
escolhido pelo proprietário é **adaptar com limites**: a experiência pode mudar
com dados reais e consentidos, mas sem preço diferenciado, sem dark pattern e
com saída clara para o usuário.

## O que o motor pode e não pode fazer

**Pode:** escolher conteúdo, ordem de informação, idioma, tema, movimento,
ajuda e ofertas **transparentes**, desde que a oferta ajude o objetivo do
usuário e todos os limites abaixo estejam satisfeitos.

**Não pode:**
- cobrar preço diferente por disposição de pagar inferida, mesmo que o usuário
  já tenha pago antes;
- usar dados sensíveis (saúde, religião, política, orientação sexual, etc.) ou
  condição de menor para decidir oferta;
- criar urgência falsa, escassez falsa, contador inventado, ocultar opções ou
  dificultar cancelamento e saída;
- transformar proxy em fato ("clicou no preço" ≠ "pagou");
- usar benchmark, RPM estimado ou contagem de tempo real como sinal;
- gerar impressões, cliques ou engajamento artificial;
- prometer receita, conversão ou causalidade sem medição.

## Cartão de regra — campos obrigatórios

Toda regra entra na tabela com **todos** os campos preenchidos. Campo vazio
significa `Bloqueado` ou `Inconclusivo`, nunca "detalhe depois".

| Campo | Conteúdo esperado |
|---|---|
| `id` | Identificador estável e versionado (`R3-theme-dark-v1`) |
| `sinal` | Evento/campo real do ledger de dados; nomear quando estiver ausente |
| `condição` | Expressão verificável, sem ambiguidade |
| `ação` | O que muda na interface, de forma reversível |
| `finalidade` | Benefício do usuário em linguagem simples — não "aumentar receita" |
| `base legal / consentimento` | Base declarada; "desconhecido" é permitido, omissão não |
| `métrica de proteção` | O que não pode piorar (privacidade, acessibilidade, saída, reclamação) |
| `evidência` | Fonte com data, limite e nível de confiança |
| `kill_switch` | Flag/config que desliga a regra sem deploy |
| `opt_out` | Como o usuário desliga e o que acontece ao desligar |
| `versão` | Versão da regra, registrada no log de decisão |

## Tabela de decisão — exemplo com dados reais do projeto

| id | Sinal | Condição | Ação | Finalidade | Base | Proteção | Evidência | Kill switch | Status |
|---|---|---|---|---|---|---|---|---|---|
| R1-novo-v1 | Nenhum histórico consentido | Sessão sem preferência local | Conteúdo base, sem segmentação | Não inferir prematuramente | Execução do serviço | 0 cookie de marketing; 0 dado sensível | `analytics_query` 30d vazia; 3 em tempo real é só diagnóstico | flag global | **Inconclusivo**: sem volume para verificar efeito |
| R2-pago-v1 | `purchase` + `transaction_id` do gateway | **Sinal ausente** | Mostrar catálogo único; nenhum upsell | Evitar oferta fictícia | Sem consentimento de marketing | 0 preço por perfil; 0 oferta paga | Sem gateway/checkout; AdSense $0; `adsEnabled=false` | `paidOffersEnabled=false` | **Bloqueado**: falta evento real, consentimento e adulto responsável |
| R3-mov-v1 | Preferência local de movimento | Usuário desligou animações | Animações off, conteúdo sempre visível | Acessibilidade | Preferência local de 1ª parte | 0 envio externo; 0 preço/perfil | Toggle 44×44 com `aria-pressed`, persistido e testado | toggle do usuário | **Aprovado** após verificação executada |
| R4-tema-v1 | Preferência local de tema | Tema escuro ativo | Tokens escuros, contraste ≥4,5:1 | Legibilidade | Preferência local de 1ª parte | 0 envio externo; 0 preço/perfil | Tema persistido em PT/EN/ES, contraste medido | toggle do usuário | **Aprovado** após verificação executada |

Status segue a taxonomia da skill: `Aprovado` exige execução **e** verificação
com evidência; sem execução é `Não executado`; sem evidência de efeito é
`Inconclusivo`; sem dado/permissão é `Bloqueado`; falha na verificação é
`Reprovado`. Nunca transforme "não executado" em "aprovado".

## Experimento antes de ativar

Pré-registre, por escrito e antes da rodada:

1. Hipótese observável e critério de sucesso.
2. População, janela, variável e grupo de controle com holdout aleatorizado.
3. **Potência:** tamanho mínimo de amostra calculado a partir de uma linha de
   base real. Sem linha de base e sem volume, **não rode A/B**.
4. Métrica primária e métricas de proteção (consentimento, reclamações,
   acessibilidade, saída do site, velocidade).
5. Regra de parada e critério de inconclusão.

Se o inventário mostrar `analytics_query` vazia e apenas 3 usuários em tempo
real, o desenho correto é **modo sombra + instrumentação + pré-registro**, não
A/B. Registre decisões sem aplicar efeito até existir volume; mantenha a regra
determinística, pequena e reversível. Correlação observada em GA4 não prova
causalidade.

## Operação

- **Kill switch:** toda regra tem flag própria e flag global. Desligar não pode
  exigir deploy; voltar ao padrão precisa ser imediato.
- **Log de auditoria:** ID pseudônimo, `id` da regra, versão, timestamp, ação,
  estado do consentimento e motivo. Sem segredo, sem dado sensível, com retenção
  definida no ledger de fontes.
- **Retirada de consentimento no meio da sessão:** parar a regra imediatamente;
  desfazer decisões já aplicadas; purgar estado temporário e derivados;
  eliminar o usuário do holdout a partir do evento, sem reatribuí-lo; manter só
  o mínimo de auditoria permitido.
- **Controle do usuário:** opt-out visível, texto simples explicando por que a
  experiência mudou, e como voltar ao padrão.
- **Drift:** desvio sustentado entre efeito pré-registrado e observado — taxa de
  aplicação da regra, delta do resultado, queda no consentimento, erros ou
  perda de qualidade de dados. Monitore quando houver dados; até lá, trate como
  desconhecido.
- **Gatilhos de rollback:** violação de consentimento, anúncio aparecendo com
  `adsEnabled: false`, guardrail rompido, drift acima do limiar da janela ou
  falha de integridade. Reverta e siga
  detectar → causa → reproduzir → isolar → corrigir → reexecutar → regressão →
  registrar.

## Relatório final

Entregue: tabela de regras com os 11 campos, ledger de fontes, status por regra,
plano de experimento (ou motivo da não execução), procedimento de opt-out e
rollback, e o que ainda depende de autorização do proprietário. Declare
explicitamente o que **não** foi medido.
