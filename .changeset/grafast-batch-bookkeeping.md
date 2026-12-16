---
"grafast": patch
---

Reduce batching overhead by checking executor registration once per request
cache for non-empty batches and clearing completed keys together when possible.
