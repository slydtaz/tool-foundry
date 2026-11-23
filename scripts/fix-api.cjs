const fs = require('fs');

const src = 'public/skills/api-everything/SKILL.md';
let c = fs.readFileSync(src, 'utf8');

// Fix "eferences/" back to "references/" (backtick consumed the 'r')
c = c.replace(/ver \neferences\//g, 'ver `references/');
c = c.replace(/ver \neferences\//g, 'ver `references/');

// Actually, the issue is simpler - just replace "eferences/" with "references/"
// but only in the multi-agent section where backticks were lost
// Let me be more targeted: replace "ver \neferences/" pattern
c = c.replace(/ver \neferences\//g, 'ver `references/');

// Remove duplicated "Compatibilidade multi-agent" section
// Find the first occurrence and remove the second
const marker = '## Compatibilidade multi-agent';
const firstIdx = c.indexOf(marker);
const secondIdx = c.indexOf(marker, firstIdx + 1);
if (secondIdx !== -1) {
  // Find the next section after the second occurrence
  const afterSecond = c.indexOf('\n## ', secondIdx + 1);
  if (afterSecond !== -1) {
    c = c.substring(0, secondIdx) + c.substring(afterSecond + 1);
  } else {
    c = c.substring(0, secondIdx);
  }
}

// Fix any remaining "eferences/" without backtick
c = c.replace(/ver eferences\//g, 'ver `references/');

fs.writeFileSync(src, c, 'utf8');
console.log('Fixed api-everything');

// Verify
const lines = c.split('\n');
lines.forEach((l, i) => { if (l.includes('eferences/') || l.includes('Compatibilidade multi-agent')) console.log((i+1) + ': ' + l.substring(0, 80)); });
console.log('Total lines:', lines.length);