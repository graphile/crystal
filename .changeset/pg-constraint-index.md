---
"pg-introspection": minor
---

Add `PgConstraint.getIndex()` to look up the index supporting a constraint. For
a foreign key, this is the index on the referenced table. Constraints without a
supporting index return `undefined`.
