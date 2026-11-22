from pathlib import Path
import json
import os
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
PYTHON = sys.executable

class DesignExcellencePackageTests(unittest.TestCase):
    def test_skill_manifest_has_portable_identity_and_current_version(self):
        text = (ROOT / 'SKILL.md').read_text(encoding='utf-8')
        self.assertTrue(text.startswith('---\n'))
        self.assertRegex(text, r'(?m)^name: design-excellence$')
        self.assertRegex(text, r'(?m)^  version: "2\.1\.0"$')
        self.assertIn('Use when', text)

    def test_integration_catalog_covers_specialists_and_tooling(self):
        content = '\n'.join(p.read_text(encoding='utf-8').lower() for p in (ROOT / 'references').glob('*.md'))
        for term in ['ui/ux pro max', 'impeccable', 'codex', 'claude code', 'storybook', 'playwright', 'axe', 'antigravity', 'kiro', 'cline', 'kilo code', 'pi agent', 'mistral vibe', 'replit agent', 'windsurf', 'responses api', 'cline', 'kilo code']:
            self.assertIn(term, content)

    def test_discovery_script_detects_skill_without_executing_tools(self):
        with tempfile.TemporaryDirectory() as temp:
            project = Path(temp) / 'project'
            home = Path(temp) / 'home'
            skill_dir = project / '.agents' / 'skills' / 'impeccable'
            skill_dir.mkdir(parents=True)
            (skill_dir / 'SKILL.md').write_text('---\nname: impeccable\ndescription: test\n---\n', encoding='utf-8')
            (project / 'package.json').write_text(json.dumps({'devDependencies': {'playwright': '^1.0', '@axe-core/playwright': '^4.0'}}), encoding='utf-8')
            completed = subprocess.run([PYTHON, str(ROOT / 'scripts' / 'discover_design_integrations.py'), '--project', str(project), '--home', str(home), '--format', 'json'], capture_output=True, text=True, check=True)
            report = json.loads(completed.stdout)
            self.assertTrue(any(x['name'] == 'impeccable' for x in report['discovered_skills']))
            self.assertEqual(report['project_dependencies']['playwright'], '^1.0')
            self.assertIn('note', report)

    def test_package_validator_passes_and_flags_missing_reference(self):
        valid = subprocess.run([PYTHON, str(ROOT / 'scripts' / 'validate_package.py'), '--root', str(ROOT), '--json'], capture_output=True, text=True)
        self.assertEqual(valid.returncode, 0, valid.stdout + valid.stderr)
        report = json.loads(valid.stdout)
        self.assertTrue(report['ok'], report['issues'])
        with tempfile.TemporaryDirectory() as temp:
            copy = Path(temp) / 'design-excellence'
            import shutil
            shutil.copytree(ROOT, copy, ignore=shutil.ignore_patterns('__pycache__'))
            target = copy / 'references' / 'ANTI-SLOP.md'
            target.unlink()
            bad = subprocess.run([PYTHON, str(copy / 'scripts' / 'validate_package.py'), '--root', str(copy), '--json'], capture_output=True, text=True)
            bad_report = json.loads(bad.stdout)
            self.assertNotEqual(bad.returncode, 0)
            self.assertFalse(bad_report['ok'])

    def test_installer_dry_run_and_backup_replace(self):
        with tempfile.TemporaryDirectory() as temp:
            project = Path(temp) / 'project'
            home = Path(temp) / 'home'
            project.mkdir()
            home.mkdir()
            command = [PYTHON, str(ROOT / 'scripts' / 'install_skill.py'), '--agent', 'codex', '--scope', 'project', '--project', str(project)]
            dry = subprocess.run(command + ['--dry-run'], capture_output=True, text=True)
            self.assertEqual(dry.returncode, 0, dry.stderr)
            target = project / '.agents' / 'skills' / 'design-excellence'
            self.assertFalse(target.exists())
            first = subprocess.run(command, capture_output=True, text=True)
            self.assertEqual(first.returncode, 0, first.stderr)
            self.assertTrue((target / 'SKILL.md').is_file())
            (target / 'LOCAL-NOTE.txt').write_text('preserve in backup', encoding='utf-8')
            blocked = subprocess.run(command, capture_output=True, text=True)
            self.assertEqual(blocked.returncode, 2)
            replaced = subprocess.run(command + ['--replace'], capture_output=True, text=True)
            self.assertEqual(replaced.returncode, 0, replaced.stderr)
            backups = list(target.parent.glob('design-excellence.backup-*'))
            self.assertEqual(len(backups), 1)
            self.assertTrue((backups[0] / 'LOCAL-NOTE.txt').is_file())

    def test_required_quality_references_exist(self):
        for name in ['MOTION-AND-PERFORMANCE.md', 'CONTENT-AND-LOCALIZATION.md', 'VISUAL-QA.md', 'AGENT-INTEGRATION.md', 'INTEGRATION-CATALOG.md', 'AGENT-ORCHESTRATION.md']:
            self.assertTrue((ROOT / 'references' / name).exists(), name)


    def test_installer_supports_new_native_agent_skill_hosts(self):
        with tempfile.TemporaryDirectory() as temp:
            project = Path(temp) / 'project'
            home = Path(temp) / 'home'
            project.mkdir()
            home.mkdir()
            cases = {
                'cline': project / '.cline' / 'skills' / 'design-excellence',
                'kilo-code': project / '.kilo' / 'skills' / 'design-excellence',
                'pi': project / '.pi' / 'skills' / 'design-excellence',
                'mistral-vibe': project / '.vibe' / 'skills' / 'design-excellence',
                'replit-agent': project / '.agents' / 'skills' / 'design-excellence',
            }
            for agent, target in cases.items():
                cmd = [PYTHON, str(ROOT / 'scripts' / 'install_skill.py'), '--agent', agent, '--scope', 'project', '--project', str(project)]
                result = subprocess.run(cmd, capture_output=True, text=True)
                self.assertEqual(result.returncode, 0, f'{agent}: {result.stderr}')
                self.assertTrue((target / 'SKILL.md').is_file(), agent)
            replit_user = subprocess.run([PYTHON, str(ROOT / 'scripts' / 'install_skill.py'), '--agent', 'replit-agent', '--scope', 'user', '--home', str(home)], capture_output=True, text=True)
            self.assertEqual(replit_user.returncode, 2)
            self.assertIn('no documented user-scope destination', replit_user.stderr)

    def test_discovery_finds_cline_kilo_pi_and_vibe_directories(self):
        with tempfile.TemporaryDirectory() as temp:
            project = Path(temp) / 'project'
            home = Path(temp) / 'home'
            for directory, name in [
                ('.cline/skills/critique', 'critique'),
                ('.kilo/skills/design-tokens', 'design-tokens'),
                ('.pi/skills/motion', 'motion'),
                ('.vibe/skills/frontend', 'frontend'),
            ]:
                path = project / directory
                path.mkdir(parents=True)
                (path / 'SKILL.md').write_text(f'---\nname: {name}\ndescription: test\n---\n', encoding='utf-8')
            result = subprocess.run([PYTHON, str(ROOT / 'scripts' / 'discover_design_integrations.py'), '--project', str(project), '--home', str(home), '--format', 'json'], capture_output=True, text=True, check=True)
            report = json.loads(result.stdout)
            names = {item['name'] for item in report['discovered_skills']}
            self.assertTrue({'critique', 'design-tokens', 'motion', 'frontend'}.issubset(names))

    def test_no_claim_of_universal_agent_support(self):
        text = (ROOT / 'SKILL.md').read_text(encoding='utf-8').lower()
        self.assertIn('do not assume', text)
        self.assertIn('verify', text)

if __name__ == '__main__':
    unittest.main(verbosity=2)
