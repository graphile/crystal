---
"pg-introspection": minor
---

Add `getAttributeNames()` to classes, constraints and indexes, and
`getForeignAttributeNames()` to constraints. These return cached names in column
or key order, with `null` for index expressions. Use
`getAttributeNames(attributes)` to access the same names from an attribute
array.
