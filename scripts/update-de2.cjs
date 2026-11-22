const fs = require('fs');

const src = 'public/skills/design-excellence/SKILL.md';
let c = fs.readFileSync(src, 'utf8');

// 1. Add primary design specialists note
c = c.replace(
  "Read `references/AGENT-INTEGRATION.md`, `references/INTEGRATION-CATALOG.md`, `references/SKILL-ROUTER.md`, and `references/AGENT-ORCHESTRATION.md` when the task needs cross-agent delegation.",
  "Read `references/AGENT-INTEGRATION.md`, `references/INTEGRATION-CATALOG.md`, `references/SKILL-ROUTER.md`, and `references/AGENT-ORCHESTRATION.md` when the task needs cross-agent delegation.\n\n**Primary design specialists (install globally):** Modern Web Guidance, UI/UX Pro Max, Impeccable, Frontend Design, Product Design, Figma, visual QA tools."
);

// 2. Add Modern Web Guidance to orchestration
c = c.replace(
  "- **New product/page:** product brief/research → UI/UX Pro Max for contextual pattern and token research (if installed) → Impeccable `shape` or equivalent (if installed) → Anthropic Frontend Design or another aesthetic lead → implementation specialist → visual/accessibility QA.",
  "- **New product/page:** product brief/research → Modern Web Guidance FIRST (search modern web best practices) → UI/UX Pro Max for contextual pattern and token research (if installed) → Impeccable `shape` or equivalent (if installed) → Anthropic Frontend Design or another aesthetic lead → implementation specialist → visual/accessibility QA."
);

// 3. Add Modern Web Guidance note in implementation
c = c.replace(
  "- Prefer semantic native elements; add ARIA only where semantics do not already exist and the implementation is correct.",
  "- Prefer semantic native elements; add ARIA only where semantics do not already exist and the implementation is correct.\n- **Modern Web Guidance:** Execute `npx -y modern-web-guidance@latest search` FIRST for all HTML/CSS/client-side JS tasks. Do NOT skip — web APIs evolve rapidly."
);

fs.writeFileSync(src, c, 'utf8');
console.log('Updated design-excellence SKILL.md');