---
"grafast": major
---

Reuse static options for `loadOne` and `loadMany` across executions. Loader
callbacks receive frozen attribute arrays and a shared frozen object for empty
params. The callback types now declare params readonly. Copy attributes or
params before modifying them.
