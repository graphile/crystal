---
"grafast": patch
"postgraphile": patch
---

Fix a case where Gra*fast* could pass null list items to custom type lookups
when combining fields on interfaces or unions, causing unexpected errors.

Preserve error handling for unary dependencies of deferred and streamed fields.
