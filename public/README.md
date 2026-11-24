# Tool Foundry catalog data

This is the canonical registry data for Tool Foundry. Each entry records an
artifact's type, ecosystem, versions, source, install/update/remove commands,
dependencies, license, permissions, auth, security review, tests and known
limitations.

## Autonomous Product Founder

- **Type:** Skill (OpenCode)
- **ID:** `autonomous-product-founder`
- **Name:** Autonomous Product Founder
- **Version:** 0.1.0-alpha.8
- **Ecosystem:** OpenCode
- **Status:** alpha
- **Source:** `skills/autonomous-product-founder/SKILL.md`
- **Catalog:** `https://tool-foundry-seven.vercel.app/skills/`
- **Description:** Use when discovering, evaluating, planning, building, validating, monetizing, launching, or improving a digital product or website end-to-end. Coordinates research, tools, design, engineering, security, privacy, QA, deployment, and growth with evidence-based gates. Includes a founder-motive audit, saturated-market checks, tool-efficiency discovery, and adaptive decisioning driven by real consented data with hard ethical guardrails.

## Install

Add this URL to the `skills` array in `opencode.json` or `opencode.jsonc` (merge, do not replace):

```json
{
  "$schema": "https://opencode.ai/config.json",
  "skills": ["https://tool-foundry-seven.vercel.app/skills/"]
}
```

Then restart OpenCode and invoke `@autonomous-product-founder`.

## Version history

| Version | Date | Change |
|---------|------|--------|
| 0.1.0-alpha.8 | 2026-11-24 | Added Phase 4.5 for adaptive decisioning from real consented data: source inventory, hierarchy of truth, 11-field rule card, hard price/discrimination guardrails, experiment power gate, shadow mode, kill switch, opt-out and audit log. Two new reference files; growth, finance, security and static tests updated. |
| 0.1.0-alpha.7 | 2026-11-24 | Added Founder Motive Audit and saturated-category checkpoint before build, tool-efficiency discovery (including RTK verification), AdSense-first reality checks and operational/MCP verification lessons. Two new reference files; static tests updated. |
| 0.1.0-alpha.6 | 2026-11-21 | Renamed owner-readiness.md to owner-readiness-guide.md (typo fix in index.json). Published service-hub-connector skill. All 41 catalog smoke tests pass. |
| 0.1.0-alpha.5 | 2026-11-19 | Added Growth & Metrics (North Star, growth strategies), Resilience & Backup (backup, disaster recovery, scalability), Accessibility & SEO (WCAG 2.2, SEO checklist), and Decision Log (ADR). Total: 17 reference files. |
| 0.1.0-alpha.4 | 2026-11-19 | Added Founder Control Center, Owner Readiness Engine, Competitive Intelligence, Product/Platform Selection, Incident Response, Management Platform Discovery, Communication Modes, Financial Intelligence, User Analytics, Feedback, Security/Privacy, and Lifecycle Automation modules. Total: 14 new reference files. |
| 0.1.0-alpha.3 | 2026-11-19 | Added multi-agent compatibility (Claude Code, Codex, Cursor, Copilot) via the Agent Skills standard. Moved Quality Gates, Failure Recovery and Tool Types to `references/` for progressive disclosure. Added `compatibility` and `license` frontmatter fields. |
| 0.1.0-alpha.2 | 2026-11-19 | Cleaned distribution: removed the capture preamble so SKILL.md starts with valid YAML frontmatter, replaced the AppDeploy origin with the Vercel catalog URL, and bumped the catalog version to force an OpenCode cache refresh. |
| 0.1.0-alpha.1 | 2026-11-19 | Initial release based on the original remote catalog; improved with quality gates, failure recovery, tool-type table and a "when not to use" section. |
