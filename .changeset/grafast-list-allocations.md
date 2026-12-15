---
"grafast": patch
"postgraphile": patch
---

Reduce temporary allocations when building GraphQL responses for some lists,
including lists of nullable objects. This can reduce garbage collection overhead
for large nested lists.
