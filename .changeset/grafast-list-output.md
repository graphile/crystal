---
"grafast": patch
---

Fix an edge-case where a custom `listItem()` plan that doesn't actually depend
on the list item itself but instead returns something from an _ancestor_ layer
(such as from `context()`, or a `constant()`) results in `null`.
