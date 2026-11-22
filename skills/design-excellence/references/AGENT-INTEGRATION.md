# Agent compatibility, integration and installation

Design Excellence uses the open Agent Skills format, but the host determines discovery, invocation, permissions, script execution, reference loading, subagents and cloud availability. A folder copied to disk is only an installed file bundle; it is not automatically enabled in every UI or remote session.

## Native or compatibility Agent Skills support

The following paths are documented by the respective hosts as of 21 November 2026. Re-check the linked current documentation before automating installs because paths and precedence can change.

| Host | Project/workspace path | User/global path | Notes |
|---|---|---|---|
| OpenAI Codex | `.agents/skills/<id>/` | `~/.agents/skills/<id>/` | Shared Agent Skills format; start a new session if discovery is cached. |
| Claude Code | `.claude/skills/<id>/` | `~/.claude/skills/<id>/` | Supports skill frontmatter and invocation controls. Claude.ai imports/uses skills through a different product flow. |
| OpenCode | `.opencode/skills/<id>/`, `.agents/skills/`, `.claude/skills/` | `~/.config/opencode/skills/<id>/`, `~/.agents/skills/`, `~/.claude/skills/` | Invokes through its `skill` tool; `@design-excellence` is a prompt-level shortcut, not universal syntax. |
| Cursor | `.cursor/skills/<id>/`, `.agents/skills/<id>/` | `~/.cursor/skills/<id>/`, `~/.agents/skills/<id>/` | Also reads Claude/Codex directories in current versions. Only `~/.cursor/skills` syncs to Cloud Agents; repository skills are preferred for cloud/remote workers. |
| GitHub Copilot | `.github/skills/<id>/`, `.agents/skills/<id>/`, `.claude/skills/<id>/` | `~/.copilot/skills/<id>/`, `~/.agents/skills/<id>/` | Availability differs between VS Code, CLI, cloud agent and code review. Verify the target surface. |
| Gemini CLI | `.gemini/skills/<id>/`, `.agents/skills/<id>/` | `~/.gemini/skills/<id>/`, `~/.agents/skills/<id>/` | May request consent when activating a skill and reading bundled files. |
| Roo Code | `.roo/skills/<id>/`, `.agents/skills/<id>/` | `~/.roo/skills/<id>/`, `~/.agents/skills/<id>/` | Mode-specific support can differ; test in the active mode. |
| Kiro | `.kiro/skills/<id>/` | `~/.kiro/skills/<id>/` | Confirm whether the target Kiro surface supports project or personal skills. |
| Google Antigravity | `.agents/skills/<id>/` | `~/.gemini/config/skills/<id>/` | Some versions also recognize a legacy `.agent/skills` path. |
| Cline | `.cline/skills/<id>/` | `~/.cline/skills/<id>/` | Skill list and slash invocation are available in the Cline Skills UI. |
| Kilo Code | `.kilo/skills/<id>/`, `.agents/skills/<id>/`; Claude compatibility may be enabled | `~/.kilo/skills/<id>/`, `~/.agents/skills/<id>/` | Shared skill pool; precedence and mode-specific behavior changed in newer platform versions. |
| Pi agent (coding agent) | `.pi/skills/<id>/`, `.agents/skills/<id>/` | `~/.pi/agent/skills/<id>/`, `~/.agents/skills/<id>/` | Project skills are only loaded after the project is trusted. Settings and CLI can add skill paths. |
| Mistral Vibe Code | `.vibe/skills/<id>/`, `.agents/skills/<id>/` | `~/.vibe/skills/<id>/`, `~/.agents/skills/<id>/` | Reload with `/reload` if changes are not detected; skill filters may disable it. |
| Mistral Vibe Work | Personal/workspace skills are managed in the Work UI under Context → Skills; publishing to Vibe may be a separate step. | Product-managed; no local filesystem path assumed. |

### Agents and platforms with a different integration model

