import { readFileSync, existsSync, readdirSync, statSync, mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';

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
  'skills/site-setup-orchestrator/scripts/bitwarden-list.ps1',
  'skills/site-setup-orchestrator/scripts/bitwarden-ensure-folders.ps1',
  'skills/site-setup-orchestrator/scripts/agent-command-runner.ps1',
  'skills/site-setup-orchestrator/scripts/bitwarden-session.ps1',
  'skills/site-setup-orchestrator/scripts/site-kit-lib.mjs',
  'skills/site-setup-orchestrator/scripts/site-inventory.mjs',
  'skills/site-setup-orchestrator/scripts/site-plan.mjs',
  'skills/site-setup-orchestrator/scripts/site-verify.mjs',
  'skills/site-setup-orchestrator/scripts/site-ledger.mjs',
]) {
  existsSync(join(root, file)) ? pass(`file exists: ${file}`) : fail(`file missing: ${file}`);
}
existsSync(resolve('scripts/release-check.mjs'))
  ? pass('file exists: scripts/release-check.mjs')
  : fail('file missing: scripts/release-check.mjs');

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
const SETUP_TARGET = '0.2.0';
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

// 15f. Comando local de listagem: prompt visível, UTF-8 e nenhum token exposto.
const listScript = readScript('skills/site-setup-orchestrator/scripts/bitwarden-list.ps1');
const unlockLine = listScript.split(/\r?\n/).find((line) => line.includes('bw unlock --raw')) ?? '';
!unlockLine.includes('2>$null') &&
  listScript.includes('Set-Item Env:\\BW_SESSION -Value') &&
  !/\$env:BW_SESSION\s*=/.test(listScript) &&
  !listScript.includes('--session')
  ? pass('bitwarden-list.ps1 keeps the unlock prompt visible and never prints the session')
  : fail('bitwarden-list.ps1 keeps the unlock prompt visible and never prints the session');

listScript.includes('[Console]::OutputEncoding') && listScript.includes('UTF8Encoding') &&
  listScript.includes('[Console]::OutputEncoding = $previousOutputEncoding')
  ? pass('bitwarden-list.ps1 decodes bw output as UTF-8 and restores the console encoding')
  : fail('bitwarden-list.ps1 decodes bw output as UTF-8 and restores the console encoding');

function runListProbe() {
  const listPath = join(root, 'skills/site-setup-orchestrator/scripts/bitwarden-list.ps1')
    .replace(/'/g, "''");
  const script = String.raw`
$ErrorActionPreference = 'Stop'
$probeDir = Join-Path $env:TEMP ('site-setup-probe-list-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $probeDir -Force | Out-Null
$env:SITESETUP_SESSION_CACHE_PATH = Join-Path $probeDir 'session.bin'
$outPath = Join-Path $probeDir 'folders.json'
$statusPath = Join-Path $probeDir 'status.txt'
function bw {
  $bwArgs = $args
  $global:LASTEXITCODE = 0
  if ($bwArgs.Count -ge 2 -and $bwArgs[0] -eq 'unlock' -and $bwArgs[1] -eq '--raw') {
    Write-Error 'PROMPT_VISIBLE' -ErrorAction Continue
    'PROBE_SESSION_TOKEN'
    return
  }
  if ($bwArgs.Count -ge 2 -and $bwArgs[0] -eq 'list' -and $bwArgs[1] -eq 'folders') {
    $payload = @{ name = 'Sub products Online accounts/Laudo Rap' + [char]0x00ED + 'do' } | ConvertTo-Json -Compress
    '[' + $payload + ']'
    return
  }
  $global:LASTEXITCODE = 1
}
Remove-Item Env:\BW_SESSION -ErrorAction SilentlyContinue
$listPath = '${listPath}'
$captured = try { (& { & $listPath -OutputPath $outPath -StatusPath $statusPath } 2>&1 | Out-String).Trim() } catch { 'THROW: ' + $_.Exception.Message }
$jsonText = if (Test-Path $outPath) { [IO.File]::ReadAllText($outPath) } else { '' }
$statusText = if (Test-Path $statusPath) { [IO.File]::ReadAllText($statusPath) } else { '' }
$leak = $captured.Contains('PROBE_SESSION_TOKEN') -or $jsonText.Contains('PROBE_SESSION_TOKEN') -or $statusText.Contains('PROBE_SESSION_TOKEN')
$codes = @()
$count = -1
try {
  $parsed = $jsonText | ConvertFrom-Json
  $count = [int]$parsed.count
  $codes = @(([string]$parsed.names[0]).ToCharArray() | ForEach-Object { [int]$_ })
} catch { $count = -2 }
Write-Output "PROMPT=$($captured.Contains('PROMPT_VISIBLE'))"
Write-Output "AUDIT=$($captured.Contains('AUDIT_OK'))"
Write-Output "LEAK=$leak"
Write-Output "COUNT=$count"
Write-Output "HAS_ACUTE=$($codes -contains 237)"
Write-Output "MOJIBAKE=$($codes -contains 9500)"
Write-Output "THROW=$($captured.StartsWith('THROW:'))"
Remove-Item Env:\SITESETUP_SESSION_CACHE_PATH -ErrorAction SilentlyContinue
Remove-Item $probeDir -Recurse -Force -ErrorAction SilentlyContinue
`;
  const proc = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', script], {
    encoding: 'utf8',
    timeout: 120000,
  });
  const probe = {};
  for (const line of (proc.stdout || '').split(/\r?\n/)) {
    const at = line.indexOf('=');
    if (at > 0 && /^[A-Z_]+=/.test(line)) probe[line.slice(0, at)] = line.slice(at + 1);
  }
  probe.EXIT = String(proc.status);
  return probe;
}

const listProbe = runListProbe();
listProbe.EXIT === '0' && listProbe.PROMPT === 'True' && listProbe.AUDIT === 'True' &&
  listProbe.LEAK === 'False' && listProbe.COUNT === '1' && listProbe.HAS_ACUTE === 'True' &&
  listProbe.MOJIBAKE === 'False' && listProbe.THROW === 'False'
  ? pass('bitwarden-list writes folder names only and keeps the token off every surface')
  : fail('bitwarden-list writes folder names only and keeps the token off every surface', JSON.stringify(listProbe));

// 15g. Subpasta por produto: dry-run, reutilização exata, UTF-8 e falha fechada.
const ensureScript = readScript('skills/site-setup-orchestrator/scripts/bitwarden-ensure-folders.ps1');
ensureScript.includes('Sub products Online accounts') &&
  ensureScript.includes('[StringComparison]::Ordinal') &&
  ensureScript.includes('-Commit') &&
  ensureScript.includes('bw create folder') &&
  !ensureScript.includes('-DryRun')
  ? pass('bitwarden-ensure-folders.ps1 defaults to dry-run and compares paths ordinally')
  : fail('bitwarden-ensure-folders.ps1 defaults to dry-run and compares paths ordinally');

listScript.includes('[switch] $KeepSession') && listScript.includes('$KeepSession')
  ? pass('bitwarden-list.ps1 supports -KeepSession for multi-step callers')
  : fail('bitwarden-list.ps1 supports -KeepSession for multi-step callers');

