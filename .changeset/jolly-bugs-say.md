---
"graphile-build-pg": patch
"postgraphile": patch
---

Fix a bug where the first column of a composite primary key is treated as if it
is unique on its own; makes ordering more stable for tables with composite
primary keys and custom orderBy.
