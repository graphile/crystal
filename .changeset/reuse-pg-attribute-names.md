---
"graphile-build-pg": patch
"postgraphile": patch
---

Reuse column names across relations, indexes and unique constraints to reduce
allocations when building a schema.