function runEnsureProbe({ listPayload = '[]', listFail = false, productExpr = "'probe'", commit = false, afterPayload = '[]' } = {}) {
  const ensurePath = join(root, 'skills/site-setup-orchestrator/scripts/bitwarden-ensure-folders.ps1')
    .replace(/'/g, "''");
  const script = String.raw`
$ErrorActionPreference = 'Stop'
$probeDir = Join-Path $env:TEMP ('site-setup-probe-ensure-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $probeDir -Force | Out-Null
$env:SITESETUP_SESSION_CACHE_PATH = Join-Path $probeDir 'session.bin'
$statusPath = Join-Path $probeDir 'status.txt'
$global:probeCreateCalls = 0
$global:probeCreateArgCount = -1
$global:probeCreateStdin = ''
$global:probeListFail = $${listFail ? 'true' : 'false'}
$global:probeListPayload = '${listPayload.replace(/'/g, "''")}'
$global:probeAfterPayload = '${afterPayload.replace(/'/g, "''")}'
function bw {
  $bwArgs = $args
  $global:LASTEXITCODE = 0
  if ($bwArgs.Count -ge 2 -and $bwArgs[0] -eq 'unlock' -and $bwArgs[1] -eq '--raw') {
    'PROBE_SESSION_TOKEN'
    return
  }
  if ($bwArgs.Count -ge 2 -and $bwArgs[0] -eq 'list' -and $bwArgs[1] -eq 'folders') {
    if ($global:probeListFail) { $global:LASTEXITCODE = 1; return }
    if ($global:probeCreateCalls -gt 0) { $global:probeAfterPayload; return }
    $global:probeListPayload; return
  }
  if ($bwArgs.Count -ge 2 -and $bwArgs[0] -eq 'create' -and $bwArgs[1] -eq 'folder') {
    $global:probeCreateStdin = ($input | Out-String).Trim()
    $global:probeCreateCalls++
    $global:probeCreateArgCount = $bwArgs.Count - 2
    '{"id":"probe-folder"}'
    return
  }
  $global:LASTEXITCODE = 1
}
Remove-Item Env:\BW_SESSION -ErrorAction SilentlyContinue
$ensurePath = '${ensurePath}'
$product = ${productExpr}
$commitSwitch = '${commit ? '-Commit' : ''}'
$captured = try {
  if ($commitSwitch -eq '-Commit') { (& { & $ensurePath -Product $product -Commit -StatusPath $statusPath } 2>&1 | Out-String).Trim() }
  else { (& { & $ensurePath -Product $product -StatusPath $statusPath } 2>&1 | Out-String).Trim() }
} catch { 'THROW: ' + $_.Exception.Message }
$statusText = if (Test-Path $statusPath) { [IO.File]::ReadAllText($statusPath) } else { '' }
$rawJson = ''
try { $rawJson = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($global:probeCreateStdin)) } catch {}
$payloadAscii = $rawJson.Length -gt 0 -and @($rawJson.ToCharArray() | Where-Object { [int]$_ -gt 127 }).Count -eq 0
$decoded = ''
try { $decoded = $rawJson | ConvertFrom-Json | ForEach-Object { $_.name } } catch {}
$decodedCodes = @()
if ($decoded) { $decodedCodes = @($decoded.ToCharArray() | ForEach-Object { [int]$_ }) }
$leak = $captured.Contains('PROBE_SESSION_TOKEN') -or $statusText.Contains('PROBE_SESSION_TOKEN') -or $global:probeCreateStdin.Contains('PROBE_SESSION_TOKEN')
Write-Output "CALLS=$($global:probeCreateCalls)"
Write-Output "ARGC=$($global:probeCreateArgCount)"
Write-Output "DRY=$($statusText.Contains('dry-run'))"
Write-Output "REUSE=$($statusText.Contains('já existia'))"
Write-Output "PRESENT=$($statusText.Contains('presente'))"
Write-Output "BLOCKED=$($statusText.Contains('blocked reason=list_failed'))"
Write-Output "HAS_ACUTE=$($decodedCodes -contains 237)"
Write-Output "PAYLOAD_ASCII=$payloadAscii"
Write-Output "LEAK=$leak"
Write-Output "THROW=$($captured.StartsWith('THROW:'))"
Remove-Item Env:\BW_SESSION -ErrorAction SilentlyContinue
Remove-Item Env:\SITESETUP_SESSION_CACHE_PATH -ErrorAction SilentlyContinue
Remove-Item $probeDir -Recurse -Force -ErrorAction SilentlyContinue
`;
  const proc = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', script], {
    encoding: 'utf8',
    timeout: 120000,
  });
  const probe = {};
  for (const line of (proc.stdout || '').split(/\r?\n/)) {
    const at = line.indexOf('=');
    if (at > 0 && /^[A-Z_]+=/.test(line)) probe[line.slice(0, at)] = line.slice(at + 1);
  }
  probe.EXIT = String(proc.status);
  return probe;
}

const ensureDry = runEnsureProbe({ productExpr: "'destrava tech'" });
ensureDry.EXIT === '0' && ensureDry.CALLS === '0' && ensureDry.DRY === 'True' && ensureDry.THROW === 'False'
  ? pass('ensure-folders does not create anything without -Commit')
  : fail('ensure-folders does not create anything without -Commit', JSON.stringify(ensureDry));

const ensureReuse = runEnsureProbe({
  listPayload: '[{"name":"Sub products Online accounts/destrava tech"}]',
  productExpr: "'destrava tech'",
  commit: true,
});
ensureReuse.EXIT === '0' && ensureReuse.CALLS === '0' && ensureReuse.REUSE === 'True' && ensureReuse.THROW === 'False'
  ? pass('ensure-folders reuses the exact existing path')
  : fail('ensure-folders reuses the exact existing path', JSON.stringify(ensureReuse));

const ensureReuseMany = runEnsureProbe({
  listPayload: '[{"name":"games"},{"name":"Sub products Online accounts/destrava tech"},{"name":"socias"}]',
  productExpr: "'destrava tech'",
  commit: true,
});
ensureReuseMany.EXIT === '0' && ensureReuseMany.CALLS === '0' &&
  ensureReuseMany.REUSE === 'True' && ensureReuseMany.THROW === 'False'
  ? pass('ensure-folders reuses the exact path among several folders')
  : fail('ensure-folders reuses the exact path among several folders', JSON.stringify(ensureReuseMany));

const accentedName = 'Sub products Online accounts/Laudo Rap\u00EDdo';
const ensureCreate = runEnsureProbe({
  productExpr: "'Laudo Rap' + [char]0x00ED + 'do'",
  commit: true,
  afterPayload: `[{"name":${JSON.stringify(accentedName)}}]`,
});
ensureCreate.EXIT === '0' && ensureCreate.CALLS === '1' && ensureCreate.ARGC === '0' &&
  ensureCreate.HAS_ACUTE === 'True' && ensureCreate.PAYLOAD_ASCII === 'True' &&
  ensureCreate.PRESENT === 'True' && ensureCreate.LEAK === 'False' && ensureCreate.THROW === 'False'
  ? pass('ensure-folders creates an accented folder through UTF-8 stdin and verifies it')
  : fail('ensure-folders creates an accented folder through UTF-8 stdin and verifies it', JSON.stringify(ensureCreate));

const ensureFail = runEnsureProbe({ productExpr: "'destrava tech'", commit: true, listFail: true });
ensureFail.EXIT === '0' && ensureFail.CALLS === '0' && ensureFail.BLOCKED === 'True' && ensureFail.THROW === 'False'
  ? pass('ensure-folders fails closed when listing fails')
  : fail('ensure-folders fails closed when listing fails', JSON.stringify(ensureFail));

// 15h. Runner local: janela visível, shim .cmd e status sanitizado.
const runnerScript = readScript('skills/site-setup-orchestrator/scripts/agent-command-runner.ps1');
runnerScript.includes('Start-Process') &&
  runnerScript.includes('cmd.exe') &&
  runnerScript.includes('pwsh.exe') &&
  runnerScript.includes('-NoExit') &&
  runnerScript.includes('StatusPath') &&
  !runnerScript.includes('Export-Clixml') &&
  !runnerScript.includes('BW_SESSION =')
  ? pass('agent-command-runner.ps1 uses a visible cmd shim and writes sanitized status')
  : fail('agent-command-runner.ps1 uses a visible cmd shim and writes sanitized status');

function runRunnerProbe({ openUrl = '', argumentExpr = "'PROBE_ARG'" } = {}) {
  const runnerPath = join(root, 'skills/site-setup-orchestrator/scripts/agent-command-runner.ps1')
    .replace(/'/g, "''");
  const script = String.raw`
$ErrorActionPreference = 'Stop'
$global:runnerFilePath = ''
$global:runnerArgText = ''
$global:runnerWindow = ''
function Start-Process {
  param([string]$FilePath, [string[]]$ArgumentList, [string]$WindowStyle, [switch]$PassThru)
  $global:runnerFilePath = $FilePath
  $global:runnerArgText = ($ArgumentList -join ' ')
  $global:runnerWindow = $WindowStyle
  [pscustomobject]@{ Id = 4242 }
}
$probeDir = Join-Path $env:TEMP ('site-setup-probe-runner-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $probeDir -Force | Out-Null
$statusPath = Join-Path $probeDir 'status.txt'
$scriptFile = Join-Path $probeDir 'target.ps1'
[IO.File]::WriteAllText($scriptFile, "'alvo'", (New-Object Text.UTF8Encoding($false)))
$shimDir = Join-Path $env:TEMP 'site-setup-orchestrator'
$before = @(Get-ChildItem $shimDir -Filter 'runner-*.cmd' -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName })
$runnerPath = '${runnerPath}'
$openUrl = '${openUrl}'
$captured = try {
  if ($openUrl) { (& { & $runnerPath -OpenUrl $openUrl -StatusPath $statusPath } 2>&1 | Out-String).Trim() }
  else { (& { & $runnerPath -ScriptPath $scriptFile -ArgumentList @(${argumentExpr}) -StatusPath $statusPath } 2>&1 | Out-String).Trim() }
} catch { 'THROW: ' + $_.Exception.Message }
$statusText = if (Test-Path $statusPath) { [IO.File]::ReadAllText($statusPath) } else { '' }
$after = @(Get-ChildItem $shimDir -Filter 'runner-*.cmd' -ErrorAction SilentlyContinue | ForEach-Object { $_.FullName })
$newShim = @($after | Where-Object { $before -notcontains $_ } | Select-Object -Last 1)
$shimText = if ($newShim.Count -gt 0) { [IO.File]::ReadAllText($newShim[0]) } else { '' }
$leak = $captured.Contains('PROBE_ARG') -or $statusText.Contains('PROBE_ARG') -or
  $captured.Contains('PROBE_SESSION_TOKEN') -or $statusText.Contains('PROBE_SESSION_TOKEN')
Write-Output "FILEPATH=$($global:runnerFilePath)"
Write-Output "WINDOW=$($global:runnerWindow)"
Write-Output "SHIM=$(if ($newShim.Count -gt 0) { 'True' } else { 'False' })"
Write-Output "SHIM_PWSH=$($shimText.Contains('pwsh.exe'))"
Write-Output "SHIM_NOEXIT=$($shimText.Contains('-NoExit'))"
Write-Output "STATUS=$statusText"
Write-Output "LEAK=$leak"
Write-Output "THROW=$($captured.StartsWith('THROW:'))"
Remove-Item $probeDir -Recurse -Force -ErrorAction SilentlyContinue
if ($newShim.Count -gt 0) { Remove-Item $newShim[0] -Force -ErrorAction SilentlyContinue }
`;
  const proc = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', script], {
    encoding: 'utf8',
    timeout: 120000,
  });
  const probe = {};
  for (const line of (proc.stdout || '').split(/\r?\n/)) {
    const at = line.indexOf('=');
    if (at > 0 && /^[A-Z_]+=/.test(line)) probe[line.slice(0, at)] = line.slice(at + 1);
  }
  probe.EXIT = String(proc.status);
  return probe;
}

