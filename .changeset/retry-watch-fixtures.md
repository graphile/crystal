---
"graphile-build-pg": patch
---

Watch mode now retries installing its watch fixtures when the database cannot be
reached at startup, instead of giving up after one attempt and never noticing a
schema change.
