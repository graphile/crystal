---
"grafast": patch
"postgraphile": patch
---

Fix a rare issue with nested interfaces and unions. When different parent types
used different unary steps for the same field (e.g. lists from context that
don't depend on the parent object), Gra*fast* could return the wrong value, an
unexpected null or an out-of-bounds error.
