# pg-introspection

## 2.0.0

### Major Changes

- [#3251](https://github.com/graphile/crystal/pull/3251)
  [`8aa5408`](https://github.com/graphile/crystal/commit/8aa5408f9a31390f2335b9f18b7b1765ab087e83)
  Thanks [@benjie](https://github.com/benjie)! - The focus of this release was
  allowing you to (severely!) limit the amount of data you pull from
  introspection, whilst also allowing you to introspect more database resources!

  See https://star.graphile.org/pg-introspection/v1-to-v2 for a migration guide
  (the legacy APIs remain supported, but move to the new APIs to make use of the
  new features!)

  NEW! Use `introspect` and `introspectRaw` to run introspection using a
  supplied database query callback, rather than building the query and running
  it yourself. `introspect` returns full introspection results (including
  navigation helpers); `introspectRaw` returns plain introspection data, which
  can be passed to `augmentIntrospectionData` separately (passing the same
  options). The latter is useful when caching results: clone cached data before
  augmentation.

  NEW! The `onlyEntities` option (experimental) allows you to select catalog
  collections, including additional PostgreSQL collections such as settings,
  triggers and foreign servers. Some collections require others to be selected;
  an error will be reported when a required collection was not included.

  NEW! Multipass introspection (opt-in with `multipass: { policies: [...] }`)
  allows pg-introspection to minimize the amount of data it pulls from the
  database to just the parts you're interested in, significantly reducing memory
  usage. Supports configurable discovery policies (which may peek at rows before
  deciding whether to request them, preview rows fetched only to guide
  discovery, share smart tags, or run without a row to include specific
  objects), role-based filtering, entrypoint filters and pruning. Rows fetched
  only for purposes starting with `_` are hidden from the results. See the
  [multipass guide](https://star.graphile.org/pg-introspection/multipass).

  NEW! Top-level `filters` accepts trusted SQL predicates keyed by collection.
  These apply to the single introspection query or, with multipass enabled, to
  every discovery and dependency query.

  NEW! Top-level `prune` removes unwanted raw objects after fetching in either
  single-pass or multipass mode, before augmentation. Its `details.hide` helper
  moves objects into a serializable `hidden` collection for navigation without
  exposing them as resources. Pruning runs until the exposed row count
  stabilizes and must not add objects.

  NEW! Use `prune: pruneExtensionResources` to preserve the legacy extension
  resource exclusions. This callback is shared by the legacy parser and
  PostGraphile; it hides extension-owned functions and relations while retaining
  their dependency data. Standalone extension types are unaffected.

  `makeIntrospectionQuery` and `parseIntrospectionResults` remain available but
  are deprecated in favour of either `introspect` or the
  `introspectRaw`/`augmentIntrospectionData` combo; the deprecated methods do
  not gain any of this new functionality. See
  https://star.graphile.org/pg-introspection/v1-to-v2 for a migration guide.

### Patch Changes

- [#3289](https://github.com/graphile/crystal/pull/3289)
  [`f4a54b8`](https://github.com/graphile/crystal/commit/f4a54b852193f15a880375110026b467615b524b)
  Thanks [@benjie](https://github.com/benjie)! - Reduces database round trips
  during multipass introspection, including when discovering multi-hop `@ref`
  paths.

- [#3251](https://github.com/graphile/crystal/pull/3251)
  [`a69dc10`](https://github.com/graphile/crystal/commit/a69dc107fdf6e1f1a0c33510233f59a56c76c9fe)
  Thanks [@benjie](https://github.com/benjie)! - Reject attempts to augment
  introspection data more than once.

- [#3282](https://github.com/graphile/crystal/pull/3282)
  [`581dfed`](https://github.com/graphile/crystal/commit/581dfed305527b14d84c0ccf47173b05bda0a197)
  Thanks [@benjie](https://github.com/benjie)! - `pg-introspection` gains
  `includePolicy` multipass introspection helper to make it easy to explicitly
  request certain database entities be included in the introspection results.

## 1.0.2

### Patch Changes

- [#3132](https://github.com/graphile/crystal/pull/3132)
  [`ce7a395`](https://github.com/graphile/crystal/commit/ce7a39548af4dfc830f63cdf00b7a669a01ccfcc)
  Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! -
  Remove `stripInternal` from the shared TypeScript compiler options.
  Previously, symbols tagged with `/** @internal */` were stripped from the
  generated `.d.ts` declaration files; they will now be included. This makes
  internal APIs visible in TypeScript but does not change any runtime behaviour.

## 1.0.1

### Patch Changes

- [#2983](https://github.com/graphile/crystal/pull/2983)
  [`86aab72`](https://github.com/graphile/crystal/commit/86aab720d5f963fe1f41845a465e7684097df09d)
  Thanks [@msotnikov](https://github.com/msotnikov)! - Optimize ACL role
  lookups, significantly improving performance for schemas with many roles
  (reported 11,000 roles goes from 20+ minutes to 5 seconds!)

- [#3012](https://github.com/graphile/crystal/pull/3012)
  [`23c5c6e`](https://github.com/graphile/crystal/commit/23c5c6e80ca831c84b65b3c3442253a80cb28633)
  Thanks [@benjie](https://github.com/benjie)! - Further enhance performance of
  pgIntrospection through precomputed lookups.

## 1.0.0

Identical to 1.0.0-rc.5.

## 1.0.0-rc.5

### Patch Changes

- [#2990](https://github.com/graphile/crystal/pull/2990)
  [`5d408bd`](https://github.com/graphile/crystal/commit/5d408bd4fc33d1d4f2dc0410c7379a97406682e6)
  Thanks [@benjie](https://github.com/benjie)! - No code changes. Updates the
  release process, cleans up package.json, uses fixed identifiers for peer
  dependencies (unless they're explicit dependencies also). Hopefully move to
  trusted publishing.

## 1.0.0-rc.4

### Patch Changes

- [#2910](https://github.com/graphile/crystal/pull/2910)
  [`9eb3829`](https://github.com/graphile/crystal/commit/9eb3829ea337041e4585e0cfeb63b44e87d7d14f)
  Thanks [@benjie](https://github.com/benjie)! - Use consistent type export
  syntax

- [`a3722d6`](https://github.com/graphile/crystal/commit/a3722d613bc6fb9e32f167aae9a31eaa422ceef1)
  Thanks [@benjie](https://github.com/benjie)! - Refactor to enable TypeScript
  options rewriteRelativeImportExtensions and erasableSyntaxOnly (including
  using .ts extensions in source code)

- [#2922](https://github.com/graphile/crystal/pull/2922)
  [`e1fcecc`](https://github.com/graphile/crystal/commit/e1fcecc4fee203e7f41fdd46fa87fdf8ef466a2e)
  Thanks [@benjaie](https://github.com/benjaie)! - Get description and tags from
  an index (shortcut).

## 1.0.0-rc.3

### Patch Changes

- [#2873](https://github.com/graphile/crystal/pull/2873)
  [`0772086`](https://github.com/graphile/crystal/commit/0772086411a55d56b4e345cff1eef133eee31b36)
  Thanks [@benjie](https://github.com/benjie)! - Update TypeScript configuration
  to support Node 22 minimum

- [#2888](https://github.com/graphile/crystal/pull/2888)
  [`1a56db2`](https://github.com/graphile/crystal/commit/1a56db2f53bc455a3d3ba6555a2cd777b27b271c)
  Thanks [@benjaie](https://github.com/benjaie)! - Node v22+ is required for
  this module.

- [#2856](https://github.com/graphile/crystal/pull/2856)
  [`db3d7cb`](https://github.com/graphile/crystal/commit/db3d7cbf9f0c696906142f54be15e26cedc703e3)
  Thanks [@benjie](https://github.com/benjie)! - Update introspection for PG18

## 1.0.0-rc.2

### Patch Changes

- [#2829](https://github.com/graphile/crystal/pull/2829)
  [`a82e6fa`](https://github.com/graphile/crystal/commit/a82e6fae099f7e9d62fb3fc1ee173368cdabca27)
  Thanks [@benjie](https://github.com/benjie)! - Update dependency ranges.

## 1.0.0-rc.1

### Patch Changes

- [`8a5a7c5`](https://github.com/graphile/crystal/commit/8a5a7c536fc4b9b702600c5cc3d413724670c327)
  Thanks [@benjie](https://github.com/benjie)! - Bump to release candidate

## 0.0.1-beta.13

### Patch Changes

- [#2725](https://github.com/graphile/crystal/pull/2725)
  [`1ec7ee5`](https://github.com/graphile/crystal/commit/1ec7ee55ed08f09e8a8721510778fd76b300c44b)
  Thanks [@benjie](https://github.com/benjie)! - Make it easier to get parent
  and child from PgInherits

## 0.0.1-beta.12

### Patch Changes

- [#2587](https://github.com/graphile/crystal/pull/2587)
  [`6abfd4f`](https://github.com/graphile/crystal/commit/6abfd4fcad7633da3c50b2d3ea82979a3a27e317)
  Thanks [@ttfkam](https://github.com/ttfkam)! - Refactor ACL parsing for
  marginal performance gain (thanks @ttfkam!)

- [#2587](https://github.com/graphile/crystal/pull/2587)
  [`9aa2637`](https://github.com/graphile/crystal/commit/9aa26374758e8489515a70a334c7ea4d345c6369)
  Thanks [@ttfkam](https://github.com/ttfkam)! - Fix parsing and serialization
  of awkward role identifiers, and fix order of permissions to match Postgres'
  order.

## 0.0.1-beta.11

### Patch Changes

- [#2482](https://github.com/graphile/crystal/pull/2482)
  [`459e1869a2ec58925b2bac5458af487c52a8ca37`](https://github.com/graphile/crystal/commit/459e1869a2ec58925b2bac5458af487c52a8ca37)
  Thanks [@benjie](https://github.com/benjie)! - Minimum version of Node.js
  bumped to Node 22 (the latest LTS).

## 0.0.1-beta.10

### Patch Changes

- [#2256](https://github.com/graphile/crystal/pull/2256)
  [`dc5746594`](https://github.com/graphile/crystal/commit/dc5746594d7870a13296f405f4327f89d17dac1e)
  Thanks [@benjie](https://github.com/benjie)! - Add support for introspecting
  RLS policies.

## 0.0.1-beta.9

### Patch Changes

- [#2202](https://github.com/graphile/crystal/pull/2202)
  [`2efadc0f8`](https://github.com/graphile/crystal/commit/2efadc0f80c3a0c172fb94c770afecc5447e832b)
  Thanks [@benjie](https://github.com/benjie)! - Postgres v17 support

## 0.0.1-beta.8

### Patch Changes

- [#1962](https://github.com/graphile/crystal/pull/1962)
  [`7606a5b87`](https://github.com/graphile/crystal/commit/7606a5b87aed747fad4eb11744ef7b01cfa3b879)
  Thanks [@DanielFGray](https://github.com/DanielFGray)! - Export PgEntity type
  in pg-introspection

## 0.0.1-beta.7

### Patch Changes

- [#1943](https://github.com/graphile/crystal/pull/1943)
  [`46d8289b4`](https://github.com/graphile/crystal/commit/46d8289b44ab10aea1ff3d2915184650d6896b81)
  Thanks [@benjie](https://github.com/benjie)! - `pg-introspection` now exports
  `reservedWords` which are a list of reserved keywords in PostgreSQL (in
  uppercase; though SQL is case insensitive).

## 0.0.1-beta.6

### Patch Changes

- [#1927](https://github.com/graphile/crystal/pull/1927)
  [`00d32d887`](https://github.com/graphile/crystal/commit/00d32d887a6ae01374a4fda1babab7c8f14832c0)
  Thanks [@benjie](https://github.com/benjie)! - Excludes table constraints on
  tables from extensions if configured to not include extensions.

- [#1927](https://github.com/graphile/crystal/pull/1927)
  [`c62eee10b`](https://github.com/graphile/crystal/commit/c62eee10b445f9455bf2a0524ad2b828bdf4ffa6)
  Thanks [@benjie](https://github.com/benjie)! - Add pg_am to pg-introspection
  to enable determining index access method

## 0.0.1-beta.5

### Patch Changes

- [#1894](https://github.com/graphile/crystal/pull/1894)
  [`7851d89ab`](https://github.com/graphile/crystal/commit/7851d89ab4216b0252583f0068a69900fa2ddc88)
  Thanks [@benjie](https://github.com/benjie)! - Fix logic around RBAC
  permissions for tables and sequences.

- [#1893](https://github.com/graphile/crystal/pull/1893)
  [`470ee4000`](https://github.com/graphile/crystal/commit/470ee40008689de7cf6f206a9897abbe4891ff9b)
  Thanks [@benjie](https://github.com/benjie)! - Import latest PG16 docs into
  pg-introspection

## 0.0.1-beta.4

### Patch Changes

- [#1801](https://github.com/graphile/crystal/pull/1801)
  [`2d447a6b4`](https://github.com/graphile/crystal/commit/2d447a6b45d7db2813bd957f412cd959e2185759)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug where the owner of a
  database object wasn't seen as having any privileges.

## 0.0.1-beta.3

### Patch Changes

- [#514](https://github.com/graphile/crystal-pre-merge/pull/514)
  [`c9848f693`](https://github.com/graphile/crystal-pre-merge/commit/c9848f6936a5abd7740c0638bfb458fb5551f03b)
  Thanks [@benjie](https://github.com/benjie)! - Update package.json repository
  information

## 0.0.1-beta.2

### Patch Changes

- [#496](https://github.com/benjie/crystal/pull/496)
  [`c9bfd9892`](https://github.com/benjie/crystal/commit/c9bfd989247f9433fb5b18c5175c9d8d64cd21a1)
  Thanks [@benjie](https://github.com/benjie)! - Update dependencies (sometimes
  through major versions).

## 0.0.1-beta.1

### Patch Changes

- [`cbd987385`](https://github.com/benjie/crystal/commit/cbd987385f99bd1248bc093ac507cc2f641ba3e8)
  Thanks [@benjie](https://github.com/benjie)! - Bump all packages to beta

## 0.0.1-alpha.4

### Patch Changes

- [#408](https://github.com/benjie/crystal/pull/408)
  [`bc14d488d`](https://github.com/benjie/crystal/commit/bc14d488d5385f350b6d377716e43c46a405dc57)
  Thanks [@benjie](https://github.com/benjie)! - When sorting, specify a
  concrete locale to localeCompare to ensure stable ordering across machines.

## 0.0.1-alpha.3

### Patch Changes

- [#386](https://github.com/benjie/crystal/pull/386)
  [`8230fcaeb`](https://github.com/benjie/crystal/commit/8230fcaeb0286c905fc0dad4b7af2d94bac88a44)
  Thanks [@benjie](https://github.com/benjie)! - If an issue occurs whilst
  retrieving attributes for a constraint, we now log an error and return an
  empty array.

## 0.0.1-alpha.2

### Patch Changes

- [`7f857950a`](https://github.com/benjie/crystal/commit/7f857950a7e4ec763c936eb6bd1fb77824041d71)
  Thanks [@benjie](https://github.com/benjie)! - Upgrade to the latest
  TypeScript/tslib

## 0.0.1-alpha.1

### Patch Changes

- [`759ad403d`](https://github.com/benjie/crystal/commit/759ad403d71363312c5225c165873ae84b8a098c)
  Thanks [@benjie](https://github.com/benjie)! - Alpha release - see
  https://postgraphile.org/news/2023-04-26-version-5-alpha

## 0.0.1-1.1

### Patch Changes

- [#260](https://github.com/benjie/crystal/pull/260)
  [`d5312e6b9`](https://github.com/benjie/crystal/commit/d5312e6b968fbeb46d074b82a41b4bdbc166598c)
  Thanks [@benjie](https://github.com/benjie)! - TypeScript v5 is now required

## 0.0.1-0.3

### Patch Changes

- [`0ab95d0b1`](undefined) - Update sponsors.

## 0.0.1-0.2

### Patch Changes

- [`677c8f5fc`](undefined) - Create new getTags() introspection helper and use
  it. Rename GraphileBuild.GraphileBuildSchemaOptions to
  GraphileBuild.SchemaOptions. Fix a couple minor inflection bugs. Add some
  missing descriptions. Fix the initial inflection types to not leak
  implementation details. Fix inflectors to use ResolvedPreset rather than
  Preset.

## 0.0.1-0.1

### Patch Changes

- [`9b296ba54`](undefined) - More secure, more compatible, and lots of fixes
  across the monorepo

## 0.0.1-0.0

### Patch Changes

- [#125](https://github.com/benjie/crystal/pull/125)
  [`91f2256b3`](https://github.com/benjie/crystal/commit/91f2256b3fd699bec19fc86f1ca79df057e58639)
  Thanks [@benjie](https://github.com/benjie)! - Initial changesets release
