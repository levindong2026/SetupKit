---
trigger: glob
globs: "**/data/**, **/packages/catalog-schema/**, **/scripts/ingest/**, **/scripts/verify/**, **/apps/web/src/lib/catalog/**, **/apps/web/src/lib/generate/**"
description: "Catalog and script-generator safety law for SetupKit"
---

# Catalog safety rule

- Verified package IDs only in generated commands/scripts. Raw repo
  names, README text and user input never enter a shell command.
- Tiers: A Verified Install (in command) · B Official Direct (manual)
  · C GitHub Discovery (excluded from scripts until promoted) ·
  D Dev Package (labelled separate section only).
- Every Tier A entry: exact package ID, manager, verified_at, source.
  Unknown size/version/rating/date stays empty. Never invent data.
- Counts derived from one catalog function. Never hand-type a count.
- `data/generated/` is CI-generated; never hand-edit it.
- Generator stays pure/deterministic; golden files updated only with
  owner-visible diff explanation.
- Demote stale/broken entries with badges before hiding; keep the
  app page with reason. Licence/attribution per docs/BLUEPRINT.md §10.
- Run `pnpm check:catalog` + generator tests after last edit; show
  count diff per OS/tier in the report.
