import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';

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
  'skills/site-setup-orchestrator/SKILL.md',
  'skills/site-setup-orchestrator/CHANGELOG.md',
  'skills/site-setup-orchestrator/references/adapter-registry.md',
  'skills/site-setup-orchestrator/references/approval-and-evidence.md',
  'skills/site-setup-orchestrator/references/browser-handoff.md',
  'skills/site-setup-orchestrator/references/google-cloud-oauth.md',
  'skills/site-setup-orchestrator/references/github.md',
  'skills/site-setup-orchestrator/references/vercel.md',
  'skills/site-setup-orchestrator/references/search-console-adsense.md',
  'skills/site-setup-orchestrator/references/make.md',
  'skills/site-setup-orchestrator/references/support-email.md',
  'skills/site-setup-orchestrator/references/webhook-contract.md',
  'skills/site-setup-orchestrator/references/verification.md',
  'skills/site-setup-orchestrator/scripts/mcp-preflight.mjs',
  'skills/site-setup-orchestrator/scripts/webhook-verify.mjs',
  'skills/site-setup-orchestrator/scripts/credential-store.ps1',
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
skill.includes(`0.1.0-alpha.9`)
  ? pass('SKILL.md declares current version')
  : fail('SKILL.md declares current version (expected 0.1.0-alpha.9)');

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

// 10. Thin references gained observable exit criteria and a record template
for (const name of [
  'quality-gates.md',
  'failure-recovery.md',
  'incident-response.md',
  'lifecycle-automation.md',
  'monitoring-alerts.md',
  'resilience-backup.md',
  'tool-types.md',
  'accessibility-seo.md',
]) {
  const doc = read(`skills/autonomous-product-founder/references/${name}`);
  /^## Critério de saída\s*$/m.test(doc) && /^## Registro\s*$/m.test(doc)
    ? pass(`${name} has exit criteria and record template`)
    : fail(`${name} has exit criteria and record template`);
}

// 11. Public distribution carries no client-specific identifiers
const clientIds = /565763914|pub-1903855512494155|GTM-WLRH4RGN|macedoartur1250@gmail\.com/;
const withIds = textFiles.filter((file) => clientIds.test(readFileSync(file, 'utf8')));
withIds.length === 0
  ? pass('no client identifiers in public distribution')
  : fail('no client identifiers in public distribution', withIds.join(', '));

// 12. Test documentation matches the released version and origin
const readSrc = (path) => readFileSync(resolve('autonomous-product-founder', path), 'utf8');
for (const doc of [
  'tests/TEST-PLAN.md',
  'tests/TEST-RESULTS.md',
  'tests/KNOWN-ISSUES.md',
  'tests/validate-static.ps1',
]) {
  const text = readSrc(doc);
  !/0\.1\.0-alpha\.[12]/.test(text) && !/appdeploy/i.test(text)
    ? pass(`${doc} has no stale version or origin`)
    : fail(`${doc} has no stale version or origin`);
}
for (const doc of ['tests/TEST-PLAN.md', 'tests/TEST-RESULTS.md']) {
  readSrc(doc).includes('0.1.0-alpha.9')
    ? pass(`${doc} covers alpha.9`)
    : fail(`${doc} covers alpha.9`);
}

// 13. Every public surface agrees on alpha.9
const TARGET = '0.1.0-alpha.9';
tool.version === TARGET && entry.version === TARGET && skill.includes(TARGET)
  ? pass('catalog, index and SKILL.md agree on alpha.9')
  : fail('catalog, index and SKILL.md agree on alpha.9', `${tool.version}/${entry.version}`);
read('README.md').includes(TARGET) && indexHtml.includes(TARGET)
  ? pass('README and homepage agree on alpha.9')
  : fail('README and homepage agree on alpha.9');
for (const file of ['references/skill-router-by-area.md', 'references/platform-install.md']) {
  entry.files.includes(file)
    ? pass(`skills/index.json lists ${file}`)
    : fail(`skills/index.json lists ${file}`);
}
['OpenCode', 'Claude Code', 'Cursor', 'Codex', 'GitHub Copilot'].every((h) =>
  tool.ecosystem.includes(h))
  ? pass('catalog declares all five hosts')
  : fail('catalog declares all five hosts', tool.ecosystem.join(', '));
tool.license && tool.permissions
  ? pass('catalog entry has license and permissions')
  : fail('catalog entry has license and permissions');
tool.tests.static === '24 PASS, 0 FAIL, 0 WARN'
  ? fail('catalog static test result is stale')
  : pass('catalog static test result was refreshed');

