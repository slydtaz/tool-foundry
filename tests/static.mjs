import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';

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
  'skills/site-setup-orchestrator/references/bitwarden.md',
  'skills/site-setup-orchestrator/scripts/bitwarden-vault.ps1',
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
    else if (/\.(html|md|json|mjs|ps1)$/.test(name)) textFiles.push(full);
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
const clientIds = /\b\d{9,}\b|\bpub-\d{10,}\b|\bGTM-[A-Z0-9]{6,}\b|[A-Z0-9._%+-]+@(?:gmail|outlook|hotmail|yahoo|live|icloud)\.[A-Za-z]{2,}/i;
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
  'Identidade de produto',
  'conta Vercel',
  'Bitwarden',
  'senha nunca no modelo',
  'Hobby gratuito',
]) {
  skillSetup.includes(marker)
    ? pass(`site-setup SKILL.md contains: ${marker}`)
    : fail(`site-setup SKILL.md missing: ${marker}`);
}
const SETUP_TARGET = '0.2.0-alpha.1';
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

for (const marker of ['sent: false', '--dry-run', 'SIGNATURE_FORMAT', 'n/d']) {
  webhookScript.includes(marker)
    ? pass(`webhook-verify.mjs contains: ${marker}`)
    : fail(`webhook-verify.mjs missing: ${marker}`);
}

credentialScript.includes('Read-Host -AsSecureString')
  ? pass('credential-store.ps1 reads credentials as a secure string')
  : fail('credential-store.ps1 reads credentials as a secure string');
!/\bPassword\b/i.test(credentialScript)
  ? pass('credential-store.ps1 has no Password parameter')
  : fail('credential-store.ps1 has no Password parameter');

// 15d. Durable invariants from the Task 7 review findings.
const setupRef = (name) => readScript(`skills/site-setup-orchestrator/references/${name}`);
const approvalDoc = setupRef('approval-and-evidence.md');
const verificationDoc = setupRef('verification.md');
const webhookRef = setupRef('webhook-contract.md');
const supportRef = setupRef('support-email.md');
const makeDoc15d = setupRef('make.md');
const registryRef = setupRef('adapter-registry.md');
const deploymentDoc = readFileSync(resolve('DEPLOYMENT.md'), 'utf8');
const staticSource = readFileSync(resolve('tests/static.mjs'), 'utf8');
const assertText = (name, text, pattern) => {
  pattern.test(text) ? pass(name) : fail(name);
};

for (const prefix of ['AKIA', 'ASIA', 'sk_', 'pk_', 'ya29.']) {
  preflightScript.includes(prefix.replace('.', '\\.')) || preflightScript.includes(prefix)
    ? pass(`mcp-preflight.mjs denies token prefix: ${prefix}`)
    : fail(`mcp-preflight.mjs denies token prefix: ${prefix}`);
}
preflightScript.includes('{16,}')
  ? pass('mcp-preflight.mjs uses the opaque-token threshold of 16')
  : fail('mcp-preflight.mjs uses the opaque-token threshold of 16');
const negIdx = preflightScript.indexOf('not\\s+(?:connected');
const exactIdx = preflightScript.indexOf('exact.has(text)');
negIdx >= 0 && preflightScript.includes('no\\s+(?:connection') && exactIdx > negIdx
  ? pass('mcp-preflight.mjs negates status before positive branches')
  : fail('mcp-preflight.mjs negates status before positive branches');
const failedBranch = preflightScript.split(/\r?\n/).find((line) => line.includes('not\\s+(?:connected')) ?? '';
const negatedStatus = failedBranch.match(/not\\s\+\(\?:([^)]+)\)/)?.[1] ?? '';
const negatedTokens = new Set(negatedStatus.split('|'));
const loosePositiveIdx = preflightScript.indexOf('|\\bok\\b');
negatedTokens.has('ok') && negatedTokens.has('working') &&
  negIdx >= 0 && negIdx < loosePositiveIdx && exactIdx > negIdx
  ? pass('mcp-preflight.mjs negates ok and working before the loose positive branch')
  : fail('mcp-preflight.mjs negates ok and working before the loose positive branch');
