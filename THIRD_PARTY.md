# Third-Party Notices & Attribution

This file tracks third-party code, workflows, and libraries used or planned for the SetupKit remake.
Items not yet copied or installed into the app are marked **planned, not yet included**.

## Included / Adopted

| Project | Licence | Copyright / Source | Status |
| :--- | :--- | :--- | :--- |
| **Gravitas** | MIT | `udaysharmadev/Gravitas` | Installed in `.agents/skills/gravitas` (see `skills-lock.json`) |
| **Karpathy guidelines** | MIT | `multica-ai/andrej-karpathy-skills` | Principles adopted in `AGENTS.md` |
| **shadcn/ui** | MIT | shadcn/ui contributors (`ui.shadcn.com`) | Copy-in UI primitives owned in `apps/web/src/components/ui/` |
| **Radix UI Primitives** | MIT | WorkOS / Radix UI contributors | `@radix-ui/react-{slot,dialog,tabs,tooltip,toast}` |
| **Lucide React** | ISC | Lucide Contributors | UI icons only (`lucide-react`) |
| **cmdk** | MIT | Paco Coursey | Command palette primitive (`cmdk`) |
| **class-variance-authority** | Apache-2.0 | Joe Bell | Variant helper (`cva`) |
| **clsx** | MIT | Luke Edwards | Class concatenation (`cn()`) |
| **tailwind-merge** | MIT | Dany Castillo | Tailwind class conflict resolution (`cn()`) |
| **App icons (`apps/web/public/icons/`)** | Vendor / CC0 | Official product homepages/CDNs & [Simple Icons](https://simpleicons.org/) (CC0) | Copied from `refrence/SetupKit/apps/web/public/icons/` (176 files); trademarks belong to respective owners; initial-tile fallback used if missing. |
| **motion** (`motion/react`) | MIT | Matt Perry / Motion | Reduced-motion-safe subtle UI transitions (`apps/web`). |
| **Geist & Geist Mono** | OFL-1.1 | Vercel (`next/font/google`) | Self-hosted at build time for UI headings/body and monospace commands/IDs. |
| **GitHub mark SVG** | CC0 (icon) / Nominative | [Simple Icons](https://simpleicons.org/) | Header GitHub link icon only, paired with accessible label. |
| **Spotlight / grid / ticker patterns** | In-house (MIT-inspired) | Inspired by Aceternity UI & Magic UI patterns | Written cleanly in-house against SetupKit OKLCH tokens; no external effect pack copied raw. |
| **GetFoss** (`llms.ts`, `ratelimit.ts`) | MIT | Copyright (c) 2026 Nitheesh Rajendran and Setups Works | Adapted `/llms.txt`, `/llms-full.txt` index format and bounded sliding-window rate-limit pruning (`apps/web/src/lib/submit/ratelimit.ts`). |

## Planned, Not Yet Included

| Project | Licence | Copyright / Notice | Notes |
| :--- | :--- | :--- | :--- |
| **GetFoss** (ingest / icons / GraphQL) | MIT | Copyright (c) 2026 Nitheesh Rajendran and Setups Works | Other modules (e.g., GraphQL batch ingest) remain planned, not yet included. |
