const fs = require('fs');
const src = 'public/skills/api-everything/SKILL.md';
let c = fs.readFileSync(src, 'utf8');
// Replace carriage return + "eferences/" with backtick + "references/"
c = c.replace(/\rerefences\//g, '`references/');
// Also handle any remaining \r before eferences
c = c.replace(/\references\//g, '`references/');
fs.writeFileSync(src, c, 'utf8');
console.log('Fixed');

const lines = c.split('\n');
lines.forEach((l, i) => { if (l.includes('eferences/')) console.log((i+1) + ': ' + JSON.stringify(l)); });
console.log('Done');