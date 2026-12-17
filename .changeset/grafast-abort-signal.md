---
"grafast": patch
---

Allocate the request's abort signal on first access. Consumers that first read
the signal after completion still receive the aborted signal.
