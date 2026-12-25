---
name: design-review
description: Review SetupKit UI against docs/DESIGN.md anti-slop, tokens, UX heuristics and accessibility. Use before calling any UI task done.
---

# Design review

1. Screenshot desktop 1440 + mobile 390, light + dark, changed
   interactive states. Inspect, do not just capture.
2. Ban check: gradients/glow/glass/bento/mascot/stock/emoji icons/
   arbitrary values/hardcoded hex/div-soup/fake counts/dead links.
3. Token/component check: semantic tokens, Radix/shadcn primitives,
   one primary CTA, 5 states, tabular numbers, real icons.
4. UX check: Nielsen 10 (docs/DESIGN.md §5), primary job obvious,
   kit reachable, Tier meaning plain-language, error recovery.
5. A11y check: keyboard walk, focus visible, axe zero serious,
   contrast AA both themes, reduced-motion, 390px no h-scroll.
6. Report findings by severity with screenshot references; fix
   only after owner approves fix list when reviewing others' work.
