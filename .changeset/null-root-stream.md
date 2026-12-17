---
"grafast": patch
---

When an error makes the initial response data null, finish the response and
release any streams already registered for its fields.
