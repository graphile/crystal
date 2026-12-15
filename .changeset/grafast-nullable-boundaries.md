---
"grafast": patch
"postgraphile": patch
---

Speed up queries that return lists of nullable objects and reduce temporary
allocations, particularly when all the items are present.
