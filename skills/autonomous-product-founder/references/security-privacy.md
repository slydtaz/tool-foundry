# Segurança, privacidade e custos

## Princípios

- Utilize o princípio do menor privilégio.
- Prefira permissões somente de leitura quando suficientes.
- Proteja tokens e segredos.
- Nunca registre credenciais em logs ou documentação.
- Não exponha dados de usuários.
- Utilize conexões seguras (HTTPS, TLS).
- Revise permissões de integrações.
- Implemente limites de consumo quando disponíveis.
- Monitore custos de ferramentas.
- Não contrate planos pagos sem autorização.
- Não habilite recursos com cobrança por uso sem verificar seus possíveis custos.
- Considere LGPD e requisitos legais aplicáveis.
- Não use métricas ou dados fictícios para preencher painéis.

## Decisão automatizada e consentimento

Toda regra que muda a experiência com dados pessoais exige avaliação de
finalidade, base legal, transparência, revisão humana quando cabível,
opt-out e exclusão. Trate LGPD, incluindo direitos ligados a decisões
automatizadas, e requisitos de menores quando o público inclui adolescentes.

- Use ID pseudônimo no log de decisão; nunca registre e-mail, telefone,
  endereço, segredo ou dado sensível.
- Defina retenção do log antes de ativar a regra. Se o prazo não existir,
  marque como desconhecido e escale — não invente prazo.
- Retirada de consentimento no meio da sessão: parar a regra na hora, desfazer
  decisões já aplicadas, purgar estado temporário e derivados, remover o
  usuário do holdout e manter só a auditoria mínima permitida.
- Monitore drift e tenha kill switch com retorno imediato ao padrão.
- Detalhes em `adaptive-decisioning.md` e `real-data-ingestion.md`.

## Indicador de confiabilidade dos dados

A Central deve ter um indicador de confiabilidade, informando:
- Quando a última sincronização ocorreu.
- Se há alguma integração desconectada.
- Se os dados estão completos ou parciais.

## Custos e limites

- Monitore o consumo de serviços com limites gratuitos.
- Alerte quando um serviço estiver próximo de ultrapassar o limite.
- Não ative recursos pagos sem autorização explícita.
- Registre todos os custos identificados no painel financeiro.
