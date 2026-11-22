# Platform and surface patterns

## Responsive web

- Start with content and task constraints; let content determine breakpoints.
- Distinguish phone, tablet, laptop and wide desktop layouts by task density, not just scaled widths.
- Use responsive grids, fluid type and bounded reading widths where they help.
- Treat navigation, data tables, charts, dialogs and sidebars as patterns that may change structure, not merely shrink.
- Test overflow, sticky layers, browser zoom, virtual keyboard, safe areas and focus on narrow screens.

## Marketing and conversion pages

- Lead with the product's actual purpose and strongest truthful evidence.
- Make pricing, limitations, plan differences, accessibility, security and contact/help information easy to find where expected.
- Use one primary action per decision point; don't hide important information behind animation or vague CTAs.
- Use real product imagery/demo where available. Never invent customers, awards, user counts, quotes, logos or performance claims.
- Don't add fake urgency, countdowns, dark patterns or misleading subscription controls.

## SaaS, dashboards and admin tools

- Optimize for task throughput, scanning, error prevention and information density.
- Keep important actions near the data/context they affect.
- Distinguish primary/secondary/dangerous actions clearly.
- Tables need stable column behavior, sort/filter affordances, empty/loading/error states, long values and mobile strategy.
- Make permission boundaries and destructive impact visible; visual hiding is never authorization.
- Charts should identify metric, unit, time range, comparison, source and empty/partial data state.

## Native iOS and Android

- Use current Apple Human Interface Guidelines and Android/Material guidance for the relevant OS version.
- Respect native navigation, system bars, safe areas, back behavior, haptics, keyboard, dynamic type/font scaling, touch targets and platform accessibility.
- Avoid forcing a web layout onto native controls. Preserve platform expectations unless the product has a justified cross-platform system.
- Check adaptive/foldable layouts and split-screen when supported.

## Desktop applications

- Optimize for keyboard, shortcuts, focus, hover precision, resizable windows and denser information.
- Provide discoverable menus/commands and visible focus.
- Don't scale a mobile UI up; use appropriate navigation, density and multi-pane layouts.

## Data visualization

- Choose chart type for comparison, distribution, trend, relationship or composition; don't pick by visual novelty.
- Include title, metric, unit, timeframe, labels, legends, source and uncertainty when applicable.
- Use accessible color palettes plus labels, patterns or markers so color is not the only encoding.
- Preserve honest scales and context; no misleading axes, unexplained dual axes or cherry-picked ranges.
- Ensure tooltips are keyboard/touch accessible and provide a tabular or textual equivalent for important data.

Official guidance:
- Apple HIG: https://developer.apple.com/design/human-interface-guidelines/
- Material Design: https://m3.material.io/
- Android accessibility: https://developer.android.com/guide/topics/ui/accessibility
- Web platform: https://developer.mozilla.org/docs/Web