const runnerVisible = runRunnerProbe();
runnerVisible.EXIT === '0' && runnerVisible.FILEPATH === 'cmd.exe' && runnerVisible.WINDOW === 'Normal' &&
  runnerVisible.SHIM === 'True' && runnerVisible.SHIM_PWSH === 'True' && runnerVisible.SHIM_NOEXIT === 'True' &&
  runnerVisible.STATUS === 'RUNNER_STARTED pid=4242' && runnerVisible.LEAK === 'False' &&
  runnerVisible.THROW === 'False'
  ? pass('runner starts a visible window without echoing arguments or secrets')
  : fail('runner starts a visible window without echoing arguments or secrets', JSON.stringify(runnerVisible));

const runnerBrowser = runRunnerProbe({ openUrl: 'https://vault.bitwarden.com/#/folders' });
runnerBrowser.EXIT === '0' && runnerBrowser.STATUS === 'BROWSER_OPENED url=https://vault.bitwarden.com/#/folders' &&
  runnerBrowser.LEAK === 'False' && runnerBrowser.THROW === 'False'
  ? pass('runner -OpenUrl writes a browser-only status')
  : fail('runner -OpenUrl writes a browser-only status', JSON.stringify(runnerBrowser));

// 15i. Bootstrap na skill, fallback da vault web e manifesto publicado.
const skillDoc = read('skills/site-setup-orchestrator/SKILL.md');
skillDoc.includes('bitwarden-list.ps1') &&
  skillDoc.includes('bitwarden-ensure-folders.ps1') &&
  skillDoc.includes('agent-command-runner.ps1') &&
  skillDoc.toLowerCase().includes('bootstrap') &&
  skillDoc.includes('recriar') &&
  skillDoc.includes('Sub products Online accounts/<produto>') &&
  skillDoc.includes('senha') && skillDoc.includes('nunca no chat')
  ? pass('SKILL.md bootstraps missing command scripts from their contract')
  : fail('SKILL.md bootstraps missing command scripts from their contract');

const bitwardenDoc = read('skills/site-setup-orchestrator/references/bitwarden.md');
bitwardenDoc.includes('bitwarden-list.ps1') &&
  bitwardenDoc.includes('agent-command-runner.ps1') &&
  bitwardenDoc.includes('vault.bitwarden.com/#/folders') &&
  bitwardenDoc.includes('spinner') &&
  bitwardenDoc.includes('blocked')
  ? pass('bitwarden.md documents runner as source of truth and web vault as read-only fallback')
  : fail('bitwarden.md documents runner as source of truth and web vault as read-only fallback');

const skillManifest = JSON.parse(read('skills/index.json'));
const orchestratorEntry = skillManifest.skills.find((s) => s.name === 'site-setup-orchestrator');
['scripts/bitwarden-list.ps1', 'scripts/bitwarden-ensure-folders.ps1',
  'scripts/agent-command-runner.ps1', 'scripts/bitwarden-session.ps1']
  .every((file) => orchestratorEntry?.files?.includes(file))
  ? pass('public skill manifest lists all command scripts')
  : fail('public skill manifest lists all command scripts');

// 15i. Documentação do cache de sessão.
const setupSkillDoc = read('skills/site-setup-orchestrator/SKILL.md');
const changelogDoc = read('skills/site-setup-orchestrator/CHANGELOG.md');
const evidenceDoc = readFileSync(resolve('tests/SITE-SETUP-RESULTS.md'), 'utf8');
const unreleasedDoc = changelogDoc.slice(0, changelogDoc.indexOf('## 0.2.0-alpha.1'));
const releaseDoc = changelogDoc.slice(changelogDoc.indexOf('## 0.2.0 —'), changelogDoc.indexOf('## 0.2.0-alpha.1'));

setupSkillDoc.includes('bitwarden-session.ps1') && /30\s*min/i.test(setupSkillDoc) &&
  setupSkillDoc.includes('-Clear') && /senha mestre nunca/i.test(setupSkillDoc)
  ? pass('SKILL.md documents the session-only cache with TTL and clear')
  : fail('SKILL.md documents the session-only cache with TTL and clear');

bitwardenDoc.includes('bitwarden-session.ps1') && bitwardenDoc.includes('bw lock') &&
  bitwardenDoc.includes('cache') && bitwardenDoc.includes('-Clear')
  ? pass('bitwarden.md documents cache, visible unlock and invalidation')
  : fail('bitwarden.md documents cache, visible unlock and invalidation');

unreleasedDoc.includes('bitwarden-session.ps1')
  ? pass('CHANGELOG Unreleased records the session cache without a version bump')
  : fail('CHANGELOG Unreleased records the session cache without a version bump');

evidenceDoc.includes('\\u00ed') && evidenceDoc.includes('0 FAIL') && evidenceDoc.includes('DPAPI')
  ? pass('evidence records the encoding root cause and the cache result without secrets')
  : fail('evidence records the encoding root cause and the cache result without secrets');

// 15j. Cache de sessão: só token, DPAPI, TTL e limpeza.
const sessionScript = readScript('skills/site-setup-orchestrator/scripts/bitwarden-session.ps1');
const sessionParamMatch = sessionScript.match(/param\s*\(([\s\S]*?)\)\s*\r?\n/);
const sessionParamBlock = sessionParamMatch ? sessionParamMatch[1] : sessionScript;
sessionParamMatch &&
sessionScript.includes('ProtectedData') &&
  sessionScript.includes('CurrentUser') &&
  sessionScript.includes('30') &&
  sessionScript.includes('Set-CachedBitwardenSession') &&
  sessionScript.includes('Get-CachedBitwardenSession') &&
  sessionScript.includes('Clear-CachedBitwardenSession') &&
  sessionScript.includes('-Clear') &&
  !sessionScript.includes('Read-Host') &&
  !/(Password|Senha|Token)/i.test(sessionParamBlock) &&
  !sessionScript.includes('$env:BW_SESSION =') &&
  !sessionScript.includes('--session')
  ? pass('bitwarden-session.ps1 caches only a DPAPI token with no password parameter')
  : fail('bitwarden-session.ps1 caches only a DPAPI token with no password parameter');

listScript.includes('Get-CachedBitwardenSession') &&
  listScript.includes('Set-CachedBitwardenSession') &&
  listScript.includes('Clear-CachedBitwardenSession') &&
  listScript.includes('Set-Item Env:\\BW_SESSION -Value')
  ? pass('bitwarden-list.ps1 reuses and invalidates the cached session')
  : fail('bitwarden-list.ps1 reuses and invalidates the cached session');

