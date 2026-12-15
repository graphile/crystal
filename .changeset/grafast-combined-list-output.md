---
"grafast": patch
"postgraphile": patch
---

Fix an extremely unlikely-to-be-triggered edge-case with nested abstract types.
When different parent types used different unary steps for the same field (e.g.
different values from `context()`), and explicitly do not depend on the parent
step in any way, Gra*fast* could yield incorrect results.
