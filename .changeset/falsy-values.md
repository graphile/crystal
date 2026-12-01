---
"@dataplan/pg": patch
"grafast": patch
"graphile-build": patch
"graphile-build-pg": patch
"graphile-utils": patch
"graphile-export": patch
"postgraphile": patch
"ruru": patch
"ruru-components": patch
---

- Preserve falsy rejection reasons in PostgreSQL query execution and Gra*fast*
  stream consumers, and deliver falsy buffered callback values.
- Handle step ID zero in stream settings and Mermaid diagrams.
- Respect explicit zero JWT expirations and signing durations, and pass falsy
  JWT claim values through to PostgreSQL settings.
- Respect port zero and explicit false proxy and subscription flags in Ruru.
- Detect duplicate directive arguments by name in `extendSchema` and preserve
  empty deprecation reasons when building, exporting, or filtering a schema.
