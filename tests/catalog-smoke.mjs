const base = process.argv[2] ?? 'https://tool-foundry-seven.vercel.app/skills/';
const baseUrl = base.endsWith('/') ? base : `${base}/`;

const results = [];
const pass = (name, detail = '') => results.push({ status: 'PASS', name, detail });
const fail = (name, detail = '') => results.push({ status: 'FAIL', name, detail });

try {
  const indexResponse = await fetch(new URL('index.json?cb=' + Date.now(), baseUrl));
  indexResponse.ok ? pass('index.json responds', String(indexResponse.status)) : fail('index.json responds', String(indexResponse.status));
  const index = await indexResponse.json();
  Array.isArray(index.skills) ? pass('index.json has skills array') : fail('index.json has skills array');

  for (const skill of index.skills ?? []) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(skill.name)) fail(`skill id is portable: ${skill.name}`);
    else pass(`skill id is portable: ${skill.name}`);
    if (typeof skill.version === 'string' && skill.version.length) pass(`skill version present: ${skill.name}`, skill.version);
    else fail(`skill version present: ${skill.name}`);
    if (!Array.isArray(skill.files) || skill.files.length === 0) {
      fail(`skill files listed: ${skill.name}`);
      continue;
    }
    pass(`skill files listed: ${skill.name}`, skill.files.join(', '));

    for (const file of skill.files) {
      const url = new URL(`${skill.name}/${file}`, baseUrl);
      console.log('DEBUG:', url.href);
      const response = await fetch(url);
      console.log('DEBUG status:', response.status, response.statusText);
      if (!response.ok) {
        fail(`file responds: ${skill.name}/${file}`, String(response.status));
        continue;
      }
      const text = await response.text();
      if (file === 'SKILL.md') {
        const lines = text.split(/\r?\n/);
        lines[0].trim() === '---' ? pass(`frontmatter starts: ${skill.name}`) : fail(`frontmatter starts: ${skill.name}`, JSON.stringify(lines[0]));
        const closing = lines.indexOf('---', 1);
        const frontmatter = closing > 0 ? lines.slice(1, closing).join('\n') : '';
        /^name:\s*\S/m.test(frontmatter) ? pass(`frontmatter name: ${skill.name}`) : fail(`frontmatter name: ${skill.name}`);
        /^description:\s*\S/m.test(frontmatter) ? pass(`frontmatter description: ${skill.name}`) : fail(`frontmatter description: ${skill.name}`);
      }
      /appdeploy\.ai/i.test(text) ? fail(`no legacy origin: ${skill.name}/${file}`) : pass(`no legacy origin: ${skill.name}/${file}`);
    }
  }
} catch (error) {
  fail('catalog smoke test', error.message);
}

for (const result of results) {
  console.log(`${result.status.padEnd(4)} ${result.name}${result.detail ? ` — ${result.detail}` : ''}`);
}
const failures = results.filter((r) => r.status === 'FAIL');
console.log(`\n${results.length} checks: ${results.length - failures.length} PASS, ${failures.length} FAIL`);
process.exit(failures.length ? 1 : 0);
