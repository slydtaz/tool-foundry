# Interface content, localization and difficult data

## Content is part of the interface

- Use the product's real terminology. Prefer the user's mental model over internal code terms.
- Each text element has one job: identify, explain, guide, confirm, warn, or help recover.
- Label actions with their result (`Save changes`, `Invite member`, `Cancel subscription`) rather than generic `OK`, `Submit` or `Continue` when the outcome can be clearer.
- Error text states what happened, whether the user's work was saved, and what can be done next. Never expose stack traces or internal identifiers.
- Empty states explain why there is no content and offer a useful next action. Don't use an empty placeholder card just to fill the layout.
- Use realistic content lengths and truthful sample data. Label demo data clearly; don't fabricate trust signals or product capabilities.
- Maintain vocabulary consistency across navigation, buttons, toasts, dialogs, emails and help text.

## Internationalization and localization

- Externalize user-facing strings using the project's established i18n system.
- Avoid concatenating translated fragments; allow translators to reorder sentence structure.
- Test long labels, plural forms, gender/case where relevant, currencies, decimal/grouping separators, dates, times, time zones and units.
- Use locale-aware formatters (for example `Intl.NumberFormat`, `Intl.DateTimeFormat`) where relevant. Don't hardcode Brazilian formatting into products that support multiple locales.
- For Brazilian Portuguese, verify R$ formatting, decimal comma, thousands separator, date order and timezone behavior; don't assume every Brazilian product only serves Brazil.
- Support RTL with logical CSS properties (`margin-inline`, `padding-inline`, `inset-inline`) and mirroring rules. Don't mirror logos, media, maps, code, or directional content blindly.
- Allow text expansion; German, Arabic, French and other locales can substantially alter widths and line breaks.
- Keep language switching, locale persistence and server/client rendering consistent.

## Stress content and edge cases

Test the UI with:
- Very long names, company names, email addresses, URLs and localized labels.
- One-character names, missing values and null/unknown states.
- Extremely large/small values, zero, negative values, decimals and currency boundaries.
- Empty and huge lists, duplicate records, long table cells, multiline addresses and many tags.
- Slow/missing images, broken avatars, unsupported fonts and fallback fonts.
- Dates near midnight/timezone boundaries, leap day, daylight-saving transitions where applicable, and relative date labels.
- Validation errors across multiple fields and backend error messages.

No critical content should be clipped or made inaccessible. Choose wrapping, truncation with accessible disclosure, responsive layout or horizontal scrolling intentionally.

## Content quality review

Review headings, helper text, button labels, form labels, error text, empty states, tooltips, aria labels and confirmation copy. Check spelling, grammar, capitalization, tone and terminology. A visually polished interface with generic or misleading copy is not complete.
