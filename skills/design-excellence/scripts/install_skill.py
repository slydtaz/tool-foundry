#!/usr/bin/env python3
"""Install this skill into a documented Agent Skills directory; backup before replacement."""
from __future__ import annotations

import argparse
import shutil
import sys
from datetime import datetime
from pathlib import Path

DESTINATIONS = {
    "codex": {"project": ".agents/skills", "user": ".agents/skills"},
    "claude-code": {"project": ".claude/skills", "user": ".claude/skills"},
    "opencode": {"project": ".opencode/skills", "user": ".config/opencode/skills"},
    "cursor": {"project": ".cursor/skills", "user": ".cursor/skills"},
    "copilot": {"project": ".github/skills", "user": ".copilot/skills"},
    "gemini-cli": {"project": ".gemini/skills", "user": ".gemini/skills"},
    "roo-code": {"project": ".roo/skills", "user": ".roo/skills"},
    "kiro": {"project": ".kiro/skills", "user": ".kiro/skills"},
    "antigravity": {"project": ".agents/skills", "user": ".gemini/config/skills"},
    "cline": {"project": ".cline/skills", "user": ".cline/skills"},
    "kilo-code": {"project": ".kilo/skills", "user": ".kilo/skills"},
    "pi": {"project": ".pi/skills", "user": ".pi/agent/skills"},
    "mistral-vibe": {"project": ".vibe/skills", "user": ".vibe/skills"},
    "replit-agent": {"project": ".agents/skills", "user": None},
    "universal": {"project": ".agents/skills", "user": ".agents/skills"},
}


def install(source: Path, destination: Path, dry_run: bool = False, replace: bool = False) -> tuple[Path, Path | None]:
    if not (source / "SKILL.md").is_file():
        raise FileNotFoundError(f"Source is not a skill folder: {source}")
    backup = None
    if destination.exists():
        if not replace:
            raise FileExistsError(f"Destination already exists; inspect it or pass --replace: {destination}")
        stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
        backup = destination.with_name(destination.name + ".backup-" + stamp)
        if dry_run:
            return destination, backup
        shutil.copytree(destination, backup)
        shutil.rmtree(destination)
    if dry_run:
        return destination, backup
    destination.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(source, destination, ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
    return destination, backup


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--agent", choices=sorted(DESTINATIONS), required=True)
    parser.add_argument("--scope", choices=["project", "user"], default="project")
    parser.add_argument("--project", type=Path, default=Path.cwd())
    parser.add_argument("--home", type=Path, default=Path.home())
    parser.add_argument("--source", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--replace", action="store_true", help="Back up and replace an existing copy")
    args = parser.parse_args()
    base = args.project.expanduser().resolve() if args.scope == "project" else args.home.expanduser().resolve()
    relative_destination = DESTINATIONS[args.agent].get(args.scope)
    if relative_destination is None:
        print(f"ERROR: {args.agent} has no documented {args.scope}-scope destination; use --scope project.", file=sys.stderr)
        return 2
    destination = base / relative_destination / args.source.name
    try:
        target, backup = install(args.source.expanduser().resolve(), destination, args.dry_run, args.replace)
    except (OSError, FileExistsError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2
    action = "Would install" if args.dry_run else "Installed"
    print(f"{action} {args.source.name} for {args.agent} ({args.scope}) at: {target}")
    if backup:
        print(f"Backup: {backup}")
    if args.dry_run:
        print("Dry run only; no files changed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
