---
"grafast": patch
"postgraphile": patch
---

Fix list items unexpectedly returning `null` when a custom `listItem()` plan
returns a step from an ancestor layer, such as a constant or the parent object.
