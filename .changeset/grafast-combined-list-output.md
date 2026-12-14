---
"grafast": patch
"postgraphile": patch
---

Fix queries on interfaces and unions sometimes returning another type's values
or unexpected nulls. Lists of different lengths could also trigger an
out-of-bounds error.
