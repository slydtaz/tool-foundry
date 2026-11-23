const fs = require('fs');
const src = 'public/skills/api-everything/SKILL.md';
let c = fs.readFileSync(src, 'utf8');
// Fix the \r\neferences/ pattern (backtick consumed, leaving \r\n before eferences/)
c = c.replace(/\r\neferences\//g, '\r\n`references/');
fs.writeFileSync(src, c, 'utf8');
console.log('Fixed');

// Verify
const lines = c.split('\n');
lines.forEach((l, i) => { if (l.includes('eferences/')) console.log((i+1) + ': ' + JSON.stringify(l)); });
console.log('Done checking');