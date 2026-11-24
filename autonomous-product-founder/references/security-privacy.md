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

## Checklist por tipo de dado

| Tipo de dado | Checklist mínimo antes do uso | Evidência de aprovação |
|---|---|---|
| Público / não pessoal (conteúdo, docs) | Sem dado de pessoa; fonte citada; licença verificada | URL da fonte + data de leitura no registro |
| Identificador pseudônimo / analytics | Finalidade declarada, consentimento válido, TTL e retenção definidos, opt-out | Política de privacidade publicada + registro do consentimento + aprovado pelo proprietário (data) |
| Dado pessoal de contato (e-mail, telefone) | Necessidade justificada, base legal, minimização, sem exposição em log/painel | Termo/política aceita pelo titular + aprovado pelo responsável de privacidade (data) |
| Dado sensível (saúde, religião, política, orientação sexual) | Não usar para decisão automatizada; se inevitável, avaliação específica e revisão humana | Aprovação escrita do titular e do responsável designado; sem essa dupla aprovação: `Bloqueado` |
| Dado de menor | Idade conhecida, responsável adulto identificado, consentimento do responsável, publicidade desligada | Identificação do responsável + consentimento registrado; na ausência: `Bloqueado` |
| Pagamento / financeiro | gateway com `transaction_id`, sem armazenar cartão no app, escopo de acesso mínimo | Comprovante da transação no gateway + escopo OAuth revisado |
| Credencial / segredo | Cofre gerenciado, rotação, sem segredo em `.env` versionado, log ou chat | `git check-ignore` do arquivo + varredura de segredos no diff + responsável pela rotação |

Aprovação não é "o proprietário sabia": exige registro com **quem aprovou, o que foi aprovado, data e escopo**. Sem evidência, o dado fica `Bloqueado`.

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
