---
"@dataplan/pg": patch
"graphile-build-pg": patch
"postgraphile": patch
---

Prefer a unique constraint that identifies every row when adding a tie-breaker
to `orderBy`. This includes unique constraints on `NOT NULL` columns and those
declared `NULLS NOT DISTINCT`. Cache the key lookup for reuse.
