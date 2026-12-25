# DESIGN.md — SetupKit design & UX law

Premium means clean, faithful, proper — a tool that looks like
Linear, Flathub and GetFoss shelves had a disciplined child.
This file is law for every UI task. `AGENTS.md` summary does not
replace it.

## 1. Anti-slop bans (zero tolerance)

Never ship any of these, however "premium" they look in a prompt:

- Decorative gradients, glow, neon orbs, aurora/mesh backgrounds
- Glassmorphism panels, backdrop-blur cards, floating capsule nav
- Mascot/illustration hero, 3D blobs, AI-generated imagery, stock photos
- Bento grids, dashboard-card clutter, stat-card walls
- Emoji as UI icons; mixed icon families; inconsistent icon stroke
- Arbitrary values (`p-[13px]`, `bg-[#0f172a]`, `text-[15px]`)
- Hardcoded hex/rgb in components; colour used as decoration
- Div-soup: `<div onClick>` buttons, hand-rolled modal/menu/select
- Scroll-jacking, parallax, animated hero text, marquee logos
- Fake social proof, invented counts/ratings/testimonials
- Placeholder lorem, "Coming soon" sections, dead footer links

If a reference or component pack (MagicUI, Aceternity, 21st.dev
effects, v0 output) contains these, strip them or do not use it.
AI-generated UI is never merged raw; it is reworked into tokens +
primitives first.

## 2. Design tokens (single source of truth)

Three tiers, CSS variables, OKLCH colour:

```text
Primitive:  --neutral-*, --accent-*, --green/amber/red/blue-*
Semantic:   --background --surface --surface-muted --foreground
            --muted-foreground --border --input --ring
            --primary --primary-foreground
            --verified --official --discovery --dev --warning --danger
Component:  only where a component truly needs its own token
```

- Components reference semantic tokens only (`bg-surface`,
  `text-muted-foreground`, `border-border`, `ring-ring`).
- Dark mode = semantic variable swap under `.dark`; components never
  branch on theme. Both themes pass WCAG 2.2 AA contrast
  (text >= 4.5:1, large text/graphics >= 3:1), verified, not assumed.
- One accent. Trust colours are semantic, always paired with a text
  label — colour is never the only signal.
- Spacing: 4px base scale only. Radius: one scale (sm/md/lg/full for
  pills/avatars only). Shadows: micro, directional, for elevation
  tiers only — Canvas L0, Card L1, Raised L2, Overlay L3, crisp 1px
  borders do most of the separation work.
- Typography: one UI sans (Inter or system stack — decide at T3,
  record it), tight tracking on headings, tabular numbers for
  counts/sizes/versions, mono only for commands/package IDs.
  Modular type scale; no one-off font sizes.

## 3. Components

- Use shadcn/ui copy-in components on Radix primitives wherever one
  exists: Button, Dialog, DropdownMenu, Select, Tabs, Tooltip,
  Popover, Checkbox, Switch, Command (Cmd+K), Sheet (mobile kit),
  Toast, Skeleton, Badge, Input, Separator, ScrollArea.
- Variants via cva (`variant` + `size`), merge via `cn()`.
  One primary CTA per view; secondary = outline, tertiary = ghost.
- Every interactive component defines 5 states: default,
  hover/active, focus-visible (2px ring, sufficient contrast),
  loading/skeleton, disabled/error. Missing state = unfinished.
- Semantic HTML first: `button`, `nav`, `main`, `input`, `a` with
  real hrefs. Interactive targets >= 24x24px minimum, 40px+ for
  primary touch actions.
- Product components (own, composed from primitives):
  `AppCard`, `TierBadge`, `AppIcon` (real icon + initial-tile
  fallback, fixed size, no layout shift), `Shelf`, `FilterBar`,
  `PresetCard`, `KitTray`, `KitOutput` (tabs + copy/download),
  `PlatformSwitch`, `TrustPanel`, `InstallOptionsTable`.

## 4. Layout

