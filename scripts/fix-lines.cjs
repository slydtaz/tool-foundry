const fs = require('fs');
const src = 'public/skills/api-everything/SKILL.md';
let c = fs.readFileSync(src, 'utf8');
const lines = c.split('\n');
// Fix line 185 (index 184)
lines[184] = '- **Qualidade:** ver `references/quality-gates.md` para critérios de aprovação de etapas.';
// Fix line 186 (index 185)
lines[185] = '- **Comunicação:** ver `references/communication-modes.md` para modos simplificado/desenvolvedor.';
fs.writeFileSync(src, lines.join('\n'), 'utf8');
console.log('Fixed lines 185-186');
console.log(lines[184]);
console.log(lines[185]);