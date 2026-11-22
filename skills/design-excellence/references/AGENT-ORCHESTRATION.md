# Agent orchestration playbook for design work

## Operating model

Design Excellence is the lead coordinator. Specialists are bounded contributors, not competing directors. Every delegated task must have one owner, a narrow scope, an evidence source and an explicit output.

## Recommended roles

| Role | Scope | Expected output | Default write permission |
|---|---|---|---|
| Design director (lead) | Product brief, design thesis, integration choices, conflict resolution, acceptance | One coherent direction and final sign-off | Yes, owns integration |
| Product/UX researcher | User task, audience evidence, friction and journey hypotheses | Evidence, assumptions, user stories, risk points | Read-only |
| Design systems specialist | Tokens, typography, spacing, color roles, component states, themes | Token/component gap report and proposed changes | Read-only first |
| Visual art director | Composition, brand, visual originality, imagery and hierarchy | Visual direction and critique | Read-only before selection |
| Interaction/motion specialist | State transitions, feedback, gesture, reduced motion and performance | Interaction/motion spec with timing and fallbacks | Read-only first |
| Accessibility reviewer | Semantics, keyboard, focus, contrast, zoom, announcements and assistive technology | Findings mapped to WCAG criteria and evidence | Read-only |
| Frontend implementer | Components and UI in the existing application architecture | Changes and tests | Sole writer for assigned files |
| Visual QA reviewer | Rendered screenshots, viewport matrix, functional behavior and regressions | Defect list with route, viewport, state, severity and evidence | Read-only |

Do not spawn every role for every task. A small local correction often needs only the lead plus one relevant reviewer. A broad redesign may justify research, visual direction, implementation and independent QA.

## Delegation contract

Send each agent a bounded brief containing:

1. Product, target users, task and explicit success condition.
2. Exact files/routes/components or screenshots to inspect.
3. Current design thesis, tokens, constraints and non-goals.
4. The assigned question, not an open-ended request to redesign everything.
5. Evidence required: file paths, screenshots, DOM observations, test output, WCAG success criteria, or measured performance.
6. Permission level: read-only by default; one named implementer owns writes.
7. Output shape: findings, severity, impact, recommended fix, uncertainty and evidence.

Do not send the entire project or unrelated user data when a small subset is sufficient. Do not include secrets, personal records or production customer data in an agent handoff.

## Conflict resolution

Resolve recommendations in this order:

1. Safety, privacy, legal constraints, accessibility and security.
2. User's actual task, explicit requirements and approved references.
3. Existing product brand, design system and platform conventions.
4. Usability evidence and observed user behavior.
5. Specific specialist expertise for its assigned area.
6. Personal aesthetic preference.

If two design specialists disagree, ask each to state the principle and evidence behind its recommendation. Choose one direction; do not average incompatible typography, spacing, motion or component systems.

## Parallelism rules

Parallelize independent read-only reviews. Do not parallelize edits to shared components, tokens, global styles, routing, or the same Figma frame. For Figma work, use one writer session per file and respect mandatory Figma tool prerequisites.

For independent implementation branches, require a clean handoff/diff, tests and named file ownership. Integrate changes serially and run visual regression after merges because independently correct components can create broken compositions together.

## Failure and fallback

- Specialist unavailable: use the local reference and mark it as fallback, not upstream invocation.
- Subagents unavailable: run passes sequentially.
- Browser unavailable: don't claim screenshot verification; use static checks and report the limitation.
- Figma unavailable: don't claim a Figma change; implement in code only if that is the requested deliverable.
- Specialist output conflicts with user/product constraints: follow the precedence rules and explain the rejected recommendation briefly.

## Handoff template

```markdown
## Design review handoff
- Product/surface: ...
- User task: ...
- Scope: ...
- Assigned review: ...
- Read-only or write owner: ...
- Constraints/non-goals: ...
- Evidence supplied: ...
- Required output: findings, severity, impact, recommendation, evidence, uncertainty
```

## Completion rule

A delegated review is not complete when an agent says "done". The lead must inspect the returned evidence, reconcile conflicting findings, map accepted changes to the design criteria, and perform final integration QA.
