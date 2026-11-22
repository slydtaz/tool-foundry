#!/usr/bin/env python3
"""Read-only, offline inventory of locally discoverable design skills and UI QA tools."""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import sys
from pathlib import Path
from typing import Iterable

HOST_PATHS = {
    "codex": {"project": [".agents/skills"], "user": [".agents/skills"]},
    "claude-code": {"project": [".claude/skills"], "user": [".claude/skills"]},
    "opencode": {"project": [".opencode/skills", ".claude/skills", ".agents/skills"], "user": [".config/opencode/skills", ".claude/skills", ".agents/skills"]},
    "cursor": {"project": [".cursor/skills", ".agents/skills", ".claude/skills"], "user": [".cursor/skills", ".agents/skills"]},
    "copilot": {"project": [".github/skills", ".claude/skills", ".agents/skills"], "user": [".copilot/skills", ".agents/skills"]},
    "gemini-cli": {"project": [".gemini/skills", ".agents/skills"], "user": [".gemini/skills", ".agents/skills"]},
    "roo-code": {"project": [".roo/skills", ".agents/skills"], "user": [".roo/skills", ".agents/skills"]},
    "kiro": {"project": [".kiro/skills"], "user": [".kiro/skills"]},
    "antigravity": {"project": [".agents/skills"], "user": [".gemini/config/skills", ".agents/skills"]},
    "cline": {"project": [".cline/skills"], "user": [".cline/skills"]},
    "kilo-code": {"project": [".kilo/skills", ".agents/skills", ".claude/skills"], "user": [".kilo/skills", ".agents/skills", ".claude/skills"]},
    "pi": {"project": [".pi/skills", ".agents/skills"], "user": [".pi/agent/skills", ".agents/skills"]},
    "mistral-vibe": {"project": [".vibe/skills", ".agents/skills"], "user": [".vibe/skills", ".agents/skills"]},
    "replit-agent": {"project": [".agents/skills"], "user": []},
}

KNOWN_SKILLS = {
    "ui-ux-pro-max": "design intelligence and searchable design-system guidance",
    "impeccable": "design commands, critique, polish and anti-pattern detection",
    "frontend-design": "distinctive frontend visual direction",
    "emil-design-eng": "design engineering and motion",
    "animate": "motion design",
    "review-animations": "animation review",
    "product-design": "product design research, ideation or audit",
    "figma-use": "Figma tool workflow",
    "figma-generate-library": "Figma design-system library",
    "figma-implement-motion": "Figma motion implementation",
    "react-best-practices": "React implementation review",
    "design-excellence": "design orchestration, visual QA and integration routing",
}

PACKAGE_TOOLS = {
    "playwright": "browser automation and screenshot tests",
    "@playwright/test": "Playwright Test runner",
    "cypress": "browser end-to-end testing",
    "@axe-core/playwright": "automated accessibility checks in Playwright",
    "axe-core": "automated accessibility checks",
    "lighthouse": "performance/accessibility audits",
    "@storybook/react": "component documentation and isolated UI states",
    "storybook": "component documentation and isolated UI states",
    "@storybook/addon-a11y": "Storybook accessibility addon",
    "@storybook/addon-vitest": "Storybook component and interaction tests",
    "vitest": "unit/component tests",
    "chromatic": "visual testing and review",
    "@percy/cli": "visual regression service CLI",
    "react": "React project",
    "next": "Next.js project",
}


def skill_manifest_name(path: Path) -> str:
    try:
        content = (path / "SKILL.md").read_text(encoding="utf-8", errors="replace")[:8000]
    except OSError:
        return path.name
    match = re.search(r"(?m)^name:\s*[\"']?([a-z0-9][a-z0-9-]*)", content)
    return match.group(1) if match else path.name


def iter_skill_dirs(root: Path) -> Iterable[Path]:
    if not root.is_dir():
        return []
    found: list[Path] = []
    try:
        for child in root.iterdir():
            if child.is_dir() and (child / "SKILL.md").is_file():
                found.append(child)
            elif child.is_dir():
                # Allow one category level without recursively scanning a whole home directory.
                try:
                    for nested in child.iterdir():
                        if nested.is_dir() and (nested / "SKILL.md").is_file():
                            found.append(nested)
                except OSError:
                    continue
    except OSError:
        return []
    return found


