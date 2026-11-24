import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';

const root = resolve('dist');
const results = [];
const pass = (name, detail = '') => results.push({ status: 'PASS', name, detail });
const fail = (name, detail = '') => results.push({ status: 'FAIL', name, detail });
const warn = (name, detail = '') => results.push({ status: 'WARN', name, detail });

function read(path) {
  return readFileSync(join(root, path), 'utf8');
}

// 1. Required files
for (const file of [
  'index.html',
  'install.html',
  'README.md',
  'catalog/tools.json',
  'skills/index.json',
  'skills/autonomous-product-founder/SKILL.md',
  'skills/autonomous-product-founder/references/quality-gates.md',
  'skills/service-hub-connector/SKILL.md',
  'skills/autonomous-product-founder/references/failure-recovery.md',
  'skills/autonomous-product-founder/references/tool-types.md',
  'skills/autonomous-product-founder/references/founder-motive-audit.md',
  'skills/autonomous-product-founder/references/tool-efficiency.md',
  'skills/autonomous-product-founder/references/real-data-ingestion.md',
  'skills/autonomous-product-founder/references/adaptive-decisioning.md',
  'skills/autonomous-product-founder/references/skill-router-by-area.md',
  'skills/autonomous-product-founder/references/platform-install.md',
  'schemas/tool-entry.schema.json',
  'prompts/tool-builder-lifecycle.md',
  'templates/repository-layout.md',
  'templates/integration-request.md',
]) {
  existsSync(join(root, file)) ? pass(`file exists: ${file}`) : fail(`file missing: ${file}`);
}

// 1b. The public test command must propagate failures (no silent green)
const packageJson = JSON.parse(readFileSync(resolve('package.json'), 'utf8'));
const staticScript = packageJson.scripts?.['test:static'] ?? '';
staticScript === 'node tests/static.mjs'
  ? pass('test:static propagates failures')
  : fail('test:static propagates failures', JSON.stringify(staticScript));

// 2. JSON parses
for (const file of ['catalog/tools.json', 'skills/index.json', 'schemas/tool-entry.schema.json']) {
  try {
    JSON.parse(read(file));
    pass(`valid JSON: ${file}`);
  } catch (error) {
    fail(`invalid JSON: ${file}`, error.message);
  }
}

// 3. Skill frontmatter
const skill = read('skills/autonomous-product-founder/SKILL.md');
const lines = skill.split(/\r?\n/);
if (lines[0].trim() === '---') pass('SKILL.md starts with frontmatter');
else fail('SKILL.md starts with frontmatter', `first line: ${JSON.stringify(lines[0])}`);
const closing = lines.indexOf('---', 1);
if (closing > 0) pass('SKILL.md frontmatter closes');
else fail('SKILL.md frontmatter closes');
const frontmatter = lines.slice(1, closing).join('\n');
if (/^name:\s*autonomous-product-founder/m.test(frontmatter)) pass('SKILL.md frontmatter has name');
else fail('SKILL.md frontmatter has name');
if (/^description:\s*\S/m.test(frontmatter)) pass('SKILL.md frontmatter has description');
else fail('SKILL.md frontmatter has description');
if (/opencode\/autoinvoke:\s*true/.test(frontmatter)) pass('SKILL.md enables autoinvoke');
else warn('SKILL.md enables autoinvoke');

// 3b. New anti-cliché and efficiency gates
for (const marker of [
  'Founder motive audit',
  'Checkpoint obrigatório: categoria saturada',
  'Eficiência de ferramentas',
  'Verificação operacional',
  'Adaptive decisioning',
  'Inventário de dados reais',
]) {
  skill.includes(marker)
    ? pass(`SKILL.md contains: ${marker}`)
    : fail(`SKILL.md missing: ${marker}`);
}

