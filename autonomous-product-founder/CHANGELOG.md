# Changelog — autonomous-product-founder

Todas as mudanças descritas abaixo são **locais**. A distribuição pública no AppDeploy
(`https://autonomous-product-founder-w456q5.v2.appdeploy.ai/skills/`) **não foi atualizada**
(e exige autorização específica antes de qualquer publicação).

## 0.1.0-alpha.1 (local) — 2026-11-19

Versão base capturada do catálogo remoto. Melhorias aplicadas na cópia local:

### Adicionado
- Declaração de versão dentro do SKILL.md: `Versão: 0.1.0-alpha.1 (local)` com origem do catálogo remoto.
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
- A cópia local melhorada está em `./skills/autonomous-product-founder/SKILL.md` e é a versão ativa (precedência mais alta no `opencode.json`).
- Uma cópia de referência permanece em `autonomous-product-founder/SKILL.md`.
