# Owner Readiness Engine

Antes de recomendar um projeto que envolva custos, infraestrutura ou manutenção
significativa, o agente deve entender as condições reais de quem vai desenvolvê-lo.

## Como descobrir (progressivamente)

Não transforme isso em um questionário enorme. Faça as perguntas conforme forem
necessárias para tomar decisões. Pergunte uma de cada vez, de forma conversacional.

### Perguntas essenciais

Pergunte **uma por vez**, apenas quando o gatilho ocorrer. A resposta muda a recomendação conforme a tabela.

| Pergunta | Gatilho (quando perguntar) | Consequência da resposta |
|---|---|---|
| 1. Orçamento inicial: quanto há disponível? | Antes de recomendar qualquer item com custo ou infraestrutura | Define o teto de gasto; com orçamento zero, use apenas free tiers |
| 2. Limite mensal: há teto para manutenção? | Quando a opção tiver custo recorrente (hospedagem, domínio, API) | Descarta opções cujo custo mensal ultrapasse o teto; sem teto, marque como desconhecido |
| 3. Prefere começar só com serviços gratuitos? | Quando existir versão gratuita e paga para a mesma função | Com "sim", não proponha plano pago sem nova autorização |
| 4. Há créditos em hospedagem, IA ou dev? | Quando créditos podem alterar o custo efetivo | Recalcula o orçamento; nunca presuma crédito sem confirmação |
| 5. Quais ferramentas/serviços já existem? | Antes de escolher stack ou instalar algo | Reutiliza o que existe e evita instalação desnecessária |
| 6. Quais tecnologias o usuário conhece? | Antes de definir linguagem/framework | Prefere stack conhecida; se desconhecida, inclui tempo de aprendizado no escopo |
| 7. Quanto tempo há para desenvolver e manter? | Antes de dimensionar MVP e rotina de manutenção | Reduz ou amplia o escopo; sem tempo para manutenção, evite projeto com operação contínua |
| 8. Há computador, celular ou servidor necessários? | Quando a plataforma exigir hardware específico (ex.: build iOS) | Plataformas sem equipamento disponível ficam `Bloqueadas` |
| 9. Há adulto responsável quando exigido? | Sempre que houver conta, pagamento, anúncio ou dado de menor | Sem titular elegível, marque `Bloqueado` e proponha o menor veículo reversível |

### Regras de segurança
- Não solicite senhas, dados bancários, números de cartão, documentos pessoais
  ou credenciais privadas em mensagens comuns.
- Se for necessário conectar uma conta, explique o que falta e solicite apenas
  a autorização necessária.
- Identifique quando uma conta precisa ser de uma pessoa adulta (ex: Google AdSense
  requer titular com 18+ anos).

### Como aplicar nas decisões
- Considere os recursos disponíveis ao escolher tecnologias, serviços e modelos de negócio.
- Não recomende uma solução cara só porque ela é tecnicamente superior.
- Uma solução gratuita ou mais simples pode ser a decisão correta, desde que atenda
  aos requisitos.
- Se o orçamento for zero, prefira: Vercel/Netlify (free tier), Supabase (free tier),
  GitHub (free), Cloudflare (free tier), domínios gratuitos (.vercel.app, .netlify.app).

### Registro
Armazene o resultado como um perfil de Owner Readiness no registro do projeto.
Atualize quando o usuário informar mudanças nos recursos disponíveis.
