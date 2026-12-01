---
"@dataplan/pg": patch
"grafast": patch
"grafserv": patch
"graphile-config": patch
"graphile-build": patch
"graphile-build-pg": patch
"graphile-utils": patch
"graphile-export": patch
"postgraphile": patch
"ruru": patch
"ruru-components": patch
---

- Wrap falsy PostgreSQL query rejection reasons in an error with the original
  value as its cause.
- Preserve falsy rejection reasons in Gra*fast* stream consumers and deliver
  falsy buffered callback values.
- Report falsy failures from config loaders, middleware, planning, and HTTP
  handlers as errors.
- Handle step ID zero in stream settings and Mermaid diagrams.
- Respect explicit zero JWT expirations and signing durations, and pass falsy
  JWT claim values through to PostgreSQL settings.
- Respect port zero and explicit false proxy and subscription flags in Ruru.
- Detect duplicate directive arguments by name in `extendSchema` and preserve
  empty deprecation reasons when building, exporting, or filtering a schema.
