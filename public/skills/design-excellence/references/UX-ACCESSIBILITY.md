# UX, interaction and accessibility

## 1. Start from user tasks

- Model the user's goal, context, frequency, risk and mental model.
- Prioritize content and controls by task importance and frequency, not by decorative symmetry.
- Make the next action visible and explain the result of important actions.
- Reduce unnecessary choices and steps without removing safeguards that prevent meaningful errors.
- Use research/analytics/support evidence when available; clearly label assumptions when it isn't.

## 2. Navigation and wayfinding

- Use consistent, recognizable labels and information architecture.
- Show current location, selected state and meaningful progress.
- Preserve state on back/navigation where users expect it.
- Never rely on hover alone; support focus, touch and keyboard.
- Dialogs, drawers and popovers must have correct focus movement, Escape behavior, outside interaction policy and focus restoration.
- Avoid tabs for unrelated destinations or navigation that hides critical actions.

## 3. Forms and data entry

- Use a visible label for every field; placeholder is not a substitute.
- Indicate required/optional fields and input format before submission where necessary.
- Choose correct HTML input type, autocomplete token, input mode and validation timing.
- Preserve entered values after recoverable server/validation failures.
- Associate field errors with fields and provide an error summary for long forms when useful.
- Validate on server as well as client. Do not present client-side validation as security.
- Disable repeat submission only while the operation is genuinely in progress; make loading/success/error states clear.
- Avoid destructive defaults and ambiguous toggles. Explain high-impact settings before changing them.

## 4. WCAG 2.2 AA baseline

Use WCAG 2.2 AA as the default target for web UI where applicable. Check jurisdictional and product-specific obligations separately. Automated checks are partial; do not claim conformance from a scan alone.

Verify at minimum:
- Contrast: 4.5:1 for normal text; 3:1 for large text and relevant non-text UI visuals according to WCAG criteria.
- Color is never the sole signal for state, validation or category.
- Keyboard operability and visible focus; logical focus order and no keyboard traps except properly managed modal behavior.
- Focus not obscured by sticky headers, dialogs, drawers or author-created overlays.
- Accessible names, labels and instructions for all controls.
- Status messages/errors announced when appropriate and not communicated by color alone.
- Semantic headings, landmarks, lists, tables and buttons/links.
- Reflow/zoom and content readability; do not block browser zoom.
- Pointer target size against WCAG 2.2 SC 2.5.8 (24×24 CSS px minimum or defined exceptions); use larger touch targets when appropriate.
- Alternative to dragging gestures; do not require precise pointer movement where a simpler input works.
- Reduced motion and no problematic flashing.
- Accessible authentication and input assistance where applicable.

## 5. Mobile and touch

- Provide large enough controls and spacing for touch.
- Avoid hover-only discovery, tiny close buttons and gesture-only actions.
- Respect safe areas, keyboard viewport changes, scroll restoration and native back behavior.
- Ensure focused form fields remain visible when the virtual keyboard opens.
- Test touch hit areas, sticky actions, bottom navigation and sheets on actual emulation/device where possible.

## 6. Errors, empty states and recovery

- Explain what happened, what data was saved, and the next safe action.
- Keep entered data after recoverable failures.
- Provide retry only when retry is safe; use idempotency or duplicate prevention for important submissions.
- Make empty states informative and actionable, not decorative.
- Confirm deletion, payment, publishing, resets and other irreversible actions proportionally to their risk.
- Provide undo when practical.

## 7. Accessibility evidence

Use automated tools (axe, Lighthouse, Storybook a11y or platform tools) alongside manual checks. Test a critical flow with keyboard; use a screen reader when available. Record tools and scope. A screenshot or color-contrast calculation cannot verify the entire experience.

References:
- https://www.w3.org/TR/WCAG22/
- https://www.w3.org/WAI/tutorials/
- https://www.w3.org/WAI/ARIA/apg/
