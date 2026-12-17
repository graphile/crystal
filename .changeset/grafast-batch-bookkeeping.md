---
"grafast": patch
---

Reduce batching overhead by checking executor registration once per request
cache for non-empty batches and sharing one map for pending and completed
lookups with strict key equality.
