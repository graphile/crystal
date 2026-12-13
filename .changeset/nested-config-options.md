---
"graphile": patch
---

`graphile config options` now includes documentation up to two levels below each
root configuration option, using their full property paths.

Documentation generation walks TypeScript entities, so it can cross module
boundaries. Use `--skip-module=<package>` to omit nested entries from a
dependency and its `@types` package; e.g. `--skip-module=jsonwebtoken`. Repeat
the flag to exclude more packages.

Experimental, advanced and deprecated options now use GitHub alerts by default
(`--mode=gfm`). Use `--mode=docusaurus` for Docusaurus admonitions.