| Platform | Supported integration path | Limitation / safe approach |
|---|---|---|
| Replit Agent | `/.agents/skills/<id>/` in the project; can also add through the Skills pane. | Replit documents project-level `.agents/skills`; global user path is not specified in the referenced guide, so this package installer only supports project scope. |
| Windsurf Cascade | Adapt the workflow into project rules/workflows or use a provider adapter from an upstream design tool when its current installer lists Windsurf. | This is not proof of native Agent Skills support or full parity. Keep the portable `SKILL.md` as source of truth and generate a smaller host-specific rules/workflow only when requested. |
| Devin and other hosted coding agents | Use documented repository instructions, skill import, or provider adapter if the current product exposes one. | Hosted systems may ignore local home directories; place approved instructions in the repository or import through the product UI. |
| OpenAI Responses API / Agents API | Mount the skill bundle in a hosted/local shell or expose its parent folder through `environment.capability_directories` in a self-hosted Agents API sandbox. | This is runtime skill mounting, not the same as installing a Codex desktop skill. Follow API-specific file size, sandbox and capability directory requirements. |
| Claude.ai / Claude plugins | Use Claude's supported custom-skill or plugin upload/import flow. Claude Code's `.claude/skills` folder is not the Claude.ai import mechanism. | Check the current product and workspace plan controls; don't claim the local skill has been imported just because the ZIP exists. |

## Invocation: use the host's real mechanism

- Codex: discover from the current session's skill list; the user may invoke `$design-excellence` when supported.
- Claude Code: automatic skill activation or `/design-excellence` when the skill is discovered.
- OpenCode: use the `skill` tool with exact ID `design-excellence`, or mention `@design-excellence`; inspect skill permissions.
- Cursor: automatic discovery or `/design-excellence`; use it as a Custom Mode only when the user explicitly wants persistent session context.
- Cline: activate from the Skills panel or slash menu.
- Kilo Code: ensure the active mode allows the skill; invoke from the Skills command list.
- Pi: `/skill:design-excellence` when skill commands are enabled; explicit `--skill` can add a path.
- Mistral Vibe Code: `/design-excellence` or select from `/skills`, subject to enabled/disabled filters.
- Other platforms: consult the host's own skill discovery UI or docs; do not extrapolate syntax.

## Bundled discovery utility

From the skill root, run:

```bash
python scripts/discover_design_integrations.py --project . --format text
```

The scan is filesystem-only and read-only. It reports candidate skills, common host roots, executables, project dependencies and selected configuration filenames. It does not run CLIs, connect to MCP servers, inspect browser sessions, read secret values, establish authentication, or prove that any agent has enabled a skill.

Interpret results as three separate states:

1. **Present on disk:** manifest/directory or executable was found.
2. **Visible to host:** host's skill panel/list/config confirms discovery and no filtering/permission blocks it.
3. **Invoked and verified:** the current session loaded the relevant specialist or successfully used the required tool.

Never promote state 1 to state 3.

## Specialist delegation

When subagents/custom agents exist, follow `references/AGENT-ORCHESTRATION.md`. If unavailable, the lead agent performs the same reviews sequentially. Tool names and subagent syntax are host-specific; discover them at runtime.

## Safe install and update

- Prefer project-local installs for reproducibility. Use the host-specific installer target, not an assumed universal directory.
- Run `python scripts/install_skill.py --agent <id> --scope project --dry-run` before copying.
- Existing destinations are never overwritten without `--replace`; inspect the backup before deleting it.
- The installer copies only this package. It does not install UI/UX Pro Max, Impeccable, hooks, browser extensions, agent plugins, MCP servers, or external dependencies.
- Third-party installers can download binaries, modify hooks/configuration or run scripts. Inspect source, version, license, network activity and side effects, and obtain approval before running.
- For cloud/remote agents, verify that the repository-level or product-import path is supported; local global skills may not propagate.

## Authoritative documentation

- Codex: https://developers.openai.com/codex/skills/
- Claude Code: https://docs.anthropic.com/en/docs/claude-code/skills
- OpenCode: https://opencode.ai/docs/skills/
- Cursor: https://cursor.com/docs/skills
- GitHub Copilot: https://docs.github.com/en/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/add-skills
- Gemini CLI: https://geminicli.com/docs/cli/skills/
- Roo Code: https://roocode.com/docs/features/skills/
- Kiro: https://kiro.dev/docs/skills/
- Antigravity: https://antigravity.google/docs/skills
- Cline: https://docs.cline.bot/customization/skills
- Kilo Code: https://kilo.ai/docs/customize/skills
- Pi: https://github.com/pi0/pi-mono (packages/coding-agent/docs/skills.md)
- Mistral Vibe Code: https://docs.mistral.ai/vibe/code/cli/skills
- OpenAI API skills: https://developers.openai.com/api/docs/guides/tools-skills
- Replit Agent skills: https://docs.replit.com/replitai/skills
