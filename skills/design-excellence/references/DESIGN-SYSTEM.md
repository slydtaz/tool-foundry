# Design system engineering

## 1. Foundations

Use an existing design system as the source of truth. Map actual tokens and usages before proposing new ones. A design system is a set of decisions and contracts, not merely colors and button styles.

Document:
- Brand/design thesis and the design principles it implies.
- Semantic color roles for canvas, elevated surface, text, muted text, borders, focus, selected, success, warning and danger.
- Typography roles, supported weights, fluid scales where appropriate, line-height and maximum reading measure.
- Spacing scale, layout grid, containers, breakpoints, density levels and safe areas.
- Shape/radius, border, elevation, shadow and layering rules.
- Icon family, illustration/photo art direction, chart styles and licensed font/assets.
- Motion rules and reduced-motion behavior.
- Theme modes and contrast-safe variants.

Do not create dozens of tokens for a one-screen feature. Introduce tokens when a decision repeats, has semantic meaning or needs theming.

## 2. Tokens

- Prefer semantic aliases (`text.primary`, `surface.canvas`, `border.subtle`) over direct palette values in components.
- Keep primitive palette and semantic tokens distinct if the project uses both.
- Ensure text/background pairings meet contrast in each theme and state.
- Define disabled, selected, hover, pressed, focus, error, success and warning roles explicitly.
- Ensure chart/data colors have redundant visual encoding beyond hue.
- Avoid accidental contrast regressions caused by opacity, blur, transparency or image overlays.
- Avoid one-off hardcoded values unless they are a deliberate local exception.

## 3. Component contracts

For every reusable component define:
- Purpose and when not to use it.
- API/props, allowed variants and composition rules.
- Default, hover, focus-visible, pressed, selected, disabled, loading, error and responsive states where relevant.
- Keyboard and screen-reader behavior.
- Content constraints and overflow handling.
- Design token dependencies.
- Tests/stories/examples that demonstrate representative states.

Prefer a small number of meaningful variants. Don't create a variant for arbitrary styling values. Keep design and component API aligned.

## 4. Composition patterns

Use a component hierarchy that matches visual and semantic responsibility:
- Foundations: color, type, spacing, icons, motion, breakpoints.
- Primitives: buttons, links, inputs, typography, icons, surfaces.
- Patterns: navigation, form groups, cards, tables, filters, dialogs, toasts, empty states.
- Templates: page layouts and repeatable product sections.
- Screens: compose templates and real data.

A shared component should not be forced into every context. Reuse when it preserves semantics, accessibility, visual language and maintainability; create a separate composition when responsibilities differ.

## 5. Theming and dark mode

- Use tokens rather than duplicating component styles.
- Test contrast and image treatment separately for each theme.
- Preserve user/system preference and avoid flash of wrong theme when feasible.
- Make charts, focus rings, overlays and disabled states legible in all supported modes.
- Don't simply invert colors; elevations and semantic roles often need remapping.

## 6. Design/code parity

If both Figma and code exist:
- Compare token names/values, component anatomy, variant names and state behavior.
- Identify source of truth for each token and document ownership.
- Use Code Connect when it is configured and useful.
- Don't manually overwrite Figma variables or code tokens without understanding their relationships.
- Record exceptions and avoid drift through snapshots, docs or CI where appropriate.

## 7. Library selection

Before adopting a UI or icon library, inspect the current project, maintenance, license, bundle weight, accessibility behavior, theme support, styling model, framework compatibility and customization limits. Prefer existing/native primitives when they meet requirements. Do not add shadcn/ui, Radix, Material, React Aria, Headless UI or another kit just because it is fashionable.
