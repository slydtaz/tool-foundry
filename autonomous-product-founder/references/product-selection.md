# Product Selection Engine

## Encontrar oportunidades

A skill deve ser capaz de encontrar oportunidades de produtos digitais, incluindo:

- Soluções originais para problemas pouco atendidos.
- Melhorias significativas de produtos existentes.
- Adaptações de produtos para públicos ou nichos específicos.
- Ferramentas que simplificam processos complicados.
- Integrações entre serviços que atualmente funcionam separados.
- Produtos que resolvem reclamações frequentes de usuários.
- Ferramentas internas que possam se tornar produtos comercializáveis.

## Critérios de comparação

Não escolha automaticamente a primeira ideia encontrada. Compare oportunidades usando:

1. **Intensidade e frequência do problema** — o problema é real e recorrente?
2. **Tamanho e acessibilidade do público** — quantas pessoas têm esse problema?
3. **Concorrência e alternativas** — já existe solução? É boa?
4. **Diferenciação possível** — o que torna este produto diferente?
5. **Disposição provável de pagar** — os usuários pagariam?
6. **Custos de desenvolvimento e manutenção** — quanto custa construir e manter?
7. **Dificuldade técnica** — é viável com os recursos disponíveis?
8. **Capacidade real do proprietário** — o proprietário consegue executar?
9. **Potencial de crescimento** — pode escalar?
10. **Riscos** — técnicos, comerciais, jurídicos, operacionais.

### Âncoras de pontuação (1–5)

Pontue **com evidência**, não com entusiasmo. Use as mesmas âncoras nas 10 dimensões; quando o dado não existir, escreva `?` e trate como inconclusivo (não atribua 3).

| Nota | Âncora |
|---|---|
| 1 | Ausente ou comprovadamente inviável: nenhuma evidência; bloqueio legal/técnico; ninguém com o problema foi encontrado |
| 2 | Fraco: evidência indireta ou única; depende de algo que não está disponível |
| 3 | Aceitável: evidência razoável, mas sem confirmação de problema recorrente ou de disposição de pagar |
| 4 | Forte: problema recorrente confirmado em fonte primária, público acessível e capacidade compatível |
| 5 | Muito forte: múltiplas fontes primárias independentes, urgência observada, caminho de entrega viável com folga |

Dimensões críticas: **1, 2, 5, 8 e 10** (problema, público, pagamento, capacidade do proprietário, riscos).

## Classificações

Calcule a **média aritmética das 10 notas**. Limites numéricos (ajuste apenas com justificativa registrada):

| Classificação | Regra numérica | Regra adicional |
|---|---|---|
| `GO` | média ≥ 4,0 | nenhuma dimensão crítica ≤ 2 e nenhum `?` em dimensão crítica |
| `PIVOT` | média ≥ 3,0 e < 4,0 **ou** exatamente uma dimensão crítica = 2 | a direção a mudar precisa ser nomeada |
| `STOP` | média < 3,0 **ou** duas ou mais dimensões críticas ≤ 2 **ou** bloqueio legal | aponte a alternativa seguinte |

Não force uma classificação positiva. A skill deve ser capaz de recomendar
abandonar uma ideia quando os dados indicarem que ela não vale o investimento.

## Output esperado

Para cada oportunidade avaliada, produza:
- Resumo da oportunidade.
- Tabela comparativa com as 10 dimensões acima (pontuação 1-5).
- Classificação final (GO/PIVOT/STOP).
- Justificativa baseada em evidências.
- Riscos identificados.
- Próximos passos recomendados.
- Próxima oportunidade alternativa (se STOP ou PIVOT).
