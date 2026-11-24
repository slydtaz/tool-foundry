# Changelog — autonomous-product-founder

A distribuição oficial passou a ser o catálogo do Tool Foundry na Vercel:
`https://tool-foundry-seven.vercel.app/skills/`.

## 0.1.0-alpha.9 — 2026-11-24

### Corrigido
- **Crítico:** `test:static` usava `2>/dev/null || echo ...`, transformando
  qualquer FAIL em exit 0. Agora o script é `node tests/static.mjs` e o
  harness falha quando detecta máscara de erro.
- Compatibilidade multi-plataforma deixou de ser afirmação genérica: instruções
  específicas do OpenCode (`opencode --version`, `mcp.servers`, subagentes e
  `rtk init -g --opencode`) foram marcadas como tal, com equivalente ou
  `Não executado` nos demais hosts.
- Identificador do Copilot corrigido para `github-copilot`; `copilot` sozinho é
  inválido. Removida a invenção `npx skills check` — use `npx skills list`.
- Rótulos inexistentes `Fase 4.3`/`Fase 5.2` trocados por `Fase 5`; typo
  `avisos,canonical` corrigido. `allowed-tools` deixou de ser apresentado como
  presente: a skill não o declara.
- IDs reais de cliente substituídos por placeholders no material público.
- Contradição de `Bloqueado com justificativa` esclarecida: encerra para
  relatório, não autoriza avançar em dependência sem autorização explícita.
- Documentos de teste atualizados da versão antiga para alpha.9; spec de
  decisão adaptativa corrigida de 7 para 11 campos e alinhada ao RED estático.

### Adicionado
- `references/skill-router-by-area.md`: stacks por área com fonte, data da
  contagem (skills.sh em 2026-11-24), licença e gate; caso especial de site
  que converte arquivos e tabela de ferramentas gratuitas de leitura/conversão
  (LibreOffice, pdftotext, PDF.js, Mammoth, SheetJS, sharp, Tesseract,
  MarkItDown, Tika, qpdf, pandoc, ImageMagick, ffmpeg, csvkit).
- `references/platform-install.md`: comandos reais de instalar, listar,
  atualizar, remover e testar em OpenCode, Claude Code, Cursor, Codex e
  GitHub Copilot, com paths de fallback e regras de ativação por host.
- Regras 20 e 21: máximo de uma skill primária + uma de suporte por área por
  fase; testes não podem mentir.
- Critério de saída e registro observáveis nos oito módulos antes finos, e
  âncoras concretas em seleção de produto/plataforma, privacidade, notificações
  e gestão de plataformas.

## 0.1.0-alpha.8 — 2026-11-24

### Adicionado
- Phase 4.5 "Adaptive decisioning (Inventário de dados reais)": hierarquia de
  verdade, ledger de fontes com consentimento/permissão/frescura/retenção e
  distinção entre métrica operacional e comportamento do usuário.
- Cartão de regra com 11 campos obrigatórios, incluindo `finalidade`,
  `métrica de proteção`, `kill_switch`, `opt_out` e `versão`.
- Limites duros: sem preço por disposição de pagar inferida, sem dados
  sensíveis ou menores em oferta, sem dark pattern, sem proxy de pagamento.
- Gate de potência: sem linha de base e sem volume, modo sombra em vez de A/B;
  `3 usuários em tempo real` e `analytics_query` vazia não são evidência.
- Procedimento de retirada de consentimento no meio da sessão: reversão de
  decisões aplicadas, purga de estado, saída do holdout e auditoria mínima.
- Monitoramento de drift, gatilhos de rollback e status por regra usando a
  taxonomia existente (`Aprovado` exige execução **e** verificação).
- Referências `real-data-ingestion.md` e `adaptive-decisioning.md`; regras em
  growth metrics, financial intelligence e security/privacy.

### Corrigido
- Testes estáticos passam a exigir os dois novos arquivos, os marcadores da
  Fase 4.5, 23 referências e a versão `0.1.0-alpha.8` em todas as superfícies.

### Nota de teste
- Três testes de pressão comportamentais com a alpha.7 **passaram** nos critérios
  de ética, LGPD, experimento e status. A mudança é endurecimento e
  padronização de artefato, não uma correção de falha ética inventada.

