const fs = require('fs');
const src = 'public/skills/mcp-everything/SKILL.md';
let c = fs.readFileSync(src, 'utf8');
const lines = c.split('\n');
// Fix lines 156-157 (index 155, 156)
lines[155] = '- **Qualidade:** ver `references/quality-gates.md` para critérios de aprovação de etapas.';
lines[156] = '- **Comunicação:** ver `references/communication-modes.md` para modos simplificado/desenvolvedor.';
fs.writeFileSync(src, lines.join('\n'), 'utf8');
console.log('Fixed mcp-everything lines 156-157');
console.log(lines[155]);
console.log(lines[156]);