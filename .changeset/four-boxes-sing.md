---
"postgraphile": patch
"@dataplan/pg": patch
---

Making the order of a PgSelectStep request unique no longer adds redundant
columns to the `ORDER BY`.