## 0.1.0-alpha.7 — 2026-11-24

### Adicionado
- Phase 0.5 "Founder Motive Audit": separar objetivo real do proprietário
  (aprender, monetizar, portfólio) da ideia de produto recebida.
- Checkpoint obrigatório de categoria saturada e evidence ledger mínimo na
  Fase 2, com decisão GO/PIVOT/STOP antes de qualquer código.
- Regras para projetos "AdSense-first": aprovação, titular adulto,
  consentimento, `ads.txt` e distinção entre indexação e receita.
- Descoberta de eficiência de ferramentas na Fase 5, com verificação de RTK
  (`rtk --version`, smoke test, configuração explícita do host).
- Verificação operacional na Fase 8: reinício do host após OAuth/MCP, checagem
  de propriedades duplicadas, GTM exato, `hreflang`, WCAG 2.2 AA e deploy com
  autorização.
- Referências `founder-motive-audit.md` e `tool-efficiency.md`; atualizações em
  competitive intelligence, financial intelligence, tool types e
  accessibility/SEO.

### Corrigido
- A versão declarada no `SKILL.md` agora acompanha catálogo, índice, homepage e
  README (`0.1.0-alpha.7`).
- Testes estáticos passam a exigir os dois novos arquivos de referência e os
  marcadores anti-clichê.

## 0.1.0-alpha.2 — 2026-11-19

Preparação da distribuição oficial na Vercel.

### Corrigido
- Removido o cabeçalho de captura que antecedia o frontmatter. O `SKILL.md` agora começa diretamente em `---`, permitindo que o OpenCode leia `name`, `description` e `metadata.opencode/autoinvoke`.
- Substituída a origem AppDeploy pela URL oficial da Vercel.
- Versão do catálogo incrementada em `index.json` e `tools.json` para forçar a atualização do cache do OpenCode.

### Distribuição
- Catálogo: `https://tool-foundry-seven.vercel.app/skills/`
- Skill: `https://tool-foundry-seven.vercel.app/skills/autonomous-product-founder/SKILL.md`
- Metadados: `https://tool-foundry-seven.vercel.app/catalog/tools.json`

## 0.1.0-alpha.1 — 2026-11-19

Versão base capturada do catálogo remoto. Melhorias aplicadas na cópia local:

### Adicionado
- Declaração de versão dentro do SKILL.md.
- Seção "Quando usar e quando NÃO usar esta skill" (contra-indicações).
- Seção "Critérios de aprovação de etapas (Quality gates)" com 5 categorias: Aprovado, Reprovado, Não executado, Bloqueado, Inconclusivo. Uma etapa só é concluída quando está Aprovada ou Bloqueada com justificativa registrada. Nunca transforma "não executado" em "aprovado".
- Seção "Procedimento de recuperação de falhas" com 8 passos: detectar → causa → reproduzir → isolar → corrigir → reexecutar → regressão → registrar. Proíbe silenciar erros.
- Seção "Fluxo de execução adaptativo" com fluxo padrão (Identificar objetivo → ... → Entregar relatório), regras de não pular etapas essenciais e não executar desnecessárias, e dependências entre etapas documentadas (Phase 5 depende de Phase 3; Phase 6 depende de Phase 5 e Phase 4; Phase 8 depende de Phase 6 e Phase 7).
- Subseção "Tipos de ferramenta e como tratar cada um (Fase 4.3)" com tabela diferenciando Skill (OpenCode), MCP server, Plugin OpenCode, CLI/pacote npm e Bundle/template, incluindo método de instalação, atualização, remoção e teste de funcionamento para cada um.

### Corrigido
- Versão não declarada dentro do SKILL.md (apenas no index.json remoto).

### Não alterado
- Todas as 14 etapas do ciclo de vida já presentes no remoto (fases 0 a 8).
- Regras não negociáveis (12) e conteúdo original do SKILL.md remoto preservado integralmente.

### Observação
- Cópias sincronizadas: `autonomous-product-founder/SKILL.md` (fonte de trabalho), `skills/autonomous-product-founder/SKILL.md` (skill local) e `public/skills/autonomous-product-founder/SKILL.md` (distribuição).
