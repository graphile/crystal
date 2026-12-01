---
"@graphile/lru": patch
---

Fix `LRU.reset()` so the cache fills back up to `maxLength` afterwards and
`dispose` is called for every entry that was cleared.