function runSessionProbe(integration = false) {
  const helperPath = join(root, 'skills/site-setup-orchestrator/scripts/bitwarden-session.ps1')
    .replace(/'/g, "''");
  const listPath = join(root, 'skills/site-setup-orchestrator/scripts/bitwarden-list.ps1')
    .replace(/'/g, "''");
  const script = String.raw`
$ErrorActionPreference = 'Stop'
$probeDir = Join-Path $env:TEMP ('site-setup-probe-session-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $probeDir -Force | Out-Null
$env:SITESETUP_SESSION_CACHE_PATH = Join-Path $probeDir 'session.bin'
$helper = '${helperPath}'
. $helper
$cachePath = $env:SITESETUP_SESSION_CACHE_PATH
if (-not ${integration ? '$true' : '$false'}) {
  $env:BW_SESSION = 'PROBE_SESSION_TOKEN'
  Set-CachedBitwardenSession
  Remove-Item Env:\BW_SESSION -ErrorAction SilentlyContinue
  $got = Get-CachedBitwardenSession
  $bytes = [IO.File]::ReadAllBytes($cachePath)
  $bytes[0] = $bytes[0] -bxor 1
  [IO.File]::WriteAllBytes($cachePath, $bytes)
  $gotCorrupt = Get-CachedBitwardenSession
  $corruptRemoved = -not (Test-Path $cachePath)
  $env:BW_SESSION = 'PROBE_SESSION_TOKEN'
  Set-CachedBitwardenSession
  Remove-Item Env:\BW_SESSION -ErrorAction SilentlyContinue
  $gotExpired = Get-CachedBitwardenSession -MaxAgeMinutes 0
  $expiredRemoved = -not (Test-Path $cachePath)
  $env:BW_SESSION = 'PROBE_SESSION_TOKEN'
  Set-CachedBitwardenSession
  Remove-Item Env:\BW_SESSION -ErrorAction SilentlyContinue
  $clearText = (& { & $helper -Clear } 2>&1 | Out-String).Trim()
  # $got/$gotCorrupt/$gotExpired são retornos locais esperados, não superfície de vazamento.
  $leak = $clearText.Contains('PROBE_SESSION_TOKEN')
  Write-Output "MATCH=$([string]$got -eq 'PROBE_SESSION_TOKEN')"
  Write-Output "CORRUPT_EMPTY=$([string]::IsNullOrEmpty([string]$gotCorrupt))"
  Write-Output "CORRUPT_REMOVED=$corruptRemoved"
  Write-Output "EXPIRED_EMPTY=$([string]::IsNullOrEmpty([string]$gotExpired))"
  Write-Output "EXPIRED_REMOVED=$expiredRemoved"
  Write-Output "CLEAR=$($clearText.Contains('SESSION_CACHE_CLEARED'))"
  Write-Output "CLEAR_REMOVED=$(-not (Test-Path $cachePath))"
  Write-Output "LEAK=$leak"
}
if (${integration ? '$true' : '$false'}) {
  $global:probeUnlocks = 0
  $global:probeLists = 0
  function bw {
    $bwArgs = $args
    $global:LASTEXITCODE = 0
    if ($bwArgs.Count -ge 2 -and $bwArgs[0] -eq 'unlock' -and $bwArgs[1] -eq '--raw') {
      $global:probeUnlocks++
      'PROBE_SESSION_TOKEN'
      return
    }
    if ($bwArgs.Count -ge 2 -and $bwArgs[0] -eq 'list' -and $bwArgs[1] -eq 'folders') {
      $global:probeLists++
      if ($global:probeLists -eq 1) { $global:LASTEXITCODE = 1; return }
      '[]'
      return
    }
    $global:LASTEXITCODE = 1
  }
  $env:BW_SESSION = 'STALE_PROBE_TOKEN'
  Set-CachedBitwardenSession
  Remove-Item Env:\BW_SESSION -ErrorAction SilentlyContinue
  $listPath = '${listPath}'
  $outPath = Join-Path $probeDir 'folders.json'
  $statusPath = Join-Path $probeDir 'status.txt'
  $captured = (& { & $listPath -OutputPath $outPath -StatusPath $statusPath } 2>&1 | Out-String)
  $statusText = [IO.File]::ReadAllText($statusPath)
  $leak = $captured.Contains('PROBE_SESSION_TOKEN') -or $captured.Contains('STALE_PROBE_TOKEN') -or
    $statusText.Contains('PROBE_SESSION_TOKEN') -or $statusText.Contains('STALE_PROBE_TOKEN')
  Write-Output "UNLOCKS=$($global:probeUnlocks)"
  Write-Output "LISTS=$($global:probeLists)"
  Write-Output "AUDIT=$($statusText.Contains('AUDIT_OK'))"
  Write-Output "LEAK=$leak"
}
Remove-Item Env:\SITESETUP_SESSION_CACHE_PATH -ErrorAction SilentlyContinue
Remove-Item Env:\BW_SESSION -ErrorAction SilentlyContinue
Remove-Item $probeDir -Recurse -Force -ErrorAction SilentlyContinue
`;
  const proc = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', script], {
    encoding: 'utf8',
    timeout: 120000,
  });
  const probe = {};
  for (const line of (proc.stdout || '').split(/\r?\n/)) {
    const at = line.indexOf('=');
    if (at > 0 && /^[A-Z_]+=/.test(line)) probe[line.slice(0, at)] = line.slice(at + 1);
  }
  probe.EXIT = String(proc.status);
  probe.LEAK_OUTPUT = (proc.stdout || '').includes('PROBE_SESSION_TOKEN') ||
    (proc.stdout || '').includes('STALE_PROBE_TOKEN') ? 'True' : 'False';
  return probe;
}

const sessionProbe = runSessionProbe(false);
sessionProbe.EXIT === '0' && sessionProbe.MATCH === 'True' &&
  sessionProbe.CORRUPT_EMPTY === 'True' && sessionProbe.CORRUPT_REMOVED === 'True' &&
  sessionProbe.EXPIRED_EMPTY === 'True' && sessionProbe.EXPIRED_REMOVED === 'True' &&
  sessionProbe.CLEAR === 'True' && sessionProbe.CLEAR_REMOVED === 'True' &&
  sessionProbe.LEAK === 'False' && sessionProbe.LEAK_OUTPUT === 'False'
  ? pass('session cache seals, expires, corrupts safe and clears without leaking the token')
  : fail('session cache seals, expires, corrupts safe and clears without leaking the token', JSON.stringify(sessionProbe));

const sessionIntegration = runSessionProbe(true);
sessionIntegration.EXIT === '0' && sessionIntegration.UNLOCKS === '1' &&
  sessionIntegration.LISTS === '2' && sessionIntegration.AUDIT === 'True' &&
  sessionIntegration.LEAK === 'False' && sessionIntegration.LEAK_OUTPUT === 'False'
  ? pass('a stale cached session triggers one visible unlock and a successful relist')
  : fail('a stale cached session triggers one visible unlock and a successful relist', JSON.stringify(sessionIntegration));

// 15k. Exclusão no Bitwarden: só o que o agente criou, com aprovação explícita e aviso no topo.
['scripts/bitwarden-list.ps1', 'scripts/bitwarden-ensure-folders.ps1',
  'scripts/agent-command-runner.ps1', 'scripts/bitwarden-session.ps1',
  'scripts/bitwarden-delete-duplicates.ps1']
  .every((file) => orchestratorEntry?.files?.includes(file))
  ? pass('public skill manifest lists the deletion script')
  : fail('public skill manifest lists the deletion script');

setupSkillDoc.includes('bitwarden-delete-duplicates.ps1') &&
  setupSkillDoc.includes('somente o que o próprio agente criou') &&
  setupSkillDoc.includes('aprovação explícita') && setupSkillDoc.includes('nunca apagar credenciais')
  ? pass('SKILL.md restricts deletion to agent-created artifacts with explicit approval')
  : fail('SKILL.md restricts deletion to agent-created artifacts with explicit approval');

bitwardenDoc.includes('-ApprovedByUser') && bitwardenDoc.includes('-Commit') &&
  bitwardenDoc.includes('AVISO') && bitwardenDoc.includes('credenciais')
  ? pass('bitwarden.md documents the deletion gate and the prominent warning')
  : fail('bitwarden.md documents the deletion gate and the prominent warning');

unreleasedDoc.includes('bitwarden-delete-duplicates.ps1')
  ? pass('CHANGELOG Unreleased records the deletion rule without a version bump')
  : fail('CHANGELOG Unreleased records the deletion rule without a version bump');

const deleteScript = readScript('skills/site-setup-orchestrator/scripts/bitwarden-delete-duplicates.ps1');
deleteScript.includes('-ApprovedByUser') && deleteScript.includes('-Commit') &&
  deleteScript.includes('bw list items --folderid') && deleteScript.includes('bw delete folder') &&
  deleteScript.includes('Ordinal') && deleteScript.includes('AVISO') &&
  !deleteScript.includes('$env:BW_SESSION =')
  ? pass('bitwarden-delete-duplicates.ps1 gates deletion and never assigns BW_SESSION directly')
  : fail('bitwarden-delete-duplicates.ps1 gates deletion and never assigns BW_SESSION directly');

