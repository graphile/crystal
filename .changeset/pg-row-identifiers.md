---
"@dataplan/pg": patch
"graphile-build-pg": patch
"@graphile/simplify-inflection": patch
"postgraphile": patch
---

Add `getIdentifierUnique(resource)` to select a key that identifies a row even
when comparing nulls as equal. It prefers an eligible primary key, then the
first eligible entry in `resource.uniques`. Plugins can test a specific key with
`isIdentifierUnique(codec, unique)` or override its eligibility with
`PgResourceUnique.isIdentifier`. Use `resource.primaryUnique` when the declared
primary key is required.

Pass `false` as the second argument to allow the first unique as a fallback.
Table and polymorphic type specifiers use this mode. Introspected resources
order their uniques by primary key first, then by constraint name.
