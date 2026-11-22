# Integration catalog: design specialists and engineering tools

This is a routing catalogue, not a dependency list. Discover the installed version first. Load one specialist for the relevant workstream and read its own instructions. The summaries below explain the intended integration boundary; they are not a replacement for upstream procedures.

## Design intelligence and creative direction

### UI/UX Pro Max — Next Level Builder

- Source: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- Role: searchable design intelligence for product categories, visual styles, palettes, typography, UX guidance, icons, charts and stack-specific recommendations; includes a design-system generation workflow and local search data/scripts.
- Use it for: contextual options and evidence before choosing a visual system; targeted domain searches for `style`, `product`, `color`, `typography`, `ux`, `icons`, `chart`, and framework/stack guidance.
- Installed usage: read the installed skill first. If its bundled search script exists, use that installed path and current `--help`; don't assume the folder name/provider path.
- Official installation currently documents the `ui-ux-pro-max-cli` package and `uipro init --ai <provider>` flow. Provider names vary; verify the actual CLI's supported list. Example after explicit approval: `npx ui-ux-pro-max-cli init --ai codex`.
- Treat generated palettes/style picks as inputs, not authority. Existing brand requirements, user references, accessibility, platform patterns and product content win.

### Impeccable — Paul Bakaus

- Source: https://github.com/pbakaus/impeccable
- Documentation: https://impeccable.style/docs
- License declared upstream: Apache-2.0; verify current LICENSE/NOTICE before redistributing source files.
- Role: focused design commands for shaping, critiquing, auditing, polishing, hardening, simplifying, animating, typesetting and detecting visual anti-patterns.
- Use it for: a specific design pass (`shape`, `critique`, `audit`, `polish`, `harden`, `distill`, `animate`, etc.) or detector reports where supported. The actual command list can evolve; use only commands present in the installed version.
- Official install currently documents `npx impeccable install` and `npx impeccable update`. The installer may create hooks, install provider-specific adapters, and obtain a self-contained engine binary. Treat it as code execution and wait for explicit approval before running.
- Manual copy may omit hooks, subagents or custom commands. OpenCode's `/impeccable` command may require an additional command file; don't assume it exists merely because the skill folder is present.

### Anthropic Frontend Design

- Source: https://github.com/anthropics/skills/tree/main/skills/frontend-design
- Role: product-specific visual direction and production-grade frontend aesthetics: deliberate palette, type, layout, content, composition and restraint.
- Use it as the aesthetic lead for a new or substantially reshaped interface. Keep the project's own brand and explicit brief ahead of generic examples in any skill.
- Review the repository's `LICENSE.txt` before copying/redistributing any file. Prefer invoking the upstream skill rather than copying its body.

### Emil Kowalski — Design Engineering

- Source: https://github.com/emilkowalski/skills
- Role: high-quality motion, gestures, animation performance, native-feeling mobile web behavior and small interaction details.
- Useful upstream skills include `emil-design-eng`, `animate`, `animate-expo`, `review-animations`, `improve-animations`, `find-animation-opportunities`, `animation-performance`, `mobile-native`, and `break-ui`. Confirm exact current names in the repository.
- Use only for motion/interaction where it materially improves comprehension or feedback. Do not animate every surface.

## Product and prototyping tools

### Product Design

Use `get-context` before new ideation or image-to-code flows when its plugin is available; use `ideate` for image-based visual alternatives; `audit` for user-facing UX audit with fresh screenshots; `image-to-code` for a selected visual target; `design-qa` only after there is both a source target and rendered implementation; and `share` only when deployment/share is requested. Follow the plugin's browser and mode prerequisites. A static screenshot is not proof of keyboard, screen-reader, or runtime behavior.

### Figma

- Read `figma-use` before every `use_figma` operation.
- Use `figma-generate-design` to assemble composed UI from code/description; `figma-generate-library` for token/component library work; `figma-implement-motion` for motion translation; `figma-spec` for spec documents.
- Use the exact node/file context returned by Figma tools. Do not recreate a design system from guesses when the file already contains tokens or components.

### App-specific design systems

Use AppDeploy `frontend-design` only when working on an AppDeploy app. Use the framework/platform's own official design guidance when working in a native or specialized application. Don't transplant a Tailwind/web solution into SwiftUI, Jetpack Compose, JavaFX, WPF, or a desktop native application without adaptation.

## Frontend engineering and QA specialists

| Capability | Candidate | Boundary |
|---|---|---|
| Frontend implementation | `frontend-development` or host-native frontend skill | Implementation in the existing stack, not brand direction. |
| React code quality | `react-best-practices` | TSX structure, hooks, performance and code-level accessibility after React edits; not a visual design review. |
| Browser interaction and screenshots | Playwright, Browser tool, Chrome DevTools or host browser | Use only a real available browser; screenshots must be inspected. |
| Accessibility automation | `@axe-core/playwright`, Storybook accessibility addon, Lighthouse | Automated findings are partial; manual and assistive-tech checks remain necessary. |
| Component state and interaction | Storybook + current Vitest addon/testing integration | Use for reusable component states, interaction tests and isolated visual review. Prefer current Vitest-based integration where appropriate; older Storybook test runner may be superseded. |
| Visual regression | Playwright screenshot comparison, Chromatic, Percy or existing CI solution | Use baselines and stable viewport/font/data conditions; review false positives and update snapshots intentionally. |
| Performance | Lighthouse, browser performance panel, Web Vitals instrumentation | Measure before optimizing. Don't infer real user performance from a local build alone. |
| Design-system components | Existing project library; possibly Radix, shadcn/ui, Headless UI, React Aria, Material, native platform kits | Reuse the current stack first. A component gallery is not a design system by itself. |

