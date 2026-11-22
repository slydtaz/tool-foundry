# Motion and interaction performance

## Motion must explain a change

Use animation to communicate cause/effect, continuity, hierarchy, state transition, spatial relationship or feedback. Motion is optional, not a quality requirement. For a fast operational interface, a clear static state may be better.

Before implementation define:
- Trigger and user intent.
- What changes visually and why the motion helps.
- Start, intermediate and final states.
- Duration, easing, delay and stagger, with no arbitrary synchronized loops.
- Interruptibility, cancellation, reverse behavior and reduced-motion alternative.
- Performance target and how it will be measured.

## Practical rules

- Prefer animating `transform` and `opacity` when suitable; avoid repeated layout/paint-heavy animation of dimensions, shadows, filters, large blurs or complex gradients without measurement.
- Avoid permanent motion that distracts, flashes, competes with text, or loops without user value.
- Avoid animating every card/section on page load. Use one meaningful orchestration moment at most when the design calls for it.
- Avoid long entrance delays that block access to content or controls.
- Use CSS for simple effects when it is sufficient; use the project's existing motion library for coordinated/gesture-driven work.
- Test on lower-end mobile hardware and under CPU throttling if performance risk is meaningful.
- Respect `prefers-reduced-motion`; remove or substantially reduce nonessential motion, preserve state feedback, and avoid scroll hijacking.
- For touch and drag, support cancellation, pointer capture, keyboard alternatives and robust multi-pointer handling where relevant.
- Check focus/hover/pressed states in motion; hover must not be required on touch or keyboard.

## Performance and loading

Measure the actual route. Check image formats/sizes, responsive source sets, lazy loading, font loading, JS bundle cost, hydration, layout shift, long tasks and animation frame rate.

Use Core Web Vitals as field-oriented signals:
- LCP: loading of primary content.
- INP: responsiveness to interactions.
- CLS: unexpected visual movement.

Do not optimize by disabling accessibility, removing necessary content, preloading every asset or adding a heavy animation library for a small transition. Distinguish local Lighthouse results from real-user field data.

## Review

Use Emil's motion skills or Figma motion guidance if installed. For Figma animation code, use `get_motion_context` as source of truth for timing/keyframes and match nodes to design structure; don't infer animation values from a screenshot. Record whether the result was visually inspected and on which device/browser.

References:
- https://web.dev/articles/vitals
- https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- https://developer.mozilla.org/en-US/docs/Web/API/Performance
- https://github.com/emilkowalski/skills
