# Implementation and QA

## Before changing code

- Confirm branch/working tree and preserve unrelated user changes.
- Read project instructions, package manifests, framework versions and available scripts.
- Identify routes, CSS approach, design system, component kit, icon/font setup, testing tools and preview commands.
- Define acceptance criteria for both appearance and behavior.
- Capture a screenshot baseline for existing UI if browser access is available.

## Implementation discipline

- Build vertical slices: structure → data/content → interactions → states → responsive behavior → polish.
- Reuse semantic tokens and components; avoid one-off CSS that accidentally leaks globally.
- Avoid `!important` chains, fragile selectors, duplicate state, unnecessary wrapper elements and unneeded dependencies.
- Reserve image/media dimensions and handle loading/fallbacks to avoid layout shift.
- Keep loading feedback proportional; don't hide an entire interface for a small request.
- Every visible control has an action and keyboard behavior.
- Don't use `href="#"` as a substitute for navigation; use proper links/actions.
- Preserve API behavior, auth, data ownership, billing and business rules.

## Verification layers

1. **Static:** lint, formatting, typecheck and build.
2. **Unit/integration:** component state, validation, transformation and data behavior.
3. **Component:** Storybook stories, interaction tests and accessible states where the project uses Storybook.
4. **End-to-end:** key paths via Playwright/Cypress or available browser.
5. **Visual:** screenshot comparison at stable viewports and states.
6. **Accessibility:** automated scan + manual keyboard/focus/semantics/zoom/reduced-motion review.
7. **Runtime:** console, network, performance, image/font loading and errors.

Run only tools that exist or that the user has authorized you to install. Do not imply a test ran because a dependency is listed in `package.json`.

## Minimum web viewport coverage

Start with 320–360, 375–430, 768–834, 1024–1280 and 1440+ CSS pixels, plus just before/after actual breakpoints. Add real supported devices/browsers where relevant. These are QA sample widths, not CSS breakpoint requirements.

Check layout, navigation, content wrapping, tables, charts, forms, drawers, dialogs, sticky bars, focus, scroll, safe areas and touch behavior.

## Minimum interaction coverage

- Pointer, keyboard and touch as supported.
- Tab/Shift+Tab, Enter, Space, Escape and arrow keys for relevant patterns.
- Forms: required/optional, invalid, pending, success, server error, retry and preserved values.
- Navigation, menu, popover, dropdown, modal, tabs, search, filters and pagination.
- Disabled/loading/selected/empty/offline/permission-denied states.
- High-risk actions: cancel, undo, confirmation and idempotency where relevant.

## Release gate

Do not call a UI complete unless:
- The acceptance criteria are met.
- No blocker remains in the tested scope.
- High-severity UX/accessibility/runtime issues are fixed or explicitly accepted.
- Relevant checks have run and results are reported.
- Visual evidence has been inspected when available.
- Known limitations and untested surfaces are disclosed.

Read `VISUAL-QA.md` for capture, inspection, defect recording and visual regression. Read `CONTENT-AND-LOCALIZATION.md` and `MOTION-AND-PERFORMANCE.md` when relevant.
