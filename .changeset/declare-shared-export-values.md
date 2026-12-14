---
"graphile-export": patch
---

Fix a `ReferenceError` when loading an exported module that uses the same array
or object in multiple places within a single initialiser.
