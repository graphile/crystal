---
"@dataplan/pg": patch
"graphile-build-pg": patch
---

Expose `PgResource.identifiers` and `PgResourceUnique.isIdentifier` so plugins
can select keys that still identify a row when comparing nulls as equal.
