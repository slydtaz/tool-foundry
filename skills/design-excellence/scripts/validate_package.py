#!/usr/bin/env python3
"""Validate Design Excellence package metadata, local references, and an optional ZIP."""
from __future__ import annotations

import argparse
import json
import re
import zipfile
from pathlib import Path

NAME_RE = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def frontmatter(text: str) -> tuple[str, list[str]]:
    if not text.startswith("---\n"):
        raise ValueError("SKILL.md must start with YAML frontmatter")
    parts = text.split("---", 2)
    if len(parts) < 3:
        raise ValueError("Unclosed YAML frontmatter")
    return parts[1], parts[2]


def scalar(block: str, key: str) -> str | None:
    match = re.search(rf"(?m)^[ \t]*{re.escape(key)}:[ \t]*(.*?)[ \t]*$", block)
    if not match:
        return None
    value = match.group(1).strip()
    if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
        value = value[1:-1]
    return value


def validate(root: Path, zip_path: Path | None = None) -> dict:
    issues: list[str] = []
    skill_file = root / "SKILL.md"
    if not skill_file.is_file():
        return {"ok": False, "issues": ["SKILL.md missing"], "checked_files": 0}
    text = skill_file.read_text(encoding="utf-8")
    try:
        yaml, body = frontmatter(text)
    except ValueError as exc:
        return {"ok": False, "issues": [str(exc)], "checked_files": 1}

    name = scalar(yaml, "name")
    description = scalar(yaml, "description")
    compatibility = scalar(yaml, "compatibility")
    version = scalar(yaml, "version")
    if not name:
        issues.append("frontmatter name is missing")
    elif not NAME_RE.fullmatch(name):
        issues.append(f"invalid skill name: {name}")
    elif name != root.name:
        issues.append(f"skill name {name!r} does not match directory {root.name!r}")
    if not description:
        issues.append("frontmatter description is missing")
    elif len(description) > 1024:
        issues.append(f"description exceeds 1024 characters ({len(description)})")
    if compatibility and len(compatibility) > 500:
        issues.append(f"compatibility exceeds 500 characters ({len(compatibility)})")
    if not version:
        issues.append("metadata version is missing (or version field is absent)")

    combined_text = "\n".join(
        p.read_text(encoding="utf-8", errors="replace")
        for p in root.rglob("*.md") if p.is_file()
    )
    refs = set(re.findall(r"(?<![A-Za-z0-9_./-])((?:references|assets|scripts)/[A-Za-z0-9_./-]+)", combined_text))
    checked = 1
    for ref in sorted(refs):
        if ".." in Path(ref).parts:
            issues.append(f"unsafe relative reference: {ref}")
            continue
        if not (root / ref).is_file():
            issues.append(f"referenced file missing: {ref}")
        else:
            checked += 1

    if zip_path:
        if not zip_path.is_file():
            issues.append(f"ZIP not found: {zip_path}")
        else:
            try:
                with zipfile.ZipFile(zip_path) as archive:
                    bad = archive.testzip()
                    if bad:
                        issues.append(f"ZIP CRC failure: {bad}")
                    names = archive.namelist()
                    expected = any(n.endswith("/SKILL.md") or n == "SKILL.md" for n in names)
                    if not expected:
                        issues.append("ZIP does not contain SKILL.md")
            except zipfile.BadZipFile:
                issues.append("ZIP is corrupt or unreadable")

    return {
        "ok": not issues,
        "skill_name": name,
        "version": version,
        "description_length": len(description or ""),
        "compatibility_length": len(compatibility or ""),
        "checked_files": checked,
        "issues": issues,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--zip", type=Path, default=None)
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()
    result = validate(args.root.expanduser().resolve(), args.zip.expanduser().resolve() if args.zip else None)
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(f"{'PASS' if result['ok'] else 'FAIL'}: {result.get('skill_name', 'skill')} {result.get('version', '')}")
        print(f"Checked files: {result['checked_files']}")
        for issue in result["issues"]:
            print(f"- {issue}")
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
