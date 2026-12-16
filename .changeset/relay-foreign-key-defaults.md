---
"graphile-build-pg": patch
---

Allow Relay create inputs to omit a foreign key's node ID when the database
supplies a default for each required column of that foreign key.