function runDeleteProbe({ approved = false, commit = false, withItems = false, noDates = false } = {}) {
  const deletePath = join(root, 'skills/site-setup-orchestrator/scripts/bitwarden-delete-duplicates.ps1')
    .replace(/'/g, "''");
  const script = String.raw`
$ErrorActionPreference = 'Stop'
$probeDir = Join-Path $env:TEMP ('site-setup-probe-delete-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $probeDir -Force | Out-Null
$statusPath = Join-Path $probeDir 'status.txt'
$correctName = 'Sub products Online accounts/' + ('Laudo Rap' + [char]0x00ED + 'do')
$wrongName = 'Sub products Online accounts/' + ('Laudo Rap' + [char]0x00CD + 'do')
$noDates = ${noDates ? '$true' : '$false'}
if ($noDates) {
  # Formato real do bw local: name, object, id (sem creationDate).
  $global:probeFolders = @(
    [pscustomobject]@{ id='ID_ORIGINAL'; name=$correctName; object='folder' },
    [pscustomobject]@{ id='ID_WRONG_1'; name=$wrongName; object='folder' },
    [pscustomobject]@{ id='ID_WRONG_2'; name=$wrongName; object='folder' },
    [pscustomobject]@{ id='ID_DUP_1'; name=$correctName; object='folder' },
    [pscustomobject]@{ id='ID_DUP_2'; name=$correctName; object='folder' }
  )
} else {
  $global:probeFolders = @(
    [pscustomobject]@{ id='ID_ORIGINAL'; name=$correctName; creationDate='2026-11-29T01:00:00Z' },
    [pscustomobject]@{ id='ID_WRONG_1'; name=$wrongName; creationDate='2026-11-29T02:00:00Z' },
    [pscustomobject]@{ id='ID_WRONG_2'; name=$wrongName; creationDate='2026-11-29T03:00:00Z' },
    [pscustomobject]@{ id='ID_DUP_1'; name=$correctName; creationDate='2026-11-29T04:00:00Z' },
    [pscustomobject]@{ id='ID_DUP_2'; name=$correctName; creationDate='2026-11-29T05:00:00Z' }
  )
}
$global:probeDeletes = 0
$global:probeDeleted = @()
function bw {
  $bwArgs = $args
  $global:LASTEXITCODE = 0
  if ($bwArgs.Count -ge 2 -and $bwArgs[0] -eq 'list' -and $bwArgs[1] -eq 'folders') {
    $global:probeFolders | ConvertTo-Json -Compress
    return
  }
  if ($bwArgs.Count -ge 4 -and $bwArgs[0] -eq 'list' -and $bwArgs[1] -eq 'items' -and $bwArgs[2] -eq '--folderid') {
    if (${withItems ? '$true' : '$false'} -and $bwArgs[3] -eq 'ID_DUP_1') { '{"id":"ID_CREDENTIAL"}' } else { '[]' }
    return
  }
  if ($bwArgs.Count -ge 3 -and $bwArgs[0] -eq 'delete' -and $bwArgs[1] -eq 'folder') {
    $global:probeDeletes++
    $global:probeDeleted += $bwArgs[2]
    return
  }
  $global:LASTEXITCODE = 1
}
$env:BW_SESSION = 'PROBE_SESSION_TOKEN'
$deletePath = '${deletePath}'
$approved = ${approved ? '$true' : '$false'}
$commit = ${commit ? '$true' : '$false'}
$captured = try {
  if ($approved -and $commit) { (& { & $deletePath -ApprovedByUser -Commit -StatusPath $statusPath } 2>&1 | Out-String).Trim() }
  elseif ($approved) { (& { & $deletePath -ApprovedByUser -StatusPath $statusPath } 2>&1 | Out-String).Trim() }
  elseif ($commit) { (& { & $deletePath -Commit -StatusPath $statusPath } 2>&1 | Out-String).Trim() }
  else { (& { & $deletePath -StatusPath $statusPath } 2>&1 | Out-String).Trim() }
} catch { 'THROW: ' + $_.Exception.Message }
$statusText = if (Test-Path $statusPath) { [IO.File]::ReadAllText($statusPath) } else { '' }
$leak = $captured.Contains('PROBE_SESSION_TOKEN') -or $statusText.Contains('PROBE_SESSION_TOKEN') -or
  $captured.Contains('ID_ORIGINAL') -or $statusText.Contains('ID_ORIGINAL') -or
  $captured.Contains('ID_DUP_1') -or $statusText.Contains('ID_DUP_1') -or
  $captured.Contains('ID_CREDENTIAL') -or $statusText.Contains('ID_CREDENTIAL')
Write-Output "DELETES=$($global:probeDeletes)"
Write-Output "DELETED=$($global:probeDeleted -join ',')"
Write-Output "DRY=$($statusText.Contains('DRY_RUN'))"
Write-Output "BLOCKED=$($statusText.Contains('blocked reason='))"
Write-Output "NOTICE=$($captured.Contains('AVISO'))"
Write-Output "LEAK=$leak"
Write-Output "THROW=$($captured.StartsWith('THROW:'))"
Remove-Item Env:\BW_SESSION -ErrorAction SilentlyContinue
Remove-Item $probeDir -Recurse -Force -ErrorAction SilentlyContinue
`;
  const proc = spawnSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', script], {
    encoding: 'utf8',
    timeout: 120000,
  });
  const probe = {};
  for (const line of (proc.stdout || '').split(/\r?\n/)) {
    const at = line.indexOf('=');
    if (at > 0 && /^[A-Z_]+=/.test(line)) probe[line.slice(0, at)] = line.slice(at + 1);
  }
  probe.EXIT = String(proc.status);
  probe.LEAK_OUTPUT = (proc.stdout || '').includes('PROBE_SESSION_TOKEN') ? 'True' : 'False';
  return probe;
}

const deleteDry = runDeleteProbe();
deleteDry.EXIT === '0' && deleteDry.DELETES === '0' && deleteDry.DRY === 'True' &&
  deleteDry.NOTICE === 'True' && deleteDry.THROW === 'False'
  ? pass('deletion is dry-run by default and shows the warning up front')
  : fail('deletion is dry-run by default and shows the warning up front', JSON.stringify(deleteDry));

const deleteNoApproval = runDeleteProbe({ commit: true });
deleteNoApproval.EXIT === '0' && deleteNoApproval.DELETES === '0' &&
  deleteNoApproval.BLOCKED === 'True' && deleteNoApproval.THROW === 'False'
  ? pass('deletion without explicit approval is blocked')
  : fail('deletion without explicit approval is blocked', JSON.stringify(deleteNoApproval));

const deleteApproved = runDeleteProbe({ approved: true, commit: true });
deleteApproved.EXIT === '0' && deleteApproved.DELETES === '4' &&
  deleteApproved.DELETED === 'ID_WRONG_1,ID_WRONG_2,ID_DUP_1,ID_DUP_2' &&
  deleteApproved.NOTICE === 'True' && deleteApproved.LEAK === 'False' &&
  deleteApproved.LEAK_OUTPUT === 'False' && deleteApproved.THROW === 'False'
  ? pass('approved deletion removes only agent-created duplicates and never leaks IDs or token')
  : fail('approved deletion removes only agent-created duplicates and never leaks IDs or token', JSON.stringify(deleteApproved));

const deleteRealShape = runDeleteProbe({ approved: true, commit: true, noDates: true });
deleteRealShape.EXIT === '0' && deleteRealShape.DELETES === '4' &&
  deleteRealShape.DELETED === 'ID_WRONG_1,ID_WRONG_2,ID_DUP_1,ID_DUP_2' &&
  deleteRealShape.BLOCKED === 'False' && deleteRealShape.LEAK === 'False' &&
  deleteRealShape.THROW === 'False'
  ? pass('approved deletion works with the real bw folder shape (no creationDate)')
  : fail('approved deletion works with the real bw folder shape (no creationDate)', JSON.stringify(deleteRealShape));

const deleteWithItems = runDeleteProbe({ approved: true, commit: true, withItems: true });
deleteWithItems.EXIT === '0' && deleteWithItems.DELETES === '0' &&
  deleteWithItems.BLOCKED === 'True' && deleteWithItems.THROW === 'False'
  ? pass('deletion fails closed when a target folder contains credentials')
  : fail('deletion fails closed when a target folder contains credentials', JSON.stringify(deleteWithItems));