Official references:
- Playwright accessibility testing: https://playwright.dev/docs/accessibility-testing
- Playwright screenshots: https://playwright.dev/docs/screenshots
- Storybook component testing: https://storybook.js.org/docs/writing-tests/component-testing
- Storybook Vitest integration: https://storybook.js.org/docs/writing-tests/integrations/vitest-addon
- axe-core: https://github.com/dequelabs/axe-core
- Lighthouse: https://developer.chrome.com/docs/lighthouse/overview
- Web Vitals: https://web.dev/articles/vitals

## Installed skills in a given runtime

The installed catalog is runtime-specific and changes over time. Search by capability, not only by exact names. Useful categories include:
- product strategy/research and UX audit;
- visual design / anti-slop / art direction;
- design tokens and component libraries;
- frontend implementation and code review;
- motion and interaction engineering;
- accessibility;
- screenshot/browser automation;
- component tests and visual regression.

If no specialist is available, use the procedures in this skill's references. Do not report an integration as used unless it was actually invoked.

## Licensing and provenance

The package contains original orchestration instructions, templates, scripts and summaries with links to upstream sources. It does not bundle third-party databases, proprietary assets, complete skill texts, binaries, detector engines, design tokens or screenshots. Check upstream license and notice requirements before copying anything into another deliverable.


## Additional specialist and coding-agent ecosystems

### More upstream design and frontend sources

- **UI/UX Pro Max:** provider adapters include a broader set of coding agents than the common Agent Skills paths. Use `uipro init --help` and the currently installed provider list; a supported provider adapter may create files that are not native Agent Skills. Source: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- **Impeccable:** current installer supports a number of coding environments and may create commands, hooks or provider adapters in addition to a skill. Inspect install output and generated files; manual copying does not reproduce every feature. Source: https://github.com/pbakaus/impeccable
- **Emil Kowalski skills:** use the exact relevant upstream skill for motion, design engineering, mobile-native behavior, UI library selection or animation review. Do not copy/repackage their content into this package. Source: https://github.com/emilkowalski/skills
- **Replit Agent:** supports project skills in `.agents/skills` and the Skills pane. Verify the workspace and scope; do not assume an undocumented global directory. Source: https://docs.replit.com/replitai/skills
- **Windsurf Cascade:** when native Agent Skills are unavailable in the target version, adapt only the specific approved rules/workflow needed. Cascade hooks are executable code and require separate security review; do not install hooks as part of a design skill by default. Source: https://docs.windsurf.com/
- **Mistral Vibe Code:** supports Agent Skills locations including `.vibe/skills` and `.agents/skills`; use `/skills` and `/reload` as documented by the current CLI. Source: https://docs.mistral.ai/vibe/code/cli/skills
- **Pi agent (coding agent):** supports `.pi/skills`, `~/.pi/agent/skills` and shared `.agents/skills`; project-level skill loading depends on project trust. Source: https://github.com/badlogic/pi-mono/blob/main/packages/coding-agent/docs/skills.md
- **Kilo Code:** supports `.kilo/skills`, `~/.kilo/skills` and shared `.agents/skills`; inspect skill filtering, current mode, priority and project trust. Source: https://kilo.ai/docs/customize/skills
- **Cline:** supports `.cline/skills` and `~/.cline/skills`; the Skills panel and slash picker expose discovered skills. Source: https://docs.cline.bot/customization/skills

### OpenAI agent runtimes

The same skill content can be used in more than one OpenAI surface, but packaging and mounting differ:

- **Codex app/CLI:** local Agent Skills directory discovery.
- **Responses API with Shell:** attach a skills bundle to the hosted/local shell tool according to the API's supported `environment.skills` format.
- **Agents API self-hosted sandbox:** place the skill in the sandbox and register its parent folder in `environment.capability_directories`.
- **Agent Plugins:** if distributing as a plugin, follow the current plugin manifest format and package the skill under the plugin's skills directory. A skill alone does not create MCP tools or a plugin server.

Sources: https://developers.openai.com/api/docs/guides/tools-skills and https://developers.openai.com/plugins/build/plugins

### Third-party ecosystems not to assume

Devin, Qoder, Trae, Hermes and other coding agents may be supported by an upstream installer or a product-specific instruction/import surface. Verify the current upstream provider identifier and output directory. If the host only supports repository instructions, generate a clearly labeled, reduced adapter rather than pretending it loaded this full skill with progressive disclosure and scripts.