// 14. Source, published and installed copies are byte-identical
const copyDirs = [
  resolve('autonomous-product-founder'),
  resolve('public/skills/autonomous-product-founder'),
  resolve('skills/autonomous-product-founder'),
];
const refs = readdirSync(join(copyDirs[0], 'references'))
  .filter((f) => f.endsWith('.md'))
  .map((f) => `references/${f}`);
const mismatches = [];
for (const rel of ['SKILL.md', ...refs]) {
  const hashes = copyDirs.map((dir) => {
    const path = join(dir, rel);
    return existsSync(path)
      ? createHash('sha256').update(readFileSync(path)).digest('hex')
      : 'MISSING';
  });
  if (new Set(hashes).size !== 1) mismatches.push(rel);
}
mismatches.length === 0
  ? pass('all three skill copies are byte-identical')
  : fail('all three skill copies are byte-identical', mismatches.join(', '));

// 15. site-setup-orchestrator package contract
const setupSkillPath = join(root, 'skills/site-setup-orchestrator/SKILL.md');
const skillSetup = existsSync(setupSkillPath) ? readFileSync(setupSkillPath, 'utf8') : '';
for (const marker of [
  'MCP primeiro',
  'handoff',
  'n/d',
  'SITE.adsEnabled',
  'dry-run',
  'untrusted',
  'reuse-before-create',
  'secondary account',
]) {
  skillSetup.includes(marker)
    ? pass(`site-setup SKILL.md contains: ${marker}`)
    : fail(`site-setup SKILL.md missing: ${marker}`);
}
const SETUP_TARGET = '0.1.0-alpha.1';
const setupTool = tools.tools?.find((t) => t.id === 'site-setup-orchestrator');
const setupEntry = index.skills?.find((s) => s.name === 'site-setup-orchestrator');
setupTool?.version === SETUP_TARGET &&
setupEntry?.version === SETUP_TARGET &&
skillSetup.includes(SETUP_TARGET)
  ? pass(`site-setup-orchestrator surfaces agree on ${SETUP_TARGET}`)
  : fail(
      `site-setup-orchestrator surfaces agree on ${SETUP_TARGET}`,
      `catalog=${setupTool?.version} index=${setupEntry?.version} skill=${skillSetup.includes(SETUP_TARGET)}`,
    );

// 15b. Make account-inventory contract (reuse, secondary accounts, credentials on Make's page)
const makeRefPath = join(root, 'skills/site-setup-orchestrator/references/make.md');
const makeRef = existsSync(makeRefPath) ? readFileSync(makeRefPath, 'utf8') : '';
for (const marker of [
  'reuse-before-create',
  'custom_app_connection_list',
  'connection_create',
  'connection_get',
  'secondary account',
  'As credenciais são digitadas na página do Make, não no chat.',
]) {
  makeRef.includes(marker)
    ? pass(`references/make.md contains: ${marker}`)
    : fail(`references/make.md missing: ${marker}`);
}

// 15c. Local scripts: safe preflight, dry-run webhook, DPAPI credential store
const readScript = (path) => {
  const full = join(root, path);
  return existsSync(full) ? readFileSync(full, 'utf8') : '';
};
const preflightScript = readScript('skills/site-setup-orchestrator/scripts/mcp-preflight.mjs');
const webhookScript = readScript('skills/site-setup-orchestrator/scripts/webhook-verify.mjs');
const credentialScript = readScript('skills/site-setup-orchestrator/scripts/credential-store.ps1');

preflightScript.includes('opencode mcp list')
  ? pass('mcp-preflight.mjs runs opencode mcp list')
  : fail('mcp-preflight.mjs runs opencode mcp list');

for (const marker of ['sent:false', '--dry-run', 'SIGNATURE_FORMAT', 'n/d']) {
  webhookScript.includes(marker)
    ? pass(`webhook-verify.mjs contains: ${marker}`)
    : fail(`webhook-verify.mjs missing: ${marker}`);
}

credentialScript.includes('Read-Host -AsSecureString')
  ? pass('credential-store.ps1 reads credentials as a secure string')
  : fail('credential-store.ps1 reads credentials as a secure string');
/param\s*\([^)]*\bPassword\b/is.test(credentialScript)
  ? fail('credential-store.ps1 has no Password parameter')
  : pass('credential-store.ps1 has no Password parameter');

for (const result of results) {
  console.log(`${result.status.padEnd(4)} ${result.name}${result.detail ? ` — ${result.detail}` : ''}`);
}
const failures = results.filter((r) => r.status === 'FAIL');
const warnings = results.filter((r) => r.status === 'WARN');
console.log(`\n${results.length} checks: ${results.length - failures.length - warnings.length} PASS, ${failures.length} FAIL, ${warnings.length} WARN`);
process.exit(failures.length ? 1 : 0);