preflightScript.includes("state: 'blocked'") && preflightScript.includes('reason:') &&
  /exit code 2/.test(skillSetup)
  ? pass('preflight blocked state and exit code are explicit')
  : fail('preflight blocked state and exit code are explicit');

const precedence = '`blocked` → `não executado` → `n/d` → `done`';
for (const [name, text] of [['SKILL.md', skillSetup], ['approval-and-evidence.md', approvalDoc], ['verification.md', verificationDoc]]) {
  text.includes(precedence) && /done.*(?:pendente|proibido)/i.test(text)
    ? pass(`${name} defines aggregate precedence and forbids aggregate done`)
    : fail(`${name} defines aggregate precedence and forbids aggregate done`);
}
/nomes de secrets em workflows via MCP `github`/.test(skillSetup) &&
  /presença\/valor via `handoff`/.test(skillSetup) && /`n\/d` no MCP/.test(skillSetup)
  ? pass('GitHub secrets wording matches the read-only MCP')
  : fail('GitHub secrets wording matches the read-only MCP');

const dryIdx = webhookScript.indexOf('if (dryRun)');
const secretIdx = webhookScript.indexOf('const secret = process.env.WEBHOOK_SECRET');
dryIdx >= 0 && dryIdx < secretIdx && /sem\s+`WEBHOOK_SECRET`/.test(skillSetup) &&
  /sem\s+`WEBHOOK_SECRET`/.test(webhookRef)
  ? pass('dry-run contract allows no secret and is documented')
  : fail('dry-run contract allows no secret and is documented');
webhookRef.includes('WEBHOOK_SECRET') && supportRef.includes('WEBHOOK_SECRET') &&
  /sem imprimir/.test(supportRef)
  ? pass('DPAPI to WEBHOOK_SECRET bridge is documented without printing')
  : fail('DPAPI to WEBHOOK_SECRET bridge is documented without printing');
webhookScript.includes("target.protocol !== 'https:'") &&
  webhookScript.includes("target.hostname === 'localhost'") &&
  webhookScript.includes("target.hostname === '127.0.0.1'")
  ? pass('real send requires HTTPS except localhost')
  : fail('real send requires HTTPS except localhost');
credentialScript.includes('[System.IO.FileMode]::CreateNew') &&
  credentialScript.includes('[System.IO.FileShare]::None') &&
  credentialScript.indexOf('::CreateNew') < credentialScript.indexOf('$stream.Write')
  ? pass('DPAPI file is ACL-protected before the first write')
  : fail('DPAPI file is ACL-protected before the first write');
/Observação de\s+diagnóstico/.test(makeDoc15d) && makeDoc15d.includes('2026-11-27') &&
  !/Medição real/.test(makeDoc15d)
  ? pass('Make discrepancy is labelled as a dated diagnostic observation')
  : fail('Make discrepancy is labelled as a dated diagnostic observation');

const vercelRows = registryRef.split(/\r?\n/).filter((line) =>
  /^\| Vercel \| (?:deploy de preview ou produção|promover para produção)/.test(line));
