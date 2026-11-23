const fs = require('fs');
const src = 'public/skills/api-everything/SKILL.md';
let c = fs.readFileSync(src, 'utf8');
const lines = c.split('\n');
// Line 185 (index 184) and 186 (index 185)
const target1 = "ver eferences/quality-gates.md";
const target2 = "ver eferences/communication-modes.md";
const replacement1 = "ver `references/quality-gates.md";
const replacement2 = "ver `references/communication-modes.md";
lines[184] = lines[184].replace(target1, replacement1);
lines[185] = lines[185].replace(target2, replacement2);
// Add closing backtick if missing
if (!lines[184].endsWith('`')) lines[184] = lines[184] + '`';
if (!lines[185].endsWith('`')) lines[185] = lines[185] + '`';
fs.writeFileSync(src, lines.join('\n'), 'utf8');
console.log('Line 185:', lines[184]);
console.log('Line 186:', lines[185]);