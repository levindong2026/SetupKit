---
name: catalog-verify
description: Verify or promote a SetupKit catalog app, check package IDs, tiers, freshness and counts. Use for any catalog, ingest or generator data change.
---

# Catalog verify

1. Identify canonical app; check alias/domain/repo keys for an
   existing entry before creating a duplicate.
2. For each install option: confirm exact package ID in the
   manager's official index, official publisher/domain, licence,
   last release, architecture. Record source + verified_at.
3. Assign tier honestly: A only with verified ID; B official direct
   download; C GitHub discovery with risk badges; D dev package.
   Unknown fields stay empty.
4. Run `pnpm check:catalog` + generator golden tests. Prove Tier
   B/C excluded from command output.
5. Report count diff per OS/tier and every demotion/promotion with
   reason. Never hand-edit `data/generated/`.
