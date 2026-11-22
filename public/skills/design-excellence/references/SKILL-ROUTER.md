# Skill router and orchestration rules

## Core method

Discover → classify → select → invoke → hand off → verify. A specialist is useful only when its instructions are available and it is actually invoked.

## Capability-to-specialist matrix

| Workstream | Lead when available | Secondary review | Do not delegate to |
|---|---|---|---|
| Product brief / intended task | Product Design `get-context`, UX research skill, or design lead | Product/design reviewer | Motion specialist before the task is understood |
| Design intelligence | UI/UX Pro Max | Brand/design reviewer | Frontend implementer guessing from a palette |
| Direction / visual originality | Anthropic Frontend Design | Impeccable `critique` | UI library catalog as creative director |
| Structure / layout / refinement | Impeccable | UI/UX Pro Max targeted search | More than one skill issuing broad contradictory restyles |
| UX flow and accessibility audit | Product Design `audit` or accessibility specialist | UX reviewer | `design-qa` without a source target + rendered implementation |
| Figma structure and system | Figma `figma-use` + exact Figma subskill | Figma/brand reviewer | An agent that hasn't read mandatory Figma prerequisites |
| Frontend implementation | Project's frontend skill / developer agent | React/framework code reviewer | Visual style skill rewriting domain logic |
| Motion | Emil / Figma motion / native platform specialist | Motion/performance reviewer | General frontend agent inventing physics or animating all controls |
| Component behavior | Storybook / component testing | Accessibility reviewer | Static screenshot as only evidence |
| Visual QA and regression | Playwright/browser + baseline comparison | Independent visual reviewer | The agent that only inspected its own source without rendering |
| Localization / edge content | i18n/content specialist | Native-language reviewer | CSS-only reviewer |

## Minimal specialist bundles

### New web surface
1. Brief/context owner.
2. UI/UX Pro Max if installed for targeted design intelligence.
3. One creative lead: Impeccable or Anthropic Frontend Design, selected for the needed workflow. Avoid asking both to create conflicting complete systems.
4. Frontend implementation owner.
5. One independent visual/accessibility QA pass.

### Small polish / bug fix
1. Inspect existing UI and locate exact problem.
2. Invoke only the relevant Impeccable command or local specialist (for example typography, spacing, interaction or responsive).
3. Make the minimal correction and retest the affected state and nearby breakpoints.

### Existing flow audit
1. Capture current flow and all relevant states.
2. Use Product Design `audit` or an equivalent screenshot-grounded audit.
3. Record severity, evidence, affected users and recommended correction.
4. Implement only when requested or approved.

### Design system / Figma library
1. Inventory current tokens, components, usages and exceptions.
2. Use `figma-use` prerequisites and `figma-generate-library` when Figma is the deliverable.
3. Reconcile code and design tokens; don't create duplicate components or variables.
4. Validate representative variants, modes and responsive behavior.

## Avoid orchestration failure

- Don't load five skills that all claim to be the design lead. Assign distinct roles.
- Don't copy every specialist into one giant prompt. Load only the needed skill and relevant references.
- Don't ask multiple agents to edit overlapping files. One implementation owner owns changes; others review.
- Don't accept conflicting design directions as a compromise. Resolve them using brief, brand, platform, and user evidence.
- Don't wait for user approval on every small step. Ask only when a decision is material and cannot be safely inferred.
- Don't use subagents if the host doesn't provide them. Perform the review stages sequentially.
- Don't report subagents, tools, tests, or screenshots that didn't run.

## Precedence when guidance conflicts

1. Safety, privacy, legal obligations, platform requirements and accessibility constraints.
2. Explicit user brief, real product behavior, approved reference and acceptance criteria.
3. Existing brand/design system and product conventions.
4. Platform-native patterns and verified framework constraints.
5. Most specific compatible specialist instruction for the current subtask.
6. General aesthetic preference.

When two specialists disagree, describe the conflict in one sentence, choose the rule that best fits the above hierarchy, and continue. Don't average incompatible systems into an incoherent compromise.