def discover(project: Path, home: Path) -> dict:
    agent_paths: list[dict] = []
    skills_by_path: dict[str, dict] = {}
    for host, scopes in HOST_PATHS.items():
        for scope, relative_paths in scopes.items():
            base = project if scope == "project" else home
            for relative in relative_paths:
                root = (base / relative).resolve()
                if not root.is_dir():
                    continue
                agent_paths.append({"host": host, "scope": scope, "path": str(root)})
                for skill_dir in iter_skill_dirs(root):
                    key = str(skill_dir.resolve())
                    skills_by_path[key] = {
                        "name": skill_manifest_name(skill_dir),
                        "path": key,
                        "hosts": sorted(set([host] + skills_by_path.get(key, {}).get("hosts", []))),
                    }

    skill_items = sorted(skills_by_path.values(), key=lambda item: (item["name"], item["path"]))
    installed_names = {item["name"].lower() for item in skill_items}
    known = [
        {"id": name, "capability": capability, "detected": name in installed_names}
        for name, capability in KNOWN_SKILLS.items()
    ]

    commands = ["uipro", "impeccable", "codex", "claude", "opencode", "cursor", "cline", "gemini", "roo", "kiro", "pi", "vibe", "node", "npm", "npx", "python", "python3"]
    executables = {name: shutil.which(name) for name in commands}

    dependencies: dict[str, str] = {}
    package_json = project / "package.json"
    if package_json.is_file():
        try:
            package = json.loads(package_json.read_text(encoding="utf-8"))
            combined = {}
            combined.update(package.get("dependencies") or {})
            combined.update(package.get("devDependencies") or {})
            for name in PACKAGE_TOOLS:
                if name in combined:
                    dependencies[name] = str(combined[name])
        except (OSError, json.JSONDecodeError, AttributeError):
            dependencies["package.json"] = "present but could not be parsed"

    config_names = [".mcp.json", "mcp.json", ".vscode/mcp.json", ".cursor/mcp.json", ".storybook/main.ts", ".storybook/main.js", "AGENTS.md", "CLAUDE.md", ".windsurf/rules", ".windsurf/workflows", ".replit"]
    configs = [str(project / name) for name in config_names if (project / name).exists()]

    return {
        "project": str(project),
        "home": str(home),
        "note": "Filesystem-only inventory. A detected path or executable does not prove the host has enabled it; no network calls, commands, hooks, MCP connections, or secret reads were performed.",
        "agent_skill_roots": sorted(agent_paths, key=lambda item: (item["host"], item["scope"], item["path"])),
        "discovered_skills": skill_items,
        "known_design_skills": known,
        "executables": executables,
        "project_dependencies": dependencies,
        "project_config_files": configs,
        "discovery_limits": ["Skill directory presence is not proof of host activation.", "CLI presence is not proof of login, permission, or working integration.", "MCP config presence is not proof that the server can connect.", "Cloud/remote agents may not see local user-level files."],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--project", type=Path, default=Path.cwd(), help="Project root (default: current directory)")
    parser.add_argument("--home", type=Path, default=Path.home(), help="User home directory (default: current home)")
    parser.add_argument("--format", choices=["text", "json"], default="text")
    args = parser.parse_args()
    result = discover(args.project.expanduser().resolve(), args.home.expanduser().resolve())
    if args.format == "json":
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print("Design integration inventory")
        print(f"Project: {result['project']}")
        print(f"Home:    {result['home']}")
        print("\nDiscovered skills:")
        if not result["discovered_skills"]:
            print("  (none found in known directories)")
        for skill in result["discovered_skills"]:
            print(f"  - {skill['name']} [{', '.join(skill['hosts'])}] :: {skill['path']}")
        print("\nKnown design specialists:")
        for item in result["known_design_skills"]:
            status = "FOUND" if item["detected"] else "not found"
            print(f"  - {item['id']}: {status} — {item['capability']}")
        print("\nExecutables:")
        for name, path in result["executables"].items():
            if path:
                print(f"  - {name}: {path}")
        print("\nProject dependencies:")
        if not result["project_dependencies"]:
            print("  (no matching dependency detected in package.json)")
        for name, version in result["project_dependencies"].items():
            print(f"  - {name}: {version}")
        if result["project_config_files"]:
            print("\nRelevant project configs:")
            for path in result["project_config_files"]:
                print(f"  - {path}")
        print("\n" + result["note"])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