- Platform-first, search-first. The tool is the hero: headline,
  platform switch, big search, presets, shelves — in that order.
  No marketing hero pushing the tool below the fold.
- Max-width content, consistent gutters, density toggle
  (Comfortable/Compact) for catalog grids.
- Kit tray: sticky right panel on desktop; bottom bar with count +
  "Get command" opening a sheet on mobile. Kit always reachable.
- Cards: real icon, name, one-line summary, licence/price, tier
  badge, Add/Remove. Screenshots on app page and featured shelf
  only, never every card.
- Responsive: single-column cards on mobile, filters as sheet,
  command output wraps/scrolls inside its block — page itself never
  scrolls horizontally at 360px width.

## 5. UX law (Nielsen heuristics, operationalised)

1. **Visibility of status:** every action feedback < 100ms
   (button state), copy shows "Copied", kit count updates instantly,
   generation shows exactly what will happen before copy/download.
2. **Real-world language:** "Verified install", "Official download",
   "Manual step" — not Tier A/B/C jargon in primary UI (tier letter
   may appear as secondary detail).
3. **User control:** undo remove-from-kit, clear kit with confirm,
   back always works, Escape closes dialogs/palette, no traps.
4. **Consistency:** one pattern per job; same badge = same meaning
   everywhere; platform conventions respected (Jakob's Law — novelty
   budget spent only on kit/trust differentiator).
5. **Error prevention:** Tier C cannot enter a script (prevented,
   not warned-after); duplicate-function warning before generation;
   destructive modes (uninstall) visually distinct + confirmed.
6. **Recognition over recall:** filters, selected state, kit contents
   always visible; search synonyms ("vscode", "photo editor").
7. **Flexibility:** Cmd/Ctrl+K palette, keyboard add-to-kit, density
   toggle, manager preference — accelerators hidden from novices.
8. **Minimalist:** one primary job per screen; progressive
   disclosure for install options, release notes, trust detail.
   Hick's Law: recommended defaults, few visible choices at a time.
9. **Error recovery:** plain-language errors with next step
   ("This package ID was removed upstream — report / use official
   download"), never error codes alone.
10. **Help in context:** trust badges explain themselves (tooltip +
    /trust page), guides linked at moment of doubt, no manual-first
    design.

Fitts: primary targets big and close (Add, Get command).
Feedback timing: <100ms instant feel; 100ms–1s subtle state;
>1s progress/skeleton. Empty states suggest next action
(alternatives, submit app), never dead ends.

## 6. Accessibility (WCAG 2.2 AA, gate not goal)

- Keyboard walk passes: Tab order logical, focus visible, Escape
  exits, Enter/Space activate, arrow keys in menus/palette.
- Radix primitives provide focus trap/roving tabindex/ARIA — do not
  defeat them with custom handlers.
- Labels: every icon button aria-labelled; badges have text;
  form fields labelled with described-by errors.
- Motion: `prefers-reduced-motion` disables non-essential animation
  with instant-state fallback. Motion is subtle/fast or absent.
- axe-core in CI: zero serious/critical violations on home, app,
  kit, submit templates, light + dark.

## 7. Content and trust copy

- Plain, specific, honest: "Package ID checked 25 Dec 2026" beats
  "100% safe". Never claim safety SetupKit cannot prove.
- Real icons/screenshots only, sourced and credited; never AI/stock.
- Counts, sizes, versions, dates from catalog data or omitted.
- Every link works. No placeholder pages, no fake sponsor slots.

## 8. Screenshot gate (every UI task)

Before reporting done, capture and inspect:
desktop 1440 + mobile 390, light + dark, plus the changed state
(open dialog/sheet/palette, kit with items, empty state).
Compare against this file and the approved prototype
(Space `setupkit-prototype`). Check: no banned slop, no overflow,
no blank icons, no layout shift, focus visible, primary CTA obvious.
Attach/describe screenshots in the task report. A UI task without
screenshots is UNVERIFIED.