vercelRows.length === 2 && vercelRows.every((line) => {
  const cells = line.split('|');
  return !/CLI `vercel/.test(cells[3]) && /CLI local com aprovação/.test(cells[4]);
})
  ? pass('Vercel CLI is fallback only, not an MCP capability')
  : fail('Vercel CLI is fallback only, not an MCP capability');
/não contém\s+`skills\/site-setup-orchestrator`/.test(deploymentDoc)
  ? pass('DEPLOYMENT.md qualifies the local skills precedence')
  : fail('DEPLOYMENT.md qualifies the local skills precedence');
/static.*PASS.*0 FAIL.*SITE-SETUP-RESULTS\.md/is.test(JSON.stringify(tools.tools?.find((t) => t.id === 'site-setup-orchestrator')?.tests)) &&
  /"functional":"não executado"/.test(JSON.stringify(tools))
  ? pass('catalog static result is verified with an evidence path')
  : fail('catalog static result is verified with an evidence path');
/pub-\\d\{10,\}/.test(staticSource) && /GTM-\[A-Z0-9\]\{6,\}/.test(staticSource) &&
  /\\d\{9,\}/.test(staticSource) && /gmail\|outlook/.test(staticSource)
  ? pass('test source uses structural identifier patterns only')
  : fail('test source uses structural identifier patterns only');

// 15e. Product identity, Vercel transfer gates and Bitwarden secret boundary
const bitwardenRef = setupRef('bitwarden.md');
const vercelRef15e = setupRef('vercel.md');
const supportRef15e = setupRef('support-email.md');
const registryRef15e = setupRef('adapter-registry.md');
const vaultScript = readScript('skills/site-setup-orchestrator/scripts/bitwarden-vault.ps1');

for (const marker of [
  'BW_SESSION',
  'create_item',
  'unlock',
  'senha nunca no modelo',
  'reuse-before-create',
  'dry-run',
]) {
  bitwardenRef.includes(marker)
    ? pass(`references/bitwarden.md contains: ${marker}`)
    : fail(`references/bitwarden.md missing: ${marker}`);
}

for (const marker of [
  'Identidade de produto',
  'Hobby gratuito',
  'reuse-before-create',
  'authorize_team_access',
  'accept_project_transfer_request',
  'blocked',
]) {
  vercelRef15e.includes(marker)
    ? pass(`references/vercel.md contains: ${marker}`)
    : fail(`references/vercel.md missing: ${marker}`);
}

supportRef15e.includes('conta Vercel') && supportRef15e.includes('reuse-before-create')
  ? pass('support-email.md reuses the identity for Vercel')
  : fail('support-email.md reuses the identity for Vercel');

registryRef15e.includes('bitwarden')
  ? pass('adapter-registry.md includes bitwarden adapter')
  : fail('adapter-registry.md includes bitwarden adapter');

const servedTree = readdirSync(root, { recursive: true })
  .filter((f) => /\.(?:md|json|mjs|ps1|html)$/.test(f))
  .map((f) => readFileSync(join(root, f), 'utf8'));
servedTree.length > 0 && servedTree.every((text) =>
  !/\bBW_SESSION\s*=/.test(text) && !/process\.env\.BW_SESSION/.test(text))
  ? pass('no served file assigns or reads BW_SESSION from process.env')
  : fail('no served file assigns or reads BW_SESSION from process.env');

!/\$Password\b|\bpasswordArg\b/i.test(vaultScript) &&
  vaultScript.includes('[System.Security.Cryptography.RandomNumberGenerator]') &&
  vaultScript.includes('$env:BW_SESSION')
  ? pass('bitwarden-vault.ps1 generates locally and has no password parameter')
  : fail('bitwarden-vault.ps1 generates locally and has no password parameter');

const catalogStatic = JSON.stringify(tools.tools?.find((t) => t.id === 'site-setup-orchestrator')?.tests?.static);
!/(\d+)\/\1 PASS/.test(catalogStatic)
  ? pass('catalog does not advertise a stale static check count')
  : fail('catalog does not advertise a stale static check count');

const firstCreateVercel = vercelRef15e.indexOf('create_');
vercelRef15e.indexOf('reuse-before-create') > -1 &&
  firstCreateVercel > -1 && vercelRef15e.indexOf('reuse-before-create') < firstCreateVercel
  ? pass('vercel.md states reuse-before-create before the first create_ call')
  : fail('vercel.md states reuse-before-create before the first create_ call');

/reuse-before-create[^\n]*create_project|create_project[^\n]*reuse-before-create|reutilizar se o mesmo repo já existir/i
  .test(vercelRef15e)
  ? pass('vercel.md applies reuse-before-create to create_project')
  : fail('vercel.md applies reuse-before-create to create_project');

const firstCreateBitwarden = bitwardenRef.indexOf('create_');
bitwardenRef.indexOf('reuse-before-create') > -1 &&
  firstCreateBitwarden > -1 && bitwardenRef.indexOf('reuse-before-create') < firstCreateBitwarden
  ? pass('bitwarden.md states reuse-before-create before the first create_ call')
  : fail('bitwarden.md states reuse-before-create before the first create_ call');

const bitwardenFolderSection = bitwardenRef.slice(
  bitwardenRef.indexOf('## reuse-before-create'),
  bitwardenRef.indexOf('## Gravação de item'),
);
/Sub products Online accounts\/<produto>/.test(bitwardenFolderSection) &&
  /bw list folders/.test(bitwardenFolderSection) &&
  /reutilizar/i.test(bitwardenFolderSection) &&
  /blocked/i.test(bitwardenFolderSection)
  ? pass('bitwarden.md checks product subfolder before create_folder')
  : fail('bitwarden.md checks product subfolder before create_folder');

const skillRef15e = readScript('skills/site-setup-orchestrator/SKILL.md');
!/`-DryRun`/.test(skillRef15e) && /`-Commit`/.test(skillRef15e)
  ? pass('SKILL.md describes dry-run as the default with -Commit')
  : fail('SKILL.md describes dry-run as the default with -Commit');

/Sub products Online accounts\/<produto>/.test(skillRef15e) &&
  /conferir|listar/i.test(skillRef15e)
  ? pass('SKILL.md requires checking the product subfolder before creating it')
  : fail('SKILL.md requires checking the product subfolder before creating it');

// Comportamento real do script: bw é substituído por uma função local que nunca
// imprime o segredo. Node recebe apenas booleanos e contadores, nunca o valor.
const vaultPath = join(root, 'skills/site-setup-orchestrator/scripts/bitwarden-vault.ps1')
  .replace(/'/g, "''");

function runVaultProbe({ folderJson, itemJson, listFail = false, commit = false }) {
  const invocation = `Set-SiteSetupBitwardenCredential -Title 'Probe' -Username 'probe@example.com' -Url 'https://example.com' -Folder 'ProbeFolder' -Generate${commit ? ' -Commit' : ''}`;
  const script = [
    '$ErrorActionPreference = \'Stop\'',
    `$script:listFail = $${listFail}`,
    `$script:folderPayload = '${folderJson}'`,
    `$script:itemPayload = '${itemJson}'`,
    '$script:createCalls = 0',
    '$script:createArgs = @()',
    '$script:createStdin = \'\'',
    'function bw {',
    '  $stdinText = ($input | Out-String).Trim()',
    '  $BwArgs = $args',
    '  $global:LASTEXITCODE = 0',
    '  if ($BwArgs.Count -gt 0 -and $BwArgs[0] -eq \'list\') {',
    '    if ($script:listFail) { $global:LASTEXITCODE = 1; return }',
    '    if ($BwArgs.Count -gt 1 -and $BwArgs[1] -eq \'folders\') { $script:folderPayload; return }',
    '    if ($BwArgs.Count -gt 1 -and $BwArgs[1] -eq \'items\') { $script:itemPayload; return }',
    '  }',
    '  if ($BwArgs.Count -gt 1 -and $BwArgs[0] -eq \'create\' -and $BwArgs[1] -eq \'item\') {',
    '    $script:createCalls++',
    '    $script:createArgs = $BwArgs',
    '    $script:createStdin = $stdinText',
    '    \'{"id":"new-item"}\'',
    '    return',
    '  }',
    '  if ($BwArgs.Count -gt 1 -and $BwArgs[0] -eq \'create\' -and $BwArgs[1] -eq \'folder\') {',
    '    $script:createCalls++',
    '    \'{"id":"new-folder"}\'',
    '    return',
    '  }',
    '}',
    '$env:BW_SESSION = \'local-probe-session\'',
    `. '${vaultPath}'`,
    `$captured = try { (& { ${invocation} } 2>&1 | Out-String).Trim() } catch { 'THROW: ' + $_.Exception.Message }`,
    '$script:plainLeak = $false',
    '$script:encodedLeak = $false',
    'if ($script:createStdin.Length -gt 0) {',
    '  try {',
    '    $decoded = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($script:createStdin)) | ConvertFrom-Json',
    '    $script:plainLeak = $captured.Contains($decoded.login.password)',
    '    $script:encodedLeak = $captured.Contains($script:createStdin)',
    '  } catch { $script:plainLeak = $true }',
    '}',
    'Write-Output "CALLS=$($script:createCalls)"',
    'Write-Output "ARGC=$($script:createArgs.Count)"',
    'Write-Output "STDIN=$($script:createStdin.Length)"',
    `Write-Output "LEAK=$($script:plainLeak -or $script:encodedLeak)"`,
    'Write-Output "RESULT=$($captured.Replace(\"`r\", \' \').Replace(\"`n\", \' \'))"',
  ].join('\n');
  const proc = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', script], {
    encoding: 'utf8',
    timeout: 120000,
  });
  const probe = {};
  for (const line of (proc.stdout || '').split(/\r?\n/)) {
    const at = line.indexOf('=');
    if (at > 0 && /^[A-Z]+=/.test(line)) probe[line.slice(0, at)] = line.slice(at + 1);
  }
  probe.EXIT = String(proc.status);
  return probe;
}

