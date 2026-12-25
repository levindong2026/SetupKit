---
trigger: glob
globs: "**/apps/web/src/components/**, **/apps/web/src/app/**, **/apps/web/src/styles/**"
description: "SetupKit design law, anti-slop and accessibility gates"
---

# Design law rule

Full law: docs/DESIGN.md. Non-negotiables for any UI edit:

- Zero AI slop: no decorative gradients, glow, glassmorphism,
  mascot hero, bento/dashboard clutter, floating capsule nav,
  stock/AI imagery, emoji UI icons, arbitrary pixel values,
  hardcoded hex, div-soup interactive elements.
- Semantic tokens only (OKLCH CSS variables); one accent; trust
  colours always with text labels; tabular numbers; mono only for
  commands/IDs; 4px spacing scale.
- shadcn/Radix primitives where one exists; cva variants; `cn()`
  merge; one primary CTA per view; 5 states per interactive
  component (default, hover/active, focus-visible, loading,
  disabled/error).
- WCAG 2.2 AA, keyboard walk, reduced-motion, mobile 390px no
  horizontal scroll, real icons with initial-tile fallback.
- Screenshot gate: desktop 1440 + mobile 390, light + dark, changed
  state included, inspected before reporting done.
