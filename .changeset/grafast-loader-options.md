---
"grafast": patch
---

Reuse static options for `loadOne` and `loadMany` across executions. The
attribute array and empty params object are now frozen. Loader callbacks should
treat `info.attributes` and `info.params` as read-only and copy them before
making changes.
