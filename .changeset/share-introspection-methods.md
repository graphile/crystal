---
"pg-introspection": patch
"postgraphile": patch
---

Reduce memory usage when building schemas by sharing methods across PostgreSQL
catalogue entries of the same type within each introspection.
