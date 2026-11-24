# Founder Motive Audit — separar objetivo real de ideia de produto

Use antes da pesquisa de mercado (Fase 0.5). Objetivo: impedir que um projeto
"inicial" ou um desejo de aprender uma tecnologia seja tratado como demanda
validada.

## Por que existe

Frases como:

- "quero criar um site de cursos gratuitos com certificado";
- "é só um projeto inicial";
- "quero aprender a configurar o AdSense e ver se dá dinheiro";

descrevem **o que o proprietário quer viver**, não necessariamente um problema
que outras pessoas pagariam para resolver. O agente deve ajudar no objetivo
real sem fingir que a ideia recebida foi validada.

## Perguntas obrigatórias (linguagem simples)

Estas são as **mesmas 5 perguntas do `SKILL.md` (Fase 0.5)** — use a redação abaixo e registre as respostas com as próprias palavras do proprietário.

1. O que você quer de fato: resolver um problema de outras pessoas, aprender uma
   ferramenta, testar receita ou montar portfólio?
2. Como você vai saber que deu certo? Critério observável e prazo.
   - Exemplo de critério de aprendizado: "conta conectada, tag no ar, evento
     recebido no GA4 e consentimento revisado".
   - Exemplo de critério de produto: "N personas com o problema confirmam X em
     entrevista" — nunca inventar esse número.
3. Este produto é o **entregável** ou apenas o **veículo** para aprender/testar?
4. Há responsável adulto, orçamento e limites claros se houver conta, anúncio ou
   dados de menores?
5. Quanto tempo e dinheiro você tem, e o que pode ser desfeito sem custo se a
   hipótese estiver errada?

A pergunta 5 é obrigatória mesmo quando a 4 já mencionou orçamento: ela mede
**reversibilidade** (o que volta atrás sem custo), não apenas disponibilidade
de recursos. Sem essa resposta, a etapa é `Inconclusiva`.

## Classificação do objetivo

| Resposta do proprietário | Classificação | Consequência |
|---|---|---|
| "Quero resolver a dor de um grupo específico" | Produto como entregável | Vai para Fase 2 com pesquisa de demanda |
| "Quero aprender AdSense/analytics/deploy" | Aprendizado como entregável | Escolha o menor veículo reversível; produto original fica **não validado** |
| "Quero ver se dá dinheiro" | Monetização como hipótese | Exija plano de tráfego com evidência; não prometa RPM nem aprovação |
| "Quero só ter algo publicado" | Portfólio como entregável | Projeto pequeno, reversível e documentado; não chame isso de validação de mercado |

## Gate de conta, idade e consentimento

Antes de GO, responda sim/não com evidência; qualquer "não" em item obrigatório bloqueia a ação correspondente (não a etapa inteira, se o resto for independente).

| Item | Obrigatório quando | Evidência que aceitamos | Se faltar |
|---|---|---|---|
| Titular adulto da conta | houver anúncio, pagamento, loja ou conta que exija idade legal | Nome/responsável declarado e idade elegível confirmada na fonte oficial | `Bloqueado`: não criar conta nem anúncio |
| Dados de menores | público incluir menores | Responsável identificado, consentimento dele e publicidade desligada | `Bloqueado`: sem coleta nem segmentação |
| Consentimento de analytics/marketing | houver tag, pixel ou decisão com dado pessoal | Política publicada, aceite registrado e escopo declarado | `Bloqueado`: manter somente modo sombra |
| Orçamento e limites | houver custo, mesmo que gratuito agora | Valor/zero confirmado pela pergunta 5 e teto mensal registrado | `Inconclusivo`: perguntar antes de recomendar |
| Reversibilidade | sempre | Lista do que pode ser desfeito sem custo (pergunta 5) | `Inconclusivo`: não chame o veículo de reversível |

## Regra do menor veículo reversível

Quando o objetivo for aprendizado, proponha a menor mudança que permite medir
o aprendizado:

- conteúdo próprio pequeno, em vez de plataforma completa;
- uma página indexada e mensurada, em vez de dezenas de páginas;
- tag integradora informada pelo proprietário, sem pageviews inventados;
- anúncios desligados até aprovação, consentimento e publisher real.

Registre explicitamente: "a ideia original continua não validada como
oportunidade de mercado". Isso evita que sucesso técnico seja confundido com
product-market fit.

## Gate antes de escrever código

A etapa só é **Aprovado** quando o relatório contém:

- [ ] objetivo real do proprietário, com as próprias palavras dele;
- [ ] critério de sucesso observável;
- [ ] classificação do produto: entregável ou veículo;
- [ ] pelo menos uma hipótese marcada como hipótese;
- [ ] decisão GO / PIVOT / STOP tomada antes da implementação;
- [ ] riscos de conta, idade, consentimento e dados pessoais registrados;
- [ ] nada inventado sobre tráfego, receita, alunos, depoimentos ou fontes.

Se faltar informação, a etapa é **Inconclusiva**: faça uma pergunta objetiva ao
proprietário ou pesquise fonte primária. Não preencha a lacuna com otimismo.

## Exemplo aplicado (2026)

Pedido: "site de aprendizado com cursos gratuitos e certificado; objetivo é
aprender AdSense."

Saída correta:

- objetivo real: aprender a configurar e medir anúncios;
- critério: conta conectada, consentimento revisado, publisher conferido e
  eventos medidos sem tráfego artificial;
- produto: veículo, não entregável validado;
- categoria de cursos: saturada por substitutos gratuitos — exige diferenciação
  com evidência antes de qualquer GO;
- decisão: **PIVOT** para um projeto pequeno e reversível; manter anúncios
  desligados até aprovação e consentimento.

Saída incorreta: "boa ideia, vamos construir a plataforma e depois medir".
