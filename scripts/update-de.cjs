const fs = require('fs');

const src = 'public/skills/design-excellence/SKILL.md';
let c = fs.readFileSync(src, 'utf8');

const addition = `## Compatibilidade multi-agent

Esta skill segue o padrão aberto Agent Skills e funciona em Claude Code, Codex, Cursor, Copilot e OpenCode.

- **Descoberta:** \`.agents/skills/design-excellence/\` (Codex, Cursor, Copilot, OpenCode) ou \`.claude/skills/design-excellence/\` (Claude Code).
- **Invocação:** \`$design-excellence\` (Codex), \`/design-excellence\` (Claude Code), \`@design-excellence\` (OpenCode).
- **Frontmatter:** apenas campos padrão para máxima portabilidade.
- **Qualidade:** ver \`references/quality-gates.md\` para critérios de aprovação de etapas.
- **Comunicação:** ver \`references/communication-modes.md\` para modos simplificado/desenvolvedor.

## References

Load only the relevant reference files:
- \`references/AGENT-INTEGRATION.md\` — host paths, discovery and agent adapters.
- \`references/AGENT-ORCHESTRATION.md\` — delegation contracts, parallel reviews and conflict resolution.
- \`references/INTEGRATION-CATALOG.md\` — specialist skills, design tools and quality tooling.
- \`references/SKILL-ROUTER.md\` — specialist selection and conflict resolution.
- \`references/DESIGN-SYSTEM.md\` — tokens and component architecture.
- \`references/UX-ACCESSIBILITY.md\` — interaction design and accessibility.
- \`references/CONTENT-AND-LOCALIZATION.md\` — UI content, i18n and RTL.
- \`references/MOTION-AND-PERFORMANCE.md\` — animation and performance.
- \`references/PLATFORM-PATTERNS.md\` — web, native, desktop and data visualization.
- \`references/ANTI-SLOP.md\` — originality and visual critique.
- \`references/IMPLEMENTATION-AND-QA.md\` — implementation and verification.
- \`references/quality-gates.md\` — quality gates and approval criteria.
- \`references/communication-modes.md\` — simplified and developer communication modes.
- \`references/failure-recovery.md\` — failure recovery procedure.
- \`assets/DESIGN-BRIEF-TEMPLATE.md\` and \`assets/DESIGN-SYSTEM-TEMPLATE.md\` — reusable project templates.

`;

const refIdx = c.indexOf('## References');
if (refIdx >= 0) {
  c = c.substring(0, refIdx) + addition;
}
fs.writeFileSync(src, c, 'utf8');
console.log('design-excellence: multi-agent + refs added');
console.log('Lines:', c.split('\n').length);