// 15l. Kit executável: helper comum e inventário SITE.
function runKitProbe(scriptName, args, files = {}, options = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'site-kit-probe-'));
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content);
  const scriptPath = join(root, 'skills/site-setup-orchestrator/scripts', scriptName);
  const proc = spawnSync(process.execPath, [scriptPath, ...args.map((a) => a.replace('{dir}', dir))], {
    encoding: 'utf8',
    timeout: 30000,
    cwd: options.useTempCwd ? dir : undefined,
  });
  const readProbe = (name) => {
    try { return readFileSync(join(dir, name), 'utf8'); } catch { return null; }
  };
  const result = {
    exit: String(proc.status),
    stdout: proc.stdout ?? '',
    stderr: proc.stderr ?? '',
    output: readProbe('out.json'),
    summary: readProbe('summary.json'),
    markdown: readProbe('out.md'),
  };
  rmSync(dir, { recursive: true, force: true });
  return result;
}
// Probes HTTP precisam de spawn assíncrono: spawnSync bloquearia o event loop
// do servidor de teste, que mora neste mesmo processo.
async function runKitProbeAsync(scriptName, args, files = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'site-kit-probe-'));
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content);
  const scriptPath = join(root, 'skills/site-setup-orchestrator/scripts', scriptName);
  const child = spawn(process.execPath, [scriptPath, ...args.map((a) => a.replace('{dir}', dir))], {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', (chunk) => { stdout += chunk; });
  child.stderr.on('data', (chunk) => { stderr += chunk; });
  const exit = await new Promise((resolve) => child.on('close', resolve));
  const readProbe = (name) => {
    try { return readFileSync(join(dir, name), 'utf8'); } catch { return null; }
  };
  const result = {
    exit: String(exit), stdout, stderr,
    output: readProbe('out.json'), summary: readProbe('summary.json'), markdown: readProbe('out.md'),
  };
  rmSync(dir, { recursive: true, force: true });
  return result;
}
const parseKitJson = (value) => {
  try { return value ? JSON.parse(value) : {}; } catch { return {}; }
};

const kitDonePreflight = JSON.stringify({
  host: 'opencode', state: 'done', servers: [{ name: 'github', status: 'connected' }],
});
const inventoryFiles = {
  'input.json': JSON.stringify({ url: 'https://real.example.com', repository: 'owner/repo', adsEnabled: true }),
  'preflight.json': kitDonePreflight,
};
const invOk = runKitProbe('site-inventory.mjs', [
  '--input', '{dir}/input.json', '--output', '{dir}/out.json', '--preflight-file', '{dir}/preflight.json',
], inventoryFiles);
const invOkJson = parseKitJson(invOk.output);
const invOkReasons = Array.isArray(invOkJson.reasons) ? invOkJson.reasons : [];
invOk.exit === '0' && invOkJson.state === 'done' && invOkJson.SITE?.ga4PropertyId === 'n/d' &&
  invOkJson.SITE?.adsEnabled === false && invOkReasons.includes('ads_requires_evidence') &&
  invOkJson.sources?.ga4PropertyId === 'n/d' && invOk.stdout.includes('STATE=done OUTPUT=')
  ? pass('inventory fills missing fields with n/d and keeps adsEnabled false')
  : fail('inventory fills missing fields with n/d and keeps adsEnabled false',
    JSON.stringify({ exit: invOk.exit, stdout: invOk.stdout.trim(), output: invOk.output }));

const invSecret = runKitProbe('site-inventory.mjs', [
  '--input', '{dir}/input.json', '--output', '{dir}/out.json', '--preflight-file', '{dir}/preflight.json',
], {
  'input.json': JSON.stringify({ ga4PropertyId: 'AIzaPROBESECRET' }),
  'preflight.json': kitDonePreflight,
});
const invSecretJson = parseKitJson(invSecret.output);
const invSecretReasons = Array.isArray(invSecretJson.reasons) ? invSecretJson.reasons : [];
invSecretJson.state === 'blocked' && invSecretReasons.includes('secret_like_input') &&
  invSecretJson.SITE?.ga4PropertyId === 'n/d' && !JSON.stringify(invSecretJson).includes('AIzaPROBESECRET')
  ? pass('inventory blocks secret-like input without persisting the value')
  : fail('inventory blocks secret-like input without persisting the value', JSON.stringify(invSecretJson));

const invUnknown = runKitProbe('site-inventory.mjs', [
  '--input', '{dir}/input.json', '--output', '{dir}/out.json', '--preflight-file', '{dir}/preflight.json',
], {
  'input.json': JSON.stringify({ password: 'x' }),
  'preflight.json': kitDonePreflight,
});
const invUnknownReasons = parseKitJson(invUnknown.output).reasons ?? [];
Array.isArray(invUnknownReasons) && invUnknownReasons.includes('unknown_input_field')
  ? pass('inventory rejects unknown field')
  : fail('inventory rejects unknown field', JSON.stringify(parseKitJson(invUnknown.output)));

const invPublic = runKitProbe('site-inventory.mjs', [
  '--input', '{dir}/input.json', '--output', '{dir}/out.json', '--preflight-file', '{dir}/preflight.json', '--public',
], {
  'input.json': JSON.stringify({
    url: 'https://real.example.com',
    supportEmail: 'real@example.com',
    adsensePublisherId: 'pub-1234567890',
  }),
  'preflight.json': kitDonePreflight,
});
const invPublicJson = parseKitJson(invPublic.output);
const invPublicText = invPublic.output ?? '';
invPublicJson.masked === true && invPublicText.includes('https://example.com') &&
  invPublicText.includes('Suporte@Exemplo.com') && invPublicText.includes('pub-XXXX') &&
  !invPublicText.includes('real.example.com') && !invPublic.stdout.includes('real.example.com')
  ? pass('inventory public mode masks real identifiers')
  : fail('inventory public mode masks real identifiers', JSON.stringify(invPublicJson));

const invPreflightBlocked = runKitProbe('site-inventory.mjs', [
  '--input', '{dir}/input.json', '--output', '{dir}/out.json', '--preflight-file', '{dir}/preflight.json',
], {
  'input.json': JSON.stringify({ url: 'https://example.com' }),
  'preflight.json': JSON.stringify({
    host: 'opencode', state: 'blocked', reason: 'opencode CLI not found in PATH', servers: [],
  }),
});
const invPreflightJson = parseKitJson(invPreflightBlocked.output);
const invPreflightReasons = Array.isArray(invPreflightJson.reasons) ? invPreflightJson.reasons : [];
invPreflightBlocked.exit === '0' && invPreflightJson.state === 'blocked' &&
  invPreflightReasons.includes('preflight_blocked') &&
  !invPreflightBlocked.stdout.includes('opencode CLI not found in PATH')
  ? pass('inventory converts blocked preflight into a result, not a crash')
  : fail('inventory converts blocked preflight into a result, not a crash',
    JSON.stringify({ exit: invPreflightBlocked.exit, stdout: invPreflightBlocked.stdout.trim(), output: invPreflightJson }));

// 15m. Kit executável: plano de rotas a partir da tabela autoritativa.
const kitInventoryFor = (status) => JSON.stringify({
  state: 'done',
  preflight: { host: 'opencode', state: 'done', servers: [{ name: 'github', status }] },
  SITE: {}, sources: {}, reasons: [],
});
const runPlanProbe = (capabilities, status, extra = [], options = {}) => runKitProbe('site-plan.mjs', [
  '--inventory', '{dir}/inventory.json', '--capabilities', '{dir}/capabilities.json',
  '--output', '{dir}/out.json', ...extra,
], {
  'inventory.json': kitInventoryFor(status),
  'capabilities.json': JSON.stringify(capabilities),
}, options);
const readCapability = (probe) => parseKitJson(probe.output).capabilities?.[0] ?? {};

const planMcp = runPlanProbe([{ service: 'GitHub', capability: 'localizar repositório e branch' }], 'connected');
const planMcpRow = readCapability(planMcp);
planMcp.exit === '0' && parseKitJson(planMcp.output).state === 'done' && planMcpRow.method === 'mcp' &&
  planMcpRow.risk === 'read' && planMcpRow.approvalRequired === false && planMcpRow.state === 'não executado'
  ? pass('plan uses mcp for a connected read capability')
  : fail('plan uses mcp for a connected read capability', JSON.stringify({ stdout: planMcp.stdout, row: planMcpRow }));

const planAuth = runPlanProbe([{ service: 'GitHub', capability: 'localizar repositório e branch' }], 'needs authentication');
const planAuthRow = readCapability(planAuth);
planAuthRow.method === 'handoff' && planAuthRow.reason === 'mcp_needs_authentication'
  ? pass('plan sends needs-auth capability to handoff')
  : fail('plan sends needs-auth capability to handoff', JSON.stringify(planAuthRow));

const planMutation = runPlanProbe([{ service: 'GitHub', capability: 'criar ou alterar secret' }], 'connected');
const planMutationRow = readCapability(planMutation);
planMutationRow.risk === 'external-mutation' && planMutationRow.method === 'handoff' &&
  planMutationRow.approvalRequired === true && planMutationRow.state === 'não executado'
  ? pass('plan never marks an external mutation as approved')
  : fail('plan never marks an external mutation as approved', JSON.stringify(planMutationRow));

const planUnknown = runPlanProbe([{ service: 'GitHub', capability: 'capacidade inventada para teste' }], 'connected');
const planUnknownJson = parseKitJson(planUnknown.output);
const planUnknownRow = readCapability(planUnknown);
planUnknown.exit === '0' && planUnknownJson.state === 'blocked' && planUnknownRow.method === 'n/d' &&
  planUnknownRow.risk === 'n/d' && planUnknownRow.state === 'blocked' &&
  planUnknownRow.reason === 'capability_not_in_registry'
  ? pass('plan fails closed for unknown capability')
  : fail('plan fails closed for unknown capability',
    JSON.stringify({ exit: planUnknown.exit, stdout: planUnknown.stdout, json: planUnknownJson }));

const planOtherCwd = runPlanProbe(
  [{ service: 'GitHub', capability: 'localizar repositório e branch' }], 'connected', [], { useTempCwd: true },
);
const planOtherCwdRow = readCapability(planOtherCwd);
planOtherCwd.exit === '0' && planOtherCwdRow.method !== 'n/d' &&
  !planOtherCwd.stderr.includes('ENOENT') && !planOtherCwd.stdout.includes('ENOENT')
  ? pass('plan resolves the default registry from any cwd')
  : fail('plan resolves the default registry from any cwd',
    JSON.stringify({ exit: planOtherCwd.exit, stdout: planOtherCwd.stdout, stderr: planOtherCwd.stderr, row: planOtherCwdRow }));

// 15n. Kit executável: verificação exige efeito observado, não só HTTP 2xx.
const PROBE_MARKER = 'SITE SETUP PROBE MARKER';
async function withMarkerServer(handler, fn) {
  const server = createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    return await fn(`http://127.0.0.1:${port}/probe`);
  } finally {
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  }
}
const sendText = (res, status, body, extra = {}) => {
  res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', ...extra });
  res.end(body);
};
const runVerifyProbe = (expectations, extra = []) => runKitProbeAsync('site-verify.mjs', [
  '--expectations', '{dir}/expectations.json', '--output', '{dir}/out.json', ...extra,
], { 'expectations.json': JSON.stringify(expectations) });
const verifyExpectation = (url, marker = PROBE_MARKER) => [{
  kind: 'http-marker', url, marker, method: 'mcp', date: '2026-11-29', source: 'mcp',
}];
const readCheck = (probe) => parseKitJson(probe.output).checks?.[0] ?? {};