const empty = { folderJson: '[]', itemJson: '[]' };
const dryRunProbe = runVaultProbe(empty);
dryRunProbe.EXIT === '0' && dryRunProbe.CALLS === '0' && /dry-run/i.test(dryRunProbe.RESULT || '')
  ? pass('no bw write when -Commit is omitted')
  : fail('no bw write when -Commit is omitted');

const commitProbe = runVaultProbe({ ...empty, commit: true });
commitProbe.EXIT === '0' && commitProbe.CALLS === '2' && commitProbe.ARGC === '2' &&
  Number(commitProbe.STDIN) > 0 && /^false$/i.test(commitProbe.LEAK || '') &&
  /presente/i.test(commitProbe.RESULT || '')
  ? pass('commit sends the payload through stdin, never argv or stdout')
  : fail('commit sends the payload through stdin, never argv or stdout', `CALLS=${commitProbe.CALLS} ARGC=${commitProbe.ARGC} STDIN=${commitProbe.STDIN} LEAK=${commitProbe.LEAK}`);

const listFailProbe = runVaultProbe({ ...empty, listFail: true, commit: true });
listFailProbe.EXIT === '0' && listFailProbe.CALLS === '0' &&
  /THROW:.*Falha ao consultar/i.test(listFailProbe.RESULT || '')
  ? pass('failed vault query fails closed before any create')
  : fail('failed vault query fails closed before any create');

const reuseProbe = runVaultProbe({
  folderJson: '[{"id":"folder-probe","name":"ProbeFolder"}]',
  itemJson: '[{"id":"item-probe","name":"Probe","folderId":"folder-probe"}]',
  commit: true,
});
reuseProbe.EXIT === '0' && reuseProbe.CALLS === '0' && /existia/i.test(reuseProbe.RESULT || '')
  ? pass('existing folder and item are reused on commit')
  : fail('existing folder and item are reused on commit');

for (const result of results) {
  console.log(`${result.status.padEnd(4)} ${result.name}${result.detail ? ` — ${result.detail}` : ''}`);
}
const failures = results.filter((r) => r.status === 'FAIL');
const warnings = results.filter((r) => r.status === 'WARN');
console.log(`\n${results.length} checks: ${results.length - failures.length - warnings.length} PASS, ${failures.length} FAIL, ${warnings.length} WARN`);
process.exit(failures.length ? 1 : 0);
