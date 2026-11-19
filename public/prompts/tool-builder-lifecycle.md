# Tool Foundry — Universal Build & Release Prompt

Give your coding agent one prompt. It must inspect the existing project,
identify the correct artifact type, find relevant tools, implement, test,
detect and fix errors, install, update, package and prepare the correct
release.

{{USER_REQUEST}}

## Required workflow

1. **Inspect** — Repo, host, versions, state, existing tools.
2. **Classify** — Skill, MCP, plugin, Mod, agent, hook or CLI.
3. **Discover** — Official docs, specialist tools, dependencies.
4. **Design** — Integration brief, permissions, acceptance tests.
5. **Implement** — Small slices, tests, safe defaults.
6. **Verify** — Build, types, tests, security and clean install.
7. **Release** — Package, semver, registry, install and update tests.
8. **Register** — Catalog entry, docs, changelog and maintenance.

## Authorization

Public npm publishing, GitHub releases, OAuth scopes, paid services and
production changes require the relevant user authorization. The agent should
continue independent work while waiting.

## Evidence

Do not invent test results, deployment status, or compliance claims.
Label facts, estimates, hypotheses, and unknowns separately.