const verifyMarker = await withMarkerServer(
  (req, res) => sendText(res, 200, `<main>${PROBE_MARKER}</main>`),
  (url) => runVerifyProbe(verifyExpectation(url), ['--allow-local']),
);
const verifyMarkerJson = parseKitJson(verifyMarker.output);
const verifyMarkerCheck = readCheck(verifyMarker);
verifyMarker.exit === '0' && verifyMarkerJson.state === 'verified' &&
  verifyMarkerCheck.status === 'done' && verifyMarkerCheck.reason === 'marker_found'
  ? pass('verify accepts a real marker in the body')
  : fail('verify accepts a real marker in the body',
    JSON.stringify({ exit: verifyMarker.exit, stdout: verifyMarker.stdout, json: verifyMarkerJson }));

const verifyNoMarker = await withMarkerServer(
  (req, res) => sendText(res, 200, '<main>sem marker aqui</main>'),
  (url) => runVerifyProbe(verifyExpectation(url), ['--allow-local']),
);
const verifyNoMarkerCheck = readCheck(verifyNoMarker);
parseKitJson(verifyNoMarker.output).state === 'blocked' && verifyNoMarker.exit === '0' &&
  verifyNoMarkerCheck.status === 'blocked' && verifyNoMarkerCheck.reason === 'marker_absent'
  ? pass('verify rejects 2xx without marker')
  : fail('verify rejects 2xx without marker',
    JSON.stringify({ stdout: verifyNoMarker.stdout, check: verifyNoMarkerCheck }));

const verifyRedirect = await withMarkerServer(
  (req, res) => sendText(res, 302, '', { location: '/final' }),
  (url) => runVerifyProbe(verifyExpectation(url), ['--allow-local']),
);
const verifyRedirectCheck = readCheck(verifyRedirect);
parseKitJson(verifyRedirect.output).state === 'blocked' &&
  verifyRedirectCheck.reason === 'redirect_not_followed'
  ? pass('verify rejects redirect instead of following it')
  : fail('verify rejects redirect instead of following it', JSON.stringify(verifyRedirectCheck));

const verifyLocal = await runVerifyProbe(verifyExpectation('http://127.0.0.1:1/probe'));
const verifyLocalCheck = readCheck(verifyLocal);
verifyLocal.exit === '0' && parseKitJson(verifyLocal.output).state === 'blocked' &&
  verifyLocalCheck.reason === 'local_url_not_allowed'
  ? pass('verify blocks private host without --allow-local')
  : fail('verify blocks private host without --allow-local', JSON.stringify({ stdout: verifyLocal.stdout, check: verifyLocalCheck }));

const verifySecretUrl = await runVerifyProbe(
  verifyExpectation('https://example.com/?token=AIzaPROBESECRET'), ['--allow-local'],
);
const verifySecretCheck = readCheck(verifySecretUrl);
verifySecretUrl.exit === '0' && verifySecretCheck.reason === 'secret_like_input' &&
  !JSON.stringify(parseKitJson(verifySecretUrl.output)).includes('AIzaPROBESECRET') &&
  !verifySecretUrl.stdout.includes('AIzaPROBESECRET')
  ? pass('verify blocks secret-like URL and never echoes it')
  : fail('verify blocks secret-like URL and never echoes it',
    JSON.stringify({ stdout: verifySecretUrl.stdout, check: verifySecretCheck }));

// 15o. Kit executável: ledger fecha com evidência ou falha fechada.
const runLedgerProbe = (rows) => runKitProbe('site-ledger.mjs', [
  '--rows', '{dir}/rows.json', '--output', '{dir}/out.md', '--summary', '{dir}/summary.json',
], { 'rows.json': JSON.stringify(rows) });
const ledgerRow = (status, overrides = {}) => ({
  service: 'GitHub', capability: 'localizar repositório e branch', risk: 'read',
  source: 'mcp', url: 'https://example.com/probe', date: '2026-11-29', method: 'mcp',
  limitation: 'n/d', counterEvidence: 'n/d', status, ...overrides,
});
const ledgerCells = (markdown) => String(markdown ?? '')
  .split(/\r?\n/).filter((line) => line.trim().startsWith('|'))
  .map((line) => line.split('|').slice(1, -1).map((cell) => cell.trim()));

const ledgerMixed = runLedgerProbe([
  ledgerRow('done'), ledgerRow('blocked'), ledgerRow('não executado'), ledgerRow('n/d'),
]);
const ledgerMixedSummary = parseKitJson(ledgerMixed.summary);
const mixedCells = ledgerCells(ledgerMixed.markdown);
const hasEmptyCell = mixedCells.some((cells) => cells.some((cell) => cell === ''));
ledgerMixed.exit === '0' && ledgerMixedSummary.state === 'blocked' && ledgerMixedSummary.rows === 4 &&
  ledgerMixedSummary.counts?.done === 1 && ledgerMixedSummary.counts?.blocked === 1 &&
  ledgerMixedSummary.counts?.['não executado'] === 1 && ledgerMixedSummary.counts?.['n/d'] === 1 &&
  !hasEmptyCell && ['done', 'blocked', 'não executado', 'n/d'].every((s) => ledgerMixed.markdown?.includes(s))
  ? pass('ledger computes aggregate precedence and counts')
  : fail('ledger computes aggregate precedence and counts',
    JSON.stringify({ stdout: ledgerMixed.stdout, summary: ledgerMixedSummary, markdown: ledgerMixed.markdown }));

const ledgerDone = runLedgerProbe([ledgerRow('done'), ledgerRow('done')]);
const ledgerDoneSummary = parseKitJson(ledgerDone.summary);
ledgerDone.exit === '0' && ledgerDoneSummary.state === 'done' && ledgerDoneSummary.counts?.done === 2
  ? pass('ledger allows done with explicit n/d counterEvidence')
  : fail('ledger allows done with explicit n/d counterEvidence', JSON.stringify(ledgerDoneSummary));

const ledgerEmptyEvidence = runLedgerProbe([ledgerRow('done', { counterEvidence: '' })]);
ledgerEmptyEvidence.exit === '2' && ledgerEmptyEvidence.output === null &&
  ledgerEmptyEvidence.summary === null && !ledgerEmptyEvidence.stdout.includes('GitHub')
  ? pass('ledger fails closed on done with empty counterEvidence')
  : fail('ledger fails closed on done with empty counterEvidence',
    JSON.stringify({ exit: ledgerEmptyEvidence.exit, stdout: ledgerEmptyEvidence.stdout.trim() }));

const ledgerSecret = runLedgerProbe([ledgerRow('blocked', { limitation: 'token AIzaPROBESECRET' })]);
ledgerSecret.exit === '2' && ledgerSecret.output === null && ledgerSecret.summary === null &&
  !ledgerSecret.stdout.includes('AIzaPROBESECRET')
  ? pass('ledger fails closed on secret in any cell')
  : fail('ledger fails closed on secret in any cell',
    JSON.stringify({ exit: ledgerSecret.exit, stdout: ledgerSecret.stdout.trim() }));

const ledgerNd = runLedgerProbe([ledgerRow('done'), ledgerRow('n/d')]);
const ledgerNdSummary = parseKitJson(ledgerNd.summary);
ledgerNd.exit === '0' && ledgerNdSummary.state === 'n/d'
  ? pass('ledger keeps n/d aggregate without inventing done')
  : fail('ledger keeps n/d aggregate without inventing done', JSON.stringify(ledgerNdSummary));

// 15p. Kit executável: documentação, manifesto e evidência.
const kitFiles = [
  'scripts/site-kit-lib.mjs', 'scripts/site-inventory.mjs', 'scripts/site-plan.mjs',
  'scripts/site-verify.mjs', 'scripts/site-ledger.mjs',
];
kitFiles.every((file) => orchestratorEntry?.files?.includes(file))
  ? pass('manifest lists the executable kit')
  : fail('manifest lists the executable kit');

['Livre', 'Só com aprovação', 'Nunca', 'blocked', 'site-inventory.mjs', 'site-plan.mjs',
  'site-verify.mjs', 'site-ledger.mjs'].every((token) => setupSkillDoc.includes(token))
  ? pass('SKILL.md states autonomy boundaries')
  : fail('SKILL.md states autonomy boundaries');

const approvalKitDoc = read('skills/site-setup-orchestrator/references/approval-and-evidence.md');
const verificationKitDoc = read('skills/site-setup-orchestrator/references/verification.md');
approvalKitDoc.includes('site-plan.mjs') && approvalKitDoc.includes('aprovação por item') &&
  verificationKitDoc.includes('site-verify.mjs') && verificationKitDoc.includes('2xx')
  ? pass('references explain the executable gates')
  : fail('references explain the executable gates');

