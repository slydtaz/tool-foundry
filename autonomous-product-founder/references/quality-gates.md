# Quality Gates — Critérios de aprovação de etapas

Antes de considerar uma etapa concluída, classifique o resultado em uma das cinco categorias e registre a evidência:

- **Aprovado:** a etapa foi executada e verificada com evidência concreta (arquivo gerado e inspecionado, teste executado e passou, documento revisado e aprovado).
- **Reprovado:** a etapa foi executada, mas a verificação falhou ou não atende ao critério de aceitação. Não prossiga para a próxima etapa sem corrigir ou obter autorização explícita para continuar com ressalva.
- **Não executado:** a etapa ainda não foi iniciada. Nunca transforme "não executado" em "aprovado".
- **Bloqueado:** a etapa não pode prosseguir por falta de ferramenta, permissão, acesso ou credencial. Registre o bloqueio e prossiga com as partes independentes da tarefa.
- **Inconclusivo:** a verificação não produziu evidência suficiente para aprovar ou reprovar. Repita o teste ou obtenha mais dados antes de decidir.

Uma etapa só é considerada **concluída para fins de relatório** quando seu status é **Aprovado** ou **Bloqueado com justificativa registrada**. Atenção: **Bloqueado encerra a etapa atual para o relatório, mas NÃO autoriza avançar para a próxima fase dependente**. Para avançar é obrigatório registrar autorização explícita do proprietário (ou do responsável pela fase) no campo `autorização para continuar`, com o nome de quem autorizou e a data. Etapas independentes podem prosseguir normalmente.

## Matriz fase → evidência mínima → aprovador

| Fase | Evidência mínima para `Aprovado` | Aprovador |
|---|---|---|
| 0 — Bootstrap | Saída de `opencode --version`, `node --version`, `npm --version` com versões reais | Operador do ambiente |
| 0.5 — Motivo do fundador | Relatório com as 5 respostas, hipótese marcada e decisão GO/PIVOT/STOP anterior ao código | Proprietário |
| 1 — Descoberta de skills | `npx skills list -a <agent> --json` + `SKILL.md` auditado com origem/licença/versão | Responsável técnico |
| 2 — Pesquisa de mercado | Pelo menos uma fonte primária por afirmação de demanda, com URL e data de leitura | Proprietário |
| 3 — Seleção de produto/plataforma | Tabela 1–5 com âncoras e limites GO/PIVOT/STOP aplicados | Proprietário |
| 4 — Desenvolvimento | Build executado sem erro + diff revisado | Responsável técnico |
| 4.5 — Dados/decisão adaptativa | Ledger de fontes preenchido e status por regra com evidência | Proprietário (consentimento) |
| 5 — Testes/a11y/SEO | Teste executado com saída salva; limiares de `accessibility-seo.md` atendidos | Responsável técnico |
| 6 — Publicação | Verificação externa de disponibilidade + alerta disparado em teste | Responsável técnico |
| 7 — Operação | Painel com dados reais e último sync registrado; incidentes fechados | Proprietário |

## Critério de saída

Uma etapa só sai da revisão quando: (1) o status é um dos cinco valores acima; (2) a evidência mínima da matriz está anexada e foi inspecionada; (3) o aprovador e a data estão no registro; (4) se houve `Bloqueado`, o que falta e a autorização para continuar (quando houver dependência) estão explícitos. Sem esses quatro itens, o status é `Inconclusivo`.

## Registro

```text
Etapa: <fase e nome>
Status: <Aprovado | Reprovado | Não executado | Bloqueado | Inconclusivo>
Evidência mínima (matriz): <arquivo/comando + caminho ou saída>
Aprovador: <nome> — data: <YYYY-MM-DD>
Bloqueio: <o que falta; quem deve fornecer; prazo>
Autorização para continuar (se fase dependente): <quem autorizou> — <data> — <escopo>
Próxima etapa: <nome ou "nenhuma — aguardando autorização">
```
