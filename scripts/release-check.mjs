#!/usr/bin/env node
// Gate de release do Tool Foundry: uma linha de status, exit 0/2, sem segredo em saída.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const EXPECTED_VERSION = '0.2.0';
const RELEASE_MARKER = `## ${EXPECTED_VERSION} —`;
const SKILL_NAME = 'site-setup-orchestrator';
const SECRET_PATTERNS = [
  /ghp_[A-Za-z0-9]{20,}/,
  /github_pat_[A-Za-z0-9_]{20,}/,
  /sk-[A-Za-z0-9]{20,}/,
  /AIza[A-Za-z0-9_-]{20,}/,
  /AKIA[A-Z0-9]{16,}/,
  /ya29\.[A-Za-z0-9_-]{20,}/,
  /BW_SESSION\s*=/,
];
const TEXT_EXTENSIONS = new Set(['.md', '.json', '.mjs', '.ps1', '.html']);

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
let publicDir = null;
let distDir = null;
let probeMode = false;

function parseArgs(argv) {
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--public' && argv[i + 1]) {
      publicDir = resolve(process.cwd(), argv[i + 1]);
      probeMode = true;
      i += 1;
    } else if (argv[i] === '--dist' && argv[i + 1]) {
      distDir = resolve(process.cwd(), argv[i + 1]);
      i += 1;
    } else {
      throw new Error('bad_arguments');
    }
  }
  return probeMode;
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function frontmatterVersion(markdown) {
  const lines = markdown.split(/\r?\n/);
  if (lines[0]?.trim() !== '---') return null;
  const closing = lines.indexOf('---', 1);
  if (closing < 0) return null;
  const match = lines.slice(1, closing).join('\n').match(/^\s*version:\s*(\S+)\s*$/m);
  return match?.[1] ?? null;
}

function listTextFiles(root) {
  const found = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile() && TEXT_EXTENSIONS.has(entry.name.slice(entry.name.lastIndexOf('.')))) found.push(path);
    }
  };
  walk(root);
  return found;
}

function checkPublic() {
  let checks = 0;
  const catalog = readJson(join(publicDir, 'catalog/tools.json'));
  const index = readJson(join(publicDir, 'skills/index.json'));
  const tool = catalog.tools?.find((entry) => entry.id === SKILL_NAME);
  const skill = index.skills?.find((entry) => entry.name === SKILL_NAME);
  const skillDir = join(publicDir, 'skills', SKILL_NAME);
  const skillPath = join(skillDir, 'SKILL.md');
  if (!existsSync(skillPath) || !statSync(skillPath).isFile()) throw new Error('manifest_file_missing');
  const skillDoc = readFileSync(skillPath, 'utf8');
  checks += 4;
  const versions = [tool?.version, skill?.version, frontmatterVersion(skillDoc)];
  if (!tool || !skill || versions.some((version) => typeof version !== 'string')) {
    throw new Error('version_mismatch');
  }
  if (!versions.every((version) => version === versions[0])) throw new Error('version_mismatch');
  checks += 1;
  if (/-(?:alpha|beta|rc|pre)\b/i.test(versions[0])) throw new Error('prerelease_version');
  checks += 1;
  if (versions[0] !== EXPECTED_VERSION) throw new Error('unexpected_version');
  checks += 1;

  const changelogPath = join(skillDir, 'CHANGELOG.md');
  if (!existsSync(changelogPath) || !statSync(changelogPath).isFile()) throw new Error('manifest_file_missing');
  const changelog = readFileSync(changelogPath, 'utf8');
  checks += 1;
  if (!changelog.includes(RELEASE_MARKER)) throw new Error('changelog_missing');

  const files = skill.files;
  if (!Array.isArray(files) || files.length === 0) throw new Error('manifest_file_missing');
  const safeFiles = files.map((file) => {
    if (typeof file !== 'string' || file.includes('..') || file.startsWith('/') || /^[A-Za-z]:/.test(file)) {
      throw new Error('manifest_file_missing');
    }
    return file;
  });
  for (const file of safeFiles) {
    checks += 1;
    if (!existsSync(join(skillDir, file))) throw new Error('manifest_file_missing');
  }
  return { checks, skillDir, safeFiles };
}

function checkDist(skillDir, safeFiles, checks) {
  if (probeMode && !distDir) return checks;
  const target = distDir ?? join(repoRoot, 'dist');
  if (!existsSync(target)) throw new Error('dist_mismatch');
  for (const file of safeFiles) {
    const from = join(skillDir, file);
    const to = join(target, 'skills', SKILL_NAME, file);
    checks += 1;
    if (!existsSync(to) || !statSync(to).isFile()) throw new Error('manifest_file_missing');
    checks += 1;
    if (!existsSync(from) || !statSync(from).isFile()) throw new Error('manifest_file_missing');
    if (!readFileSync(from).equals(readFileSync(to))) throw new Error('dist_mismatch');
  }
  return checks;
}

function scanSecrets(roots, checks) {
  const seen = new Set();
  for (const root of roots) {
    for (const path of listTextFiles(root)) {
      const key = resolve(path);
      if (seen.has(key)) continue;
      seen.add(key);
      checks += 1;
      const content = readFileSync(path, 'utf8');
      if (SECRET_PATTERNS.some((pattern) => pattern.test(content))) throw new Error('secret_like_content');
    }
  }
  return checks;
}

function main() {
  try {
    parseArgs(process.argv.slice(2));
    publicDir ??= join(repoRoot, 'public');
    if (!existsSync(publicDir) || !statSync(publicDir).isDirectory()) throw new Error('public_missing');
    const { checks, skillDir, safeFiles } = checkPublic();
    const withDist = checkDist(skillDir, safeFiles, checks);
    const scanRoots = [publicDir];
    if (!probeMode || distDir) scanRoots.push(distDir ?? join(repoRoot, 'dist'));
    const total = scanSecrets(scanRoots, withDist);
    process.stdout.write(`RELEASE_OK version=${EXPECTED_VERSION} checks=${total}\n`);
    return 0;
  } catch (error) {
    const reason = error instanceof Error && /^[a-z_]+$/.test(error.message) ? error.message : 'internal_error';
    process.stdout.write(`RELEASE_BLOCKED reason=${reason}\n`);
    return 2;
  }
}

process.exit(main());