releaseDoc.includes('kit executável') && setupSkillDoc.includes('version: 0.2.0') &&
  orchestratorEntry?.version === '0.2.0'
  ? pass('CHANGELOG 0.2.0 records the kit as stable')
  : fail('CHANGELOG 0.2.0 records the kit as stable',
    JSON.stringify({ skill: setupSkillDoc.match(/version: [^\n]+/)?.[0], index: orchestratorEntry?.version }));

evidenceDoc.includes('kit executável') && evidenceDoc.includes('0 FAIL') &&
  !evidenceDoc.includes('AIzaPROBESECRET')
  ? pass('evidence records the kit result without secrets')
  : fail('evidence records the kit result without secrets');

function recordsStableRelease(doc) {
  const marker = '## 2026-11-29 — release estável 0.2.0';
  const start = doc.indexOf(marker);
  if (start < 0) return false;
  const after = doc.slice(start);
  const next = after.indexOf('\n## ', 1);
  const section = next < 0 ? after : after.slice(0, next);
  const deployLine = section.split(/\r?\n/).find((line) => line.startsWith('| push e deploy em produção |'));
  if (!deployLine) return false;
  return section.includes('RELEASE_OK version=0.2.0') &&
    /checks: \d+ PASS, 0 FAIL/.test(section) &&
    deployLine.includes('`done`') &&
    !deployLine.includes('não executado') &&
    /\b[0-9a-f]{7}\b/.test(deployLine) &&
    deployLine.includes('https://tool-foundry-seven.vercel.app');
}

recordsStableRelease(evidenceDoc)
  ? pass('evidence records the stable release gate')
  : fail('evidence records the stable release gate');

const staleReleaseEvidence = [
  'histórico: 0.2.0 RELEASE_OK deploy',
  '## 2026-11-29 — release estável 0.2.0',
  '| gate de release | ... | `done` |',
  '| push e deploy em produção | pending | `não executado` |',
].join('\n');
typeof recordsStableRelease === 'function' && recordsStableRelease(staleReleaseEvidence) === false
  ? pass('evidence gate rejects stale deploy evidence')
  : fail('evidence gate rejects stale deploy evidence');

// 15n. Gate de release executável: superfícies de versão, manifesto e segredos.
function runReleaseProbe(files, args = []) {
  const dir = mkdtempSync(join(tmpdir(), 'release-probe-'));
  for (const [name, content] of Object.entries(files)) {
    const target = join(dir, name);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  const distArgs = Object.keys(files).some((name) => name.startsWith('dist/'))
    ? ['--dist', join(dir, 'dist')]
    : [];
  const proc = spawnSync(process.execPath,
    [resolve('scripts/release-check.mjs'), '--public', join(dir, 'public'), ...distArgs, ...args],
    { encoding: 'utf8', timeout: 30000 });
  rmSync(dir, { recursive: true, force: true });
  return { exit: String(proc.status), stdout: proc.stdout ?? '', stderr: proc.stderr ?? '' };
}
const releaseFixture = (version = '0.2.0', options = {}) => ({
  'public/skills/site-setup-orchestrator/SKILL.md': `---\nname: site-setup-orchestrator\nversion: ${version}\n---\n`,
  'public/skills/site-setup-orchestrator/CHANGELOG.md': options.noChangelog
    ? '# Changelog\n'
    : `# Changelog\n\n## 0.2.0 — 2026-11-29\n`,
  'public/catalog/tools.json': JSON.stringify({
    tools: [{ id: 'site-setup-orchestrator', version: options.catalogVersion ?? version }],
  }),
  'public/skills/index.json': JSON.stringify({
    skills: [{
      name: 'site-setup-orchestrator',
      version: options.indexVersion ?? version,
      files: ['SKILL.md', 'CHANGELOG.md'],
    }],
  }),
});
const releaseOk = runReleaseProbe(releaseFixture());
releaseOk.exit === '0' && /^RELEASE_OK version=0\.2\.0 checks=\d+\r?\n?$/.test(releaseOk.stdout)
  ? pass('release check accepts stable coherent surfaces')
  : fail('release check accepts stable coherent surfaces', JSON.stringify(releaseOk));

const distSecretBase = releaseFixture();
const releaseDistSecret = runReleaseProbe({
  ...distSecretBase,
  'dist/skills/site-setup-orchestrator/SKILL.md': distSecretBase['public/skills/site-setup-orchestrator/SKILL.md'],
  'dist/skills/site-setup-orchestrator/CHANGELOG.md': distSecretBase['public/skills/site-setup-orchestrator/CHANGELOG.md'],
  'dist/index.html': '<html>AIzaPROBESECRET12345678901234567890</html>',
});
releaseDistSecret.exit === '2' && releaseDistSecret.stdout.includes('RELEASE_BLOCKED reason=secret_like_content')
  ? pass('release check blocks a secret in served dist')
  : fail('release check blocks a secret in served dist', JSON.stringify(releaseDistSecret));

const releasePre = runReleaseProbe(releaseFixture('0.2.0-alpha.1'));
releasePre.exit === '2' && releasePre.stdout.includes('RELEASE_BLOCKED reason=prerelease_version')
  ? pass('release check blocks prerelease version')
  : fail('release check blocks prerelease version', JSON.stringify(releasePre));

const releaseDivergent = runReleaseProbe(releaseFixture('0.2.0', { indexVersion: '0.2.0-alpha.1' }));
releaseDivergent.exit === '2' && releaseDivergent.stdout.includes('RELEASE_BLOCKED reason=version_mismatch')
  ? pass('release check blocks divergent surfaces')
  : fail('release check blocks divergent surfaces', JSON.stringify(releaseDivergent));

const releaseNoChangelog = runReleaseProbe(releaseFixture('0.2.0', { noChangelog: true }));
releaseNoChangelog.exit === '2' && releaseNoChangelog.stdout.includes('RELEASE_BLOCKED reason=changelog_missing')
  ? pass('release check blocks missing changelog section')
  : fail('release check blocks missing changelog section', JSON.stringify(releaseNoChangelog));

const releaseWrong = runReleaseProbe(releaseFixture('0.2.1'));
releaseWrong.exit === '2' && releaseWrong.stdout.includes('RELEASE_BLOCKED reason=unexpected_version')
  ? pass('release check blocks an unexpected stable version')
  : fail('release check blocks an unexpected stable version', JSON.stringify(releaseWrong));

const missingSkillFixture = releaseFixture();
delete missingSkillFixture['public/skills/site-setup-orchestrator/SKILL.md'];
const releaseMissingSkill = runReleaseProbe(missingSkillFixture);
releaseMissingSkill.exit === '2' && releaseMissingSkill.stdout.includes('RELEASE_BLOCKED reason=manifest_file_missing')
  ? pass('release check reports a missing core manifest file')
  : fail('release check reports a missing core manifest file', JSON.stringify(releaseMissingSkill));

const distMissingBase = releaseFixture();
const releaseDistMissing = runReleaseProbe({
  ...distMissingBase,
  'dist/skills/site-setup-orchestrator/SKILL.md': distMissingBase['public/skills/site-setup-orchestrator/SKILL.md'],
});
releaseDistMissing.exit === '2' && releaseDistMissing.stdout.includes('RELEASE_BLOCKED reason=manifest_file_missing')
  ? pass('release check reports a missing dist manifest file')
  : fail('release check reports a missing dist manifest file', JSON.stringify(releaseDistMissing));

const distDivergentBase = releaseFixture();
const releaseDistDivergent = runReleaseProbe({
  ...distDivergentBase,
  'dist/skills/site-setup-orchestrator/SKILL.md': '---\nname: site-setup-orchestrator\nversion: 0.2.0\n---\n# divergente',
  'dist/skills/site-setup-orchestrator/CHANGELOG.md': distDivergentBase['public/skills/site-setup-orchestrator/CHANGELOG.md'],
});
releaseDistDivergent.exit === '2' && releaseDistDivergent.stdout.includes('RELEASE_BLOCKED reason=dist_mismatch')
  ? pass('release check reports divergent dist content')
  : fail('release check reports divergent dist content', JSON.stringify(releaseDistDivergent));

const realRelease = spawnSync(process.execPath, [resolve('scripts/release-check.mjs')], {
  encoding: 'utf8', timeout: 30000,
});
const realReleaseLines = (realRelease.stdout ?? '').trim().split(/\r?\n/).filter(Boolean);
String(realRelease.status) === '0' && realReleaseLines.length === 1 &&
  /^RELEASE_OK version=0\.2\.0 checks=\d+$/.test(realReleaseLines[0] ?? '')
  ? pass('release check on the real tree passes')
  : fail('release check on the real tree passes', JSON.stringify({ exit: String(realRelease.status), lines: realReleaseLines }));

for (const result of results) {
  console.log(`${result.status.padEnd(4)} ${result.name}${result.detail ? ` — ${result.detail}` : ''}`);
}
const failures = results.filter((r) => r.status === 'FAIL');
const warnings = results.filter((r) => r.status === 'WARN');
console.log(`\n${results.length} checks: ${results.length - failures.length - warnings.length} PASS, ${failures.length} FAIL, ${warnings.length} WARN`);
process.exit(failures.length ? 1 : 0);