// 3c. Router, portability and no stale phase labels
for (const marker of [
  'Router de skills por área',
  'Ferramentas gratuitas de leitura',
  'Instalação por plataforma',
]) {
  skill.includes(marker)
    ? pass(`SKILL.md contains: ${marker}`)
    : fail(`SKILL.md missing: ${marker}`);
}
for (const stale of ['Fase 4.3', 'Fase 5.2', 'avisos,canonical']) {
  skill.includes(stale)
    ? fail(`SKILL.md still contains stale text: ${stale}`)
    : pass(`SKILL.md free of stale text: ${stale}`);
}
const platformPath = join(root, 'skills/autonomous-product-founder/references/platform-install.md');
const platformDoc = existsSync(platformPath) ? readFileSync(platformPath, 'utf8') : '';
platformDoc.includes('github-copilot')
  ? pass('platform guide uses valid copilot agent id')
  : fail('platform guide uses valid copilot agent id');
const inventedCheck = /^\s*npx skills check\s*$/m.test(platformDoc);
!inventedCheck && /não existe/i.test(platformDoc)
  ? pass('platform guide warns that skills check does not exist')
  : fail('platform guide warns that skills check does not exist');
!platformDoc.includes('-a copilot')
  ? pass('platform guide rejects invalid -a copilot')
  : fail('platform guide rejects invalid -a copilot');

// 4. Versions agree
const tools = JSON.parse(read('catalog/tools.json'));
const index = JSON.parse(read('skills/index.json'));
const tool = tools.tools?.[0];
const entry = index.skills?.[0];
const version = tool?.version;
version === entry?.version
  ? pass('catalog and index versions agree', version)
  : fail('catalog and index versions agree', `${version} != ${entry?.version}`);
skill.includes(`0.1.0-alpha.8`)
  ? pass('SKILL.md declares current version')
  : fail('SKILL.md declares current version (expected 0.1.0-alpha.8)');

// 5. No legacy origin
const textFiles = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full);
    else if (/\.(html|md|json)$/.test(name)) textFiles.push(full);
  }
}
walk(root);
const legacy = textFiles.filter((file) => /appdeploy\.ai/i.test(readFileSync(file, 'utf8')));
legacy.length === 0
  ? pass('no AppDeploy references in dist')
  : fail('no AppDeploy references in dist', legacy.join(', '));

// 6. Local links resolve
const htmlFiles = ['index.html', 'install.html'];
let broken = [];
for (const htmlFile of htmlFiles) {
  const html = read(htmlFile).replace(/<script[\s\S]*?<\/script>/gi, '');
  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  for (const href of hrefs) {
    if (/^(https?:|#|mailto:)/.test(href)) continue;
    const clean = href.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = clean.startsWith('/') ? clean.slice(1) : join(dirname(htmlFile), clean);
    const resolved = join(root, target);
    if (!existsSync(resolved) && !existsSync(join(resolved, 'index.html'))) {
      broken.push(`${htmlFile} -> ${href}`);
    }
  }
}
broken.length === 0 ? pass('all local links resolve') : fail('all local links resolve', broken.join('; '));

// 7. Catalog URLs point at Vercel
const installHtml = read('install.html');
installHtml.includes('https://tool-foundry-seven.vercel.app/skills/')
  ? pass('install guide uses the Vercel catalog URL')
  : fail('install guide uses the Vercel catalog URL');

// 8. References directory
const refsDir = join(root, 'skills/autonomous-product-founder/references');
if (existsSync(refsDir)) {
  const refFiles = readdirSync(refsDir).filter(f => f.endsWith('.md'));
  refFiles.length >= 23
    ? pass('references directory has ' + refFiles.length + ' files')
    : fail('references directory has ' + refFiles.length + ' files (expected >= 23)');
} else {
  fail('references directory missing');
}

// 9. Registry script intact
const indexHtml = read('index.html');
indexHtml.includes("fetch(registryUrl)") && indexHtml.includes('/catalog/tools.json')
  ? pass('homepage registry loader intact')
  : fail('homepage registry loader intact');

for (const result of results) {
  console.log(`${result.status.padEnd(4)} ${result.name}${result.detail ? ` — ${result.detail}` : ''}`);
}
const failures = results.filter((r) => r.status === 'FAIL');
const warnings = results.filter((r) => r.status === 'WARN');
console.log(`\n${results.length} checks: ${results.length - failures.length - warnings.length} PASS, ${failures.length} FAIL, ${warnings.length} WARN`);
process.exit(failures.length ? 1 : 0);
