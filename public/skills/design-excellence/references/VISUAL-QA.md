# Visual and interaction QA playbook

## Evidence capture

1. Use the current app state and real running route; record environment, browser, viewport, theme, locale and test data.
2. Capture baseline screenshots before a redesign or refactor.
3. Capture actual rendered output after implementation. Inspect the saved screenshot itself; reject blank, loading, stale, cropped or incorrect captures.
4. Capture all relevant states, not only the first viewport: open menus, modal, errors, focus, hover, loading, empty and success states.
5. Compare with the original target when one exists. If no target exists, compare against the brief, design thesis and DESIGN.md.

## Viewport matrix

Use representative widths and real device/browser combinations for the audience. A useful web starting matrix is:
- 320–360 CSS px: narrow mobile.
- 375–430 CSS px: common mobile.
- 768–834 CSS px: tablet.
- 1024–1280 CSS px: laptop/small desktop.
- 1440+ CSS px: wide desktop.

Also test immediately before and after actual content-driven breakpoints. These are test widths, not mandatory CSS breakpoints. Test orientation, zoom/reflow, safe areas and split-window behavior when relevant.

## Visual inspection list

- Composition, alignment, spacing rhythm and hierarchy.
- Typography, line wrapping, line-height, font fallback and reading width.
- Colors, contrast, border clarity, surfaces and state differentiation.
- Image crop, aspect ratio, loading, `srcset`, alt text and asset quality.
- Icon style/size/alignment and accessible names.
- Responsive navigation, tables, cards, drawers, modals and charts.
- Sticky/fixed elements, overlays, stacking contexts, clipping and scroll areas.
- Empty/error/loading/disabled/focus-visible/selected/pressed states.
- No overflow, unintended horizontal scroll, layout shift or hidden critical content.

## Functional inspection

- Complete the primary user journey from the first relevant entry point to confirmation.
- Use pointer, keyboard and touch where supported; test Tab/Shift+Tab, Enter, Space, Escape and arrow keys for patterns that require them.
- Verify links/URLs, routing, form validation, async feedback, retry, cancel, undo and destructive confirmations.
- Verify that controls are not merely visual: they change state, submit, navigate or open the expected UI.
- Inspect console and network failures. Check 404 assets, failed API requests, hydration warnings and React key/runtime errors.

## Accessibility inspection

- Run axe or equivalent automated checks where available.
- Manually test keyboard-only use, focus order/visibility/return, labels, names, headings, landmarks, dialogs, errors, zoom/reflow and reduced motion.
- Test screen reader behavior for critical flows when possible, using the platform's supported screen reader.
- Automated scans are partial; do not report WCAG conformance based only on axe or Lighthouse.

## Visual regression

- Use Playwright screenshot assertions, Storybook visual tests, Chromatic, Percy or the project's existing baseline tool.
- Stabilize fonts, animations, data, time, locale, viewport, color scheme and network-dependent content before comparison.
- Mask only genuinely dynamic/nonessential regions; do not mask the actual component under review.
- Review diffs before accepting snapshots. An updated golden image is not automatically a fix.
- Use deterministic test data for empty, typical, long and stress states.

## Defect record

Each issue should contain severity, route/component, viewport/state, reproduction, expected behavior, actual evidence, user impact and suggested fix. Separate visual preference from objective breakage.
