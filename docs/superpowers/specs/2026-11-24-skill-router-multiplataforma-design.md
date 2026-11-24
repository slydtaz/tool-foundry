# Design — Router de skills por área + portabilidade real (alpha.9)

Data: 2026-11-24. Ablação: continuação direta da alpha.8 (motor adaptativo).

## Intenção

O proprietário pediu três coisas: (1) um mapa de "melhores skills por área" no
estilo `impeccable + modern web guidance + ui-ux-pro-max` para design, mas para
várias áreas — incluindo um site de conversão de arquivos e ferramentas
gratuitas de leitura; (2) expandir um pouco a skill; (3) revisão completa
procurando erros, instruções vagas e buracos, além de suporte real a Claude
Code, Cursor, Codex e Copilot.

Uma revisão independente classificou a alpha.8 como **REPROVADA** para
distribuição. O achado crítico: `package.json` define
`"test:static": "node tests/static.mjs 2>/dev/null || echo 'static tests not implemented'"`,
que transforma qualquer FAIL em exit 0. A alegada verde de 39 testes não era
verificável pelo comando público.

## Abordagens consideradas

1. **Inline no SKILL.md.** Rejeitada: o arquivo já tem 425 linhas e o limite
   declarado é 500; tabelas de 15 áreas + comandos de 5 hosts estourariam o
   orçamento e seriam carregados em toda invocação.
2. **Dois módulos novos + endurecimento das verificações.** Escolhida.
   `references/skill-router-by-area.md` concentra stacks por área com fonte,
   data e gate; `references/platform-install.md` concentra instalação,
   atualização, remoção e teste por host. O SKILL.md vira apenas roteador.
3. **Só corrigir a revisão, sem o mapa por área.** Rejeitada: não atende ao
   pedido explícito do proprietário.

## Decisões de implementação

- Versão alvo: `0.1.0-alpha.9`.
- Router: no máximo **uma skill primária + uma de suporte por área por fase**;
  cada entrada com fonte (owner/repo), data da consulta e o que substitui
  quando não há skill instalada. Popularidade nunca substitui auditoria.
- Números de instalações vêm do leaderboard skills.sh consultado em
  2026-11-24; quando não consultados, escrever `n/d` — nunca estimar.
- Ferramentas gratuitas de conversão/leitura entram como alternativas com
  licença a confirmar no repositório oficial, não como skill instalada.
- Portabilidade: comandos `npx skills ... -a <agente>` validados contra a CLI
  instalada (`claude-code`, `cursor`, `codex`, `github-copilot`, `opencode`).
  `copilot` sozinho é inválido (confirmado pela CLI). Não existe `skills check`.
- Corrigir a distinção entre "etapa concluída para relatório" e "autorização
  para avançar"; um `Bloqueado` nunca autoriza a próxima fase dependente.
- Substituir IDs reais de cliente no material público por placeholders.
- Teste estático passa a verificar: script `test:static` sem máscara de erro,
  frontmatter, versão em todas as superfícies, arquivos do índice, links
  relativos nos `.md`, strings proibidas e equalidade das cópias da skill.

## Não-goals / anti-goals

- Não instalar skills, não criar serviços, domínios ou cobranças.
- Não fazer push ao GitHub; deploy apenas no projeto Vercel existente.
- Não alterar `SITE.adsEnabled`, GTM, checkout ou eventos de pagamento.
- Não transformar contagem de instalações em evidência de qualidade.

## Critério de aceitação

`npm run build` exit 0; `npm run test:static` exit 0 com 0 FAIL e saída
completa (sem `2>/dev/null`); teste de pressão com a nova skill entregando
stacks por área sem inventar comando e com portabilidade correta; produção no
catálogo existente devolvendo alpha.9 em SKILL, índice, catálogo e homepage.
