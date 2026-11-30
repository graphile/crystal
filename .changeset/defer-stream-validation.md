---
"grafast": patch
"grafserv": patch
"postgraphile": patch
---

When the installed `graphql` doesn't natively support `@defer`/`@stream` (e.g.
`graphql@^16`), Gra*fast* and Grafserv now apply polyfilled versions of the
incremental delivery validation rules from GraphQL.js v17 (exported as
`incrementalValidationRules`), so `@defer`/`@stream` usage is properly validated
without needing an experimental `graphql` version.
