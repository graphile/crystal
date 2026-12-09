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

For tables without a primary key, table and polymorphic type specifiers prefer
an eligible unique. When none qualifies they retain the first declared unique as
their fallback.
