# postgraphile

## 5.3.1

### Patch Changes

- [#3306](https://github.com/graphile/crystal/pull/3306)
  [`788c800`](https://github.com/graphile/crystal/commit/788c8009bf5c93877570d4c6df7a54b879012499)
  Thanks [@benjie](https://github.com/benjie)! - Making the order of a
  PgSelectStep request unique no longer adds redundant columns to the
  `ORDER BY`.

- [#3335](https://github.com/graphile/crystal/pull/3335)
  [`c205b73`](https://github.com/graphile/crystal/commit/c205b73f814c42a8b38a28191b0e080802a86fbb)
  Thanks [@benjaie](https://github.com/benjaie)! - Fix a case where Gra*fast*
  could pass null list items to custom type lookups when combining fields on
  interfaces or unions, causing unexpected errors.

  Preserve errors from dependencies of deferred and streamed fields.

- [#3334](https://github.com/graphile/crystal/pull/3334)
  [`da38a8e`](https://github.com/graphile/crystal/commit/da38a8e7384ac7dcf49f78c65d6031ac65f6344c)
  Thanks [@benjaie](https://github.com/benjaie)! - Fix an extremely
  unlikely-to-be-triggered edge-case with nested abstract types. When different
  parent types used different unary steps for the same field (e.g. different
  values from `context()`), and explicitly do not depend on the parent step in
  any way, Gra*fast* could yield incorrect results.

- [#3334](https://github.com/graphile/crystal/pull/3334)
  [`6d01236`](https://github.com/graphile/crystal/commit/6d012362c56c127a08490899cb200f3257201805)
  Thanks [@benjaie](https://github.com/benjaie)! - Reduce temporary allocations
  when building GraphQL responses for some lists, including lists of nullable
  objects. This can reduce garbage collection overhead for large nested lists.

- [#3336](https://github.com/graphile/crystal/pull/3336)
  [`de94869`](https://github.com/graphile/crystal/commit/de948693399e4c0d30a417ccb135b61da0607814)
  Thanks [@benjaie](https://github.com/benjaie)! - Speed up queries that return
  lists of nullable objects and reduce temporary allocations, particularly when
  all the items are present.

- [#3337](https://github.com/graphile/crystal/pull/3337)
  [`86d2857`](https://github.com/graphile/crystal/commit/86d285727160b506b602d3c5e6da574651f5faa2)
  Thanks [@benjaie](https://github.com/benjaie)! - Reduce temporary allocations
  when streamed list items share a parent value.

- [#3306](https://github.com/graphile/crystal/pull/3306)
  [`146d733`](https://github.com/graphile/crystal/commit/146d733c70f335801037b4cb3c2b5ae526dab7d2)
  Thanks [@benjie](https://github.com/benjie)! - Fix a bug where the first
  column of a composite primary key is treated as if it is unique on its own;
  makes ordering more stable for tables with composite primary keys and custom
  orderBy.
- Updated dependencies
  [[`788c800`](https://github.com/graphile/crystal/commit/788c8009bf5c93877570d4c6df7a54b879012499),
  [`d193c86`](https://github.com/graphile/crystal/commit/d193c863beb96bfd88e692684f669c423e7c07ac),
  [`34f3d66`](https://github.com/graphile/crystal/commit/34f3d66eeb3a2ba190221da5c62e4934e30e35d8),
  [`c205b73`](https://github.com/graphile/crystal/commit/c205b73f814c42a8b38a28191b0e080802a86fbb),
  [`da38a8e`](https://github.com/graphile/crystal/commit/da38a8e7384ac7dcf49f78c65d6031ac65f6344c),
  [`e01ec2d`](https://github.com/graphile/crystal/commit/e01ec2dce61d1c2c8397eb27eb668b8fac9a177c),
  [`6d01236`](https://github.com/graphile/crystal/commit/6d012362c56c127a08490899cb200f3257201805),
  [`4a11f0b`](https://github.com/graphile/crystal/commit/4a11f0bde7ed1de29198a352fbee58139e38b8c7),
  [`1076ba7`](https://github.com/graphile/crystal/commit/1076ba70caa09f1a9e13ac2b4348d3e2c00c493f),
  [`de94869`](https://github.com/graphile/crystal/commit/de948693399e4c0d30a417ccb135b61da0607814),
  [`86d2857`](https://github.com/graphile/crystal/commit/86d285727160b506b602d3c5e6da574651f5faa2),
  [`ea510eb`](https://github.com/graphile/crystal/commit/ea510ebc798bd0d3a46ba9aeb4e6bfd4e11f91c2),
  [`146d733`](https://github.com/graphile/crystal/commit/146d733c70f335801037b4cb3c2b5ae526dab7d2),
  [`a891e98`](https://github.com/graphile/crystal/commit/a891e980b1e5deab9c82a40df406d12efd79b4c5)]:
  - @dataplan/pg@1.3.1
  - grafast@1.3.1
  - graphile-build-pg@5.3.1

## 5.3.0

### Minor Changes

- [#3168](https://github.com/graphile/crystal/pull/3168)
  [`39bb5b6`](https://github.com/graphile/crystal/commit/39bb5b699addf676b0a12500a1f886b9cd2b6b8e)
  Thanks [@tsnobip](https://github.com/tsnobip)! - Introduce `@argNDescription`
  smart tag to allow documentation of PostgreSQL function arguments, where N is
  the zero-based index of the argument.

- [#3251](https://github.com/graphile/crystal/pull/3251)
  [`cd04dd0`](https://github.com/graphile/crystal/commit/cd04dd095caaefe6477d2db609c421a2407cdd91)
  Thanks [@benjie](https://github.com/benjie)! - Set
  `preset.gather.pgMultipassIntrospection` to `true` to enable
  `pg-introspection`'s new multipass introspection feature. This reduces
  schema-building memory and registry size significantly in databases where many
  resources are not exposed via PostGraphile (e.g. where there are unexposed
  schemas, GRANTs used to choose what to expose, or in databases that use an
  identical schema for each tenant where we've observed a 97% (!!) reduction in
  heapTotal usage from building a schema).

- [#3154](https://github.com/graphile/crystal/pull/3154)
  [`8f91f06`](https://github.com/graphile/crystal/commit/8f91f0621b4effa2c9c678ccffd17836252aa8b2)
  Thanks [@benjie](https://github.com/benjie)! - PgLtreePlugin now supports
  `ltree` type installed into schemas outside the Postgres `search_path`

### Patch Changes

- [#3278](https://github.com/graphile/crystal/pull/3278)
  [`978a2e8`](https://github.com/graphile/crystal/commit/978a2e826d3c48a2ee504c387af4eb059a983a88)
  Thanks [@benjie](https://github.com/benjie)! - Graphile Utils now exports a
  `scopedUtils` helper to bind Graphile helpers to a named generated type scope,
  useful alongside `@graphile-pro/postgraphile` type generation. The returned
  helpers can then infer table matches, attribute names, and other generated
  types from that scope.

  ```ts
  import { scopedUtils } from "postgraphile/utils";

  // These plugin factories will now automatically use the `<"api">` scope for
  // generated types.
  const { addPgTableOrderBy, addPgTableCondition } = scopedUtils("api");

  addPgTableOrderBy("public.users", (_build, orderByAscDesc) =>
    orderByAscDesc("BY_ID", "id"),
  );
  addPgTableCondition("public.users", "matchesId", (build) => {
    // ...
  });
  ```

- [#3289](https://github.com/graphile/crystal/pull/3289)
  [`f4a54b8`](https://github.com/graphile/crystal/commit/f4a54b852193f15a880375110026b467615b524b)
  Thanks [@benjie](https://github.com/benjie)! - Reduces database round trips
  during multipass introspection, including when discovering multi-hop `@ref`
  paths.

- [#3241](https://github.com/graphile/crystal/pull/3241)
  [`70ac137`](https://github.com/graphile/crystal/commit/70ac13730ff8a40d150f2557d8ee6938bd9054cd)
  Thanks [@benjie](https://github.com/benjie)! - Remove a few more descriptions
  when using the minify preset.

- [#3275](https://github.com/graphile/crystal/pull/3275)
  [`4006e74`](https://github.com/graphile/crystal/commit/4006e745910be3220ed1594ca0c4b56a4c7d4b1e)
  Thanks [@benjie](https://github.com/benjie)! - Fix issue with untyped usage of
  orderByAscDesc

- [#3289](https://github.com/graphile/crystal/pull/3289)
  [`828c108`](https://github.com/graphile/crystal/commit/828c108b01dd2ec1178425a784c80dc61cd01ff1)
  Thanks [@benjie](https://github.com/benjie)! - Fixes multipass discovery of
  enums referenced by `@foreignKey` so GraphQL fields use the expected enum
  type. Related tables now expose their `@ref` fields when the entire ref path
  stays within the exposed schemas.

  Table-backed enum values now follow primary key order. Tables without a
  primary key use the first unique constraint whose columns are all declared
  `NOT NULL`.

- [#3282](https://github.com/graphile/crystal/pull/3282)
  [`581dfed`](https://github.com/graphile/crystal/commit/581dfed305527b14d84c0ccf47173b05bda0a197)
  Thanks [@benjie](https://github.com/benjie)! - `pg-introspection` gains
  `includePolicy` multipass introspection helper to make it easy to explicitly
  request certain database entities be included in the introspection results.

- [#3251](https://github.com/graphile/crystal/pull/3251)
  [`8aa5408`](https://github.com/graphile/crystal/commit/8aa5408f9a31390f2335b9f18b7b1765ab087e83)
  Thanks [@benjie](https://github.com/benjie)! - Allow `@types/node` versions
  22, 24 and 26, making it easier for consumers to use the Node.js types that
  match their projects.

- [#3228](https://github.com/graphile/crystal/pull/3228)
  [`52b45ae`](https://github.com/graphile/crystal/commit/52b45aedc8e32cd17e8c86ec09f00d57f5765d6e)
  Thanks [@benjie](https://github.com/benjie)! - Fixes a bug where smart tags
  such as `@sortable` and `@filterable` would have a function appear in the
  schema (e.g. as order/filter options) even though invoking the function would
  always result in a permissions error. If you're using PgRBACPlugin (enabled by
  default in Amber preset, disabled by V4 preset unless `ignoreRBAC: false` is
  specified) then this might result in some inaccessible fields being removed
  from your GraphQL schema.

- [#3277](https://github.com/graphile/crystal/pull/3277)
  [`c27629f`](https://github.com/graphile/crystal/commit/c27629ff48ed9fe7e65590f41b6db2898ce31e3e)
  Thanks [@benjie](https://github.com/benjie)! - When using
  `@graphile-pro/postgraphile` v0.4.0+ for type generation,
  `addPgTableCondition` now infers the table's attributes for
  `condition.where({ type: "attribute", ... })` in `apply` callbacks.

- [#3242](https://github.com/graphile/crystal/pull/3242)
  [`220beb3`](https://github.com/graphile/crystal/commit/220beb352c94e84681b74603a0706d5db4e64609)
  Thanks [@benjie](https://github.com/benjie)! - The `minify` preset and
  MinifySchemaPlugin now enable you to configure if you'd like descriptions
  (default: true), deprecation reasons (default: true) and deprecated entities
  (default: false) dropped from the schema on minify.

- [#3276](https://github.com/graphile/crystal/pull/3276)
  [`71d38cf`](https://github.com/graphile/crystal/commit/71d38cfba66aae28afbe85192aedeedbac423e91)
  Thanks [@benjie](https://github.com/benjie)! - `addPgTableOrderBy`'s callback
  gains an `orderByAscDesc` helper:

  ```ts
  addPgTableOrderBy("public.users", (_build, orderByAscDesc) =>
    orderByAscDesc("BY_ID", "id"),
  );
  ```

  When using the latest PostGraphile Pro plugin (v0.4.0+) to generate types,
  this helper infers the resource from `"public.users"` and checks attribute
  names in strings, order specs, and query builder callbacks. (The standalone
  `orderByAscDesc` export still requires an explicit resource type for
  table-specific checking.)

- Updated dependencies
  [[`978a2e8`](https://github.com/graphile/crystal/commit/978a2e826d3c48a2ee504c387af4eb059a983a88),
  [`9043312`](https://github.com/graphile/crystal/commit/90433121721ae55ddbc58bc0671343b62369aa61),
  [`4e3eed9`](https://github.com/graphile/crystal/commit/4e3eed927a09f0a36938d482f2eda86cab15156a),
  [`85c2ae5`](https://github.com/graphile/crystal/commit/85c2ae5807a30310e22c8b7f685603d2e362fdaf),
  [`6290ef9`](https://github.com/graphile/crystal/commit/6290ef93dc25748c5dbc74ec35d6a79fc4f765cd),
  [`81e4bd4`](https://github.com/graphile/crystal/commit/81e4bd40e92fbab863bebe5708d335f1eac923ec),
  [`39bb5b6`](https://github.com/graphile/crystal/commit/39bb5b699addf676b0a12500a1f886b9cd2b6b8e),
  [`f4a54b8`](https://github.com/graphile/crystal/commit/f4a54b852193f15a880375110026b467615b524b),
  [`b47e1e8`](https://github.com/graphile/crystal/commit/b47e1e803c697853bb33a57a0ae370f0667b9849),
  [`70ac137`](https://github.com/graphile/crystal/commit/70ac13730ff8a40d150f2557d8ee6938bd9054cd),
  [`b6e235b`](https://github.com/graphile/crystal/commit/b6e235b596884567c1ec4cf9776ca683184040ae),
  [`6e438e0`](https://github.com/graphile/crystal/commit/6e438e058efd6822cd2838c53e2f5c3a3af1f868),
  [`4006e74`](https://github.com/graphile/crystal/commit/4006e745910be3220ed1594ca0c4b56a4c7d4b1e),
  [`061e748`](https://github.com/graphile/crystal/commit/061e7483703dbde46893577d247ddd38582132d2),
  [`828c108`](https://github.com/graphile/crystal/commit/828c108b01dd2ec1178425a784c80dc61cd01ff1),
  [`581dfed`](https://github.com/graphile/crystal/commit/581dfed305527b14d84c0ccf47173b05bda0a197),
  [`8aa5408`](https://github.com/graphile/crystal/commit/8aa5408f9a31390f2335b9f18b7b1765ab087e83),
  [`26f4188`](https://github.com/graphile/crystal/commit/26f418812f05f798bf3be5117e7933abf150ece8),
  [`52b45ae`](https://github.com/graphile/crystal/commit/52b45aedc8e32cd17e8c86ec09f00d57f5765d6e),
  [`909bba2`](https://github.com/graphile/crystal/commit/909bba295280bbc46a365ef3a08bc3eae236b5fd),
  [`5a5490e`](https://github.com/graphile/crystal/commit/5a5490e2cff4c7c0df4c0a9d605027cffea30068),
  [`12a8bd0`](https://github.com/graphile/crystal/commit/12a8bd0c1df0466d42d3b2217bf964b0834169ee),
  [`c27629f`](https://github.com/graphile/crystal/commit/c27629ff48ed9fe7e65590f41b6db2898ce31e3e),
  [`cd04dd0`](https://github.com/graphile/crystal/commit/cd04dd095caaefe6477d2db609c421a2407cdd91),
  [`220beb3`](https://github.com/graphile/crystal/commit/220beb352c94e84681b74603a0706d5db4e64609),
  [`8f91f06`](https://github.com/graphile/crystal/commit/8f91f0621b4effa2c9c678ccffd17836252aa8b2),
  [`71d38cf`](https://github.com/graphile/crystal/commit/71d38cfba66aae28afbe85192aedeedbac423e91)]:
  - graphile-utils@5.2.0
  - grafast@1.3.0
  - @dataplan/pg@1.3.0
  - graphile-build-pg@5.3.0
  - graphile-build@5.2.2

## 5.2.2

### Patch Changes

- [#3298](https://github.com/graphile/crystal/pull/3298)
  [`49e5db2`](https://github.com/graphile/crystal/commit/49e5db291d69398ac99a6a6165e989de9be2b830)
  Thanks [@benjie](https://github.com/benjie)! - Detect duplicate directive
  arguments by name in `extendSchema`.

- [#3298](https://github.com/graphile/crystal/pull/3298)
  [`49e5db2`](https://github.com/graphile/crystal/commit/49e5db291d69398ac99a6a6165e989de9be2b830)
  Thanks [@benjie](https://github.com/benjie)! - Treat an empty deprecation
  reason as a deprecation.

- [#3298](https://github.com/graphile/crystal/pull/3298)
  [`830c26c`](https://github.com/graphile/crystal/commit/830c26c31655e10ed1e4a6c5f84df1d0156ae729)
  Thanks [@benjie](https://github.com/benjie)! - Preserve argument defaults of
  `0`, `false`, `""`, and `null` when an argument or its variable is omitted.

  Preserve explicit `null` argument defaults declared with `extendSchema`.

- [#3298](https://github.com/graphile/crystal/pull/3298)
  [`830c26c`](https://github.com/graphile/crystal/commit/830c26c31655e10ed1e4a6c5f84df1d0156ae729)
  Thanks [@benjie](https://github.com/benjie)! - Stricter handling of falsy
  values.

- [#3298](https://github.com/graphile/crystal/pull/3298)
  [`49e5db2`](https://github.com/graphile/crystal/commit/49e5db291d69398ac99a6a6165e989de9be2b830)
  Thanks [@benjie](https://github.com/benjie)! - Pass JWT claims such as
  `false`, `0`, and `""` through to PostgreSQL settings.

- [#3298](https://github.com/graphile/crystal/pull/3298)
  [`49e5db2`](https://github.com/graphile/crystal/commit/49e5db291d69398ac99a6a6165e989de9be2b830)
  Thanks [@benjie](https://github.com/benjie)! - Honour zero JWT expirations and
  signing lifetimes.

- [#3290](https://github.com/graphile/crystal/pull/3290)
  [`b9cd9fd`](https://github.com/graphile/crystal/commit/b9cd9fdc8c052adb6be48e2e25ad576fe97bd1e4)
  Thanks [@benjie](https://github.com/benjie)! - Fix cursor pagination sometimes
  skipping rows when an `ORDER BY` column is nullable.
- Updated dependencies
  [[`49e5db2`](https://github.com/graphile/crystal/commit/49e5db291d69398ac99a6a6165e989de9be2b830),
  [`49e5db2`](https://github.com/graphile/crystal/commit/49e5db291d69398ac99a6a6165e989de9be2b830),
  [`830c26c`](https://github.com/graphile/crystal/commit/830c26c31655e10ed1e4a6c5f84df1d0156ae729),
  [`830c26c`](https://github.com/graphile/crystal/commit/830c26c31655e10ed1e4a6c5f84df1d0156ae729),
  [`49e5db2`](https://github.com/graphile/crystal/commit/49e5db291d69398ac99a6a6165e989de9be2b830),
  [`b9cd9fd`](https://github.com/graphile/crystal/commit/b9cd9fdc8c052adb6be48e2e25ad576fe97bd1e4)]:
  - graphile-utils@5.1.1
  - graphile-build@5.2.1
  - grafast@1.2.2
  - @dataplan/pg@1.2.2
  - grafserv@1.0.4
  - graphile-config@1.1.3
  - graphile-build-pg@5.2.2

## 5.2.1

### Patch Changes

- [#3237](https://github.com/graphile/crystal/pull/3237)
  [`d08b898`](https://github.com/graphile/crystal/commit/d08b898010ef6cbbdf2f365c62b9f5cc850b72fa)
  Thanks [@hos](https://github.com/hos)! - Fix
  `Cannot read properties of undefined (reading '0')` when a step is inlined via
  subquery into a parent `.single()` that found no row.
- Updated dependencies
  [[`d08b898`](https://github.com/graphile/crystal/commit/d08b898010ef6cbbdf2f365c62b9f5cc850b72fa)]:
  - @dataplan/pg@1.2.1

## 5.2.0

### Minor Changes

- [#3148](https://github.com/graphile/crystal/pull/3148)
  [`854e98a`](https://github.com/graphile/crystal/commit/854e98aa7f81bf85a879d7ac85ae30c807cfc7c3)
  Thanks [@benjie](https://github.com/benjie)! - Switch `PgSelectStep` and
  `PgUnionStep` from a subquery lateral join to a **materialized** CTE lateral
  join. This appears to fix some bad planning decisions that Postgres can make,
  e.g. where it might attempt a full table scan hash join rather than a fast
  loop with efficient index lookups.

- [#3172](https://github.com/graphile/crystal/pull/3172)
  [`ead97bc`](https://github.com/graphile/crystal/commit/ead97bc8071b2f4272ba8faf9ae86e302408359a)
  Thanks [@benjie](https://github.com/benjie)! - `build.getGraphQLTypeByPgCodec`
  now reflects input/output type based on variant; manual narrowing is no longer
  required.

- [#3178](https://github.com/graphile/crystal/pull/3178)
  [`80545aa`](https://github.com/graphile/crystal/commit/80545aa82b3c108f4738b61579bc5dbfbbd63917)
  Thanks [@benjie](https://github.com/benjie)! - `pgResource.get(...)` now
  allows steps representing null/undefined in each field - requiring the steps
  be non-null does not guarantee the result will exist so it just adds burden
  for plan writers without benefit.

- [#3185](https://github.com/graphile/crystal/pull/3185)
  [`fac3cd3`](https://github.com/graphile/crystal/commit/fac3cd3d10c1501fc7decf55c634ff1dd79d10a2)
  Thanks [@benjie](https://github.com/benjie)! - `PgInsertSingleStep`,
  `PgUpdateSingleStep` and `PgDeleteSingleStep` gain new experimental "wrap"
  functionality allowing you to wrap a CRUD mutation with logic before and after
  whilst retaining access to the database transaction (e.g. to allow
  abort/rollback). Useful for data validation, coercion, result validation, and
  auditing.

- [#3192](https://github.com/graphile/crystal/pull/3192)
  [`e8709d1`](https://github.com/graphile/crystal/commit/e8709d1ed9cf883d0a434d36915a1e1b82291f0a)
  Thanks [@benjie](https://github.com/benjie)! - PgExecutor now groups similar
  queries and runs them through the same connection, reducing the overhead from
  multiple transaction handshakes and making better use of prepared statements
  and similar optimizations. Reduces both parallelism and overhead, hopefully
  netting an overall performance win with some potential per-request latency
  trade-offs.

- [#3173](https://github.com/graphile/crystal/pull/3173)
  [`c7dfb07`](https://github.com/graphile/crystal/commit/c7dfb072592ac0a706b2a2b2d27307fe4db3fbbe)
  Thanks [@benjie](https://github.com/benjie)! - Fixed @returnType for functions
  returning setof (for lists and connections) - thanks @tsnobip!

- [#3146](https://github.com/graphile/crystal/pull/3146)
  [`cfda9fa`](https://github.com/graphile/crystal/commit/cfda9fa6905a6f6eeca12e77bfb1f13024368283)
  Thanks [@benjie](https://github.com/benjie)! - `PgSelectStep` now allows
  influencing the inlining strategy used to inline one query into a parent with
  `setInliningStrategy(...)`: `preferLeftJoin`, `preferSubquery`, `auto` or
  `forbidden`. It also allows influencing how child queries inline into the
  current query with `setChildInliningStrategy(...)`; this applies when the
  child uses `auto`, unless set to `forbidden` in which case children are not
  inlined.

  The auto behavior (default) is now smarter: rather than always using a left
  join where possible (as before), the system will now aim to have no more than
  7 joins (to avoid combinatorics pressure in PostgreSQL query planning) and
  will also not use a left join to inline a PgSelectStep that itself has joins,
  inlined children, or `.apply()`s - instead a subquery will be used. This will
  likely impact your query performances (hence semver minor) but hopefully in a
  positive way - especially if you have large queries with lots of to-one
  relations at many depths.

- [#3125](https://github.com/graphile/crystal/pull/3125)
  [`a531205`](https://github.com/graphile/crystal/commit/a531205c0022e45f39f16bc53018b6d0ee7fe1fa)
  Thanks [@benjie](https://github.com/benjie)! - Empty ranges are now recognized
  and represented both on input and output.

- [#3180](https://github.com/graphile/crystal/pull/3180)
  [`2ab53f8`](https://github.com/graphile/crystal/commit/2ab53f8e81e88206ee3f5d79f634d959bc4558d5)
  Thanks [@benjie](https://github.com/benjie)! - Use `unnest()` rather than
  `json_array_elements()` to feed pgSettings to Postgres.

- [#3178](https://github.com/graphile/crystal/pull/3178)
  [`753ee63`](https://github.com/graphile/crystal/commit/753ee63dbf96d9eb536a67eede6a9f09f0f12e24)
  Thanks [@benjie](https://github.com/benjie)! - `pgResource.find(...)` is now
  more precise about the requirements of the fields; previously `Step<any>` was
  accepted, but now the Step must represent the datatype of the field (or
  null/undefined).

- [#3122](https://github.com/graphile/crystal/pull/3122)
  [`7d10815`](https://github.com/graphile/crystal/commit/7d1081585f94f901cf05586fe06fc259618210fc)
  Thanks [@benjie](https://github.com/benjie)! - Improves types in
  `@dataplan/pg` around codecs, resources, nullability, range values, and
  resource execution arguments. Adds support for PostGraphile Pro (V5) type
  generation.

  **NOTE**: `pgResource.execute(...)` no longer accepts `pgCodec` in the
  arguments; it was always ignored internally because the parameter codec was
  used, now we explicitly don't accept it. `{ step, name?, pgCodec }` &rarr;
  `{ step, name? }`

  The new PostGraphile Pro (V5) plugin can generate registry, plan resolver,
  introspection (for smart tags) and other related types, and even supports
  correct types across multiple PostGraphile schemas in the same TypeScript
  environment. The generated-schema-aware types provide checked schema names,
  tables, fields, arguments, nullability, and PostgreSQL resource types where
  available, while preserving broad fallbacks when they are not.

  With this plugin, many of the standard PostGraphile APIs can become more
  strongly typed with minimal user input. If you only have one PostGraphile
  instance then using the default generation should be picked up automatically
  by most plugin helpers -- `extendSchema()`, `wrapPlans()` (for the
  filter-based form of `wrapPlans()`, pass the `scope` property to options
  rather than adding a generic, this allows the filter return type to still be
  inferred automatically), `pgSmartTags()`, `changeNullability()`,
  `addPgTableCondition()`, `addPgTableOrderBy()` -- and for manual plugins you
  can use the `scopedPlugin(...)` helper to define your plugin. If you run
  multiple schemas then you can pass a generic (e.g.
  `extendSchema<"public-api">(...)`) to indicate the types to use.

- [#3177](https://github.com/graphile/crystal/pull/3177)
  [`23fe156`](https://github.com/graphile/crystal/commit/23fe156e14ac3971ac71d33b230b6340252aa5fa)
  Thanks [@benjie](https://github.com/benjie)! - Automatically skip fetches when
  we know no rows can be returned due to `WHERE some_column = null` (which is
  always falsy).

- [#3185](https://github.com/graphile/crystal/pull/3185)
  [`e529f24`](https://github.com/graphile/crystal/commit/e529f2454f5f899f29ff156ecb7f242ea43b7753)
  Thanks [@benjie](https://github.com/benjie)! - `PgUpdateSingleStep` no longer
  throws an error if you don't provide any values to update; instead it simply
  exits having changed no rows.

- [#3138](https://github.com/graphile/crystal/pull/3138)
  [`3953e87`](https://github.com/graphile/crystal/commit/3953e87e72096281bb6b0edb8b3c96b6c05a8961)
  Thanks [@benjie](https://github.com/benjie)! - Slightly more stable ordering
  is used in schema construction, to make schemas ordering more stable. (Sadly,
  introducing this is likely to change the order of your schema.)

- [#3144](https://github.com/graphile/crystal/pull/3144)
  [`56ae052`](https://github.com/graphile/crystal/commit/56ae0524d74b9162b433afb4cc32b23e69a97bd7)
  Thanks [@benjie](https://github.com/benjie)! - `addPgTableCondition()` and
  `addPgTableOrderBy()` now support the match being specified as a string:
  `my_schema.my_table` or `"my.weird.schema"."my""weird""table"` saving you
  having to type out object definitions (previously:
  `{schemaName:"my_schema",tableName:"my_table"}`)

### Patch Changes

- [#3151](https://github.com/graphile/crystal/pull/3151)
  [`f309fd7`](https://github.com/graphile/crystal/commit/f309fd716ebf1aaa21ef0b3c8ef0b25c7772953e)
  Thanks [@benjie](https://github.com/benjie)! - Did you know the parent step
  for a table type isn't necessarily a PgSelectSingleStep? It can also be a
  PgInsertSingleStep, PgUpdateSingleStep or PgDeleteSingleStep. Normally this
  doesn't matter to much - if all you're doing is `.get(attr)` then it should
  work great (and makes the mutations better because they're only
  `RETURNING ...` the attributes you need); but if you want to do
  `$parent.select(...)` now you have an issue...

  Introducing `PgClassSingleStep.toSelectSingle()`; now you can easily get a
  PgSelectSingleStep to work with:

  ```ts
  const myPlan = ($parentClass: PgClassSingleStep, fieldArgs) => {
    const $parent: PgSelectSingleStep = $parentClass.toSelectSingle();
    $parent.select(/*...*/)
  ```

- [#3109](https://github.com/graphile/crystal/pull/3109)
  [`e991bd8`](https://github.com/graphile/crystal/commit/e991bd887243bb7cac6426e3e1c54e2ebb0ccc31)
  Thanks [@benjaie](https://github.com/benjaie)! - Add groundwork for modified
  PostgreSQL codecs keyed by type modifier and constraints, including base-codec
  relationships for GraphQL type resolution.

- [#3173](https://github.com/graphile/crystal/pull/3173)
  [`901c0d1`](https://github.com/graphile/crystal/commit/901c0d1e508f445b03bf848fdf38793aaff2194a)
  Thanks [@benjie](https://github.com/benjie)! - Fixes bug in "Reads and enables
  pagination through a set of ..." message (Int4 -> Int, Int8 -> BigInt, honours
  inflection for types, etc)

- [#3182](https://github.com/graphile/crystal/pull/3182)
  [`061e9b2`](https://github.com/graphile/crystal/commit/061e9b22ed8bc4b514de6a1e670a131628a3f27c)
  Thanks [@benjie](https://github.com/benjie)! - Performance: add deduplication
  of queries directly to `pgSelect`.

- [#3186](https://github.com/graphile/crystal/pull/3186)
  [`03251c3`](https://github.com/graphile/crystal/commit/03251c370f5b7fa1c6e1573aa771033d3d09cb16)
  Thanks [@benjaie](https://github.com/benjaie)! - Add
  `GraphileConfig.DataplanPgClient` in more places so you get your chosen
  adaptor showing up in the types automatically.

- [#3132](https://github.com/graphile/crystal/pull/3132)
  [`ce7a395`](https://github.com/graphile/crystal/commit/ce7a39548af4dfc830f63cdf00b7a669a01ccfcc)
  Thanks [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! -
  Remove `stripInternal` from the shared TypeScript compiler options.
  Previously, symbols tagged with `/** @internal */` were stripped from the
  generated `.d.ts` declaration files; they will now be included. This makes
  internal APIs visible in TypeScript but does not change any runtime behaviour.

- [#3176](https://github.com/graphile/crystal/pull/3176)
  [`0ea54a4`](https://github.com/graphile/crystal/commit/0ea54a423f7e2f3d802a2f98099427a7c24bd898)
  Thanks [@benjaie](https://github.com/benjaie)! - Improve types for
  `wrapPlans()`' SmartFieldPlanResolver.

- [#3152](https://github.com/graphile/crystal/pull/3152)
  [`bd44c67`](https://github.com/graphile/crystal/commit/bd44c67fd675a16d5c96d71be20604d2fe0c5ab9)
  Thanks [@benjie](https://github.com/benjie)! - Query builder gains
  `.getOrderIsUnique()` with some big comments about how you probably shouldn't
  use it...

- [#3175](https://github.com/graphile/crystal/pull/3175)
  [`6856d78`](https://github.com/graphile/crystal/commit/6856d7836d6b88d545b0f5b2b8c23bad2da937b1)
  Thanks [@benjaie](https://github.com/benjaie)! - The `@dataplan/pg` adaptor
  type is now guessed from which adaptors you have loaded into TypeScript (via
  path imports), so casting `@dataplan/pg`'s `PgClient` to
  `NodePostgresPgClient` (to indicate you're using `@dataplan/pg/adaptors/pg`)
  should no longer be necessary in most cases.

- [#3142](https://github.com/graphile/crystal/pull/3142)
  [`582e349`](https://github.com/graphile/crystal/commit/582e3497e2cb665f73be581da775d0b5e4577473)
  Thanks [@benjie](https://github.com/benjie)! - `addPgTableOrderBy`'s
  `orderByAscDesc` helper can now handle a list of expressions via the callback
  shape.

- [#3187](https://github.com/graphile/crystal/pull/3187)
  [`92dbe1b`](https://github.com/graphile/crystal/commit/92dbe1b1d9acf696df84322f31ab05c77d09c578)
  Thanks [@benjie](https://github.com/benjie)! - `*WithPgClient()` steps can now
  use full Multistep syntax, not just record syntax

- [#3194](https://github.com/graphile/crystal/pull/3194)
  [`4b948fc`](https://github.com/graphile/crystal/commit/4b948fc7a440887ee35f43e22fa0ae0f420ec3c1)
  Thanks [@benjie](https://github.com/benjie)! - Fix a bug in `connection()`
  where adding pagination arguments (e.g. `first: 0`) for a connection over a
  full-pagination-support step would force the underlying collection to fetch
  even when none of the data was needed for rendering (e.g. no
  `nodes`/`edges`/`pageInfo` requested). This is particularly relevant to
  PostGraphile queries such as `{ allRows(first: 0) { totalCount } }` which
  would incorrectly issue two SQL queries instead of one.

- [#3135](https://github.com/graphile/crystal/pull/3135)
  [`f47ce6d`](https://github.com/graphile/crystal/commit/f47ce6d2a541e937713c930f69936d2ce66ff756)
  Thanks [@benjie](https://github.com/benjie)! - `wrapPlans` can use full
  `GraphileBuild.Build` object in callback, not partial type.

- [#3188](https://github.com/graphile/crystal/pull/3188)
  [`a38b59f`](https://github.com/graphile/crystal/commit/a38b59fecdfef010aab86ece61c64d42f152a166)
  Thanks [@benjie](https://github.com/benjie)! - Expose `prepare` function that
  performs operation planning but does not execute the operation. Useful for
  pre-warming the operation plan cache on server start.

- [#3172](https://github.com/graphile/crystal/pull/3172)
  [`18bbd00`](https://github.com/graphile/crystal/commit/18bbd00b85dd32b248e5832bafa5d2202402c96c)
  Thanks [@benjie](https://github.com/benjie)! - `build.getTypeMetaByName` now
  returns a TypeScript union of TypeMeta that differentiates over
  `{kind: "OBJECT" | "INTERFACE" | "UNION" | "SCALAR" | "ENUM" | "INPUT_OBJECT", ...}`,
  allowing you to get a typed `scope` by simply asserting the `typeMeta.kind`
  you're expecting.
- Updated dependencies
  [[`8fc04f0`](https://github.com/graphile/crystal/commit/8fc04f0ecf8bfaac713992b494b94f61f942630b),
  [`5e6bb5f`](https://github.com/graphile/crystal/commit/5e6bb5f173f97bf92ab1dd9324d8f3e0897812cb),
  [`854e98a`](https://github.com/graphile/crystal/commit/854e98aa7f81bf85a879d7ac85ae30c807cfc7c3),
  [`7c39592`](https://github.com/graphile/crystal/commit/7c39592b14290536d9db19ad811e89e7eef3388c),
  [`85a3d1c`](https://github.com/graphile/crystal/commit/85a3d1c4610c4e74086d6cb1f05ed25e8904da02),
  [`26a3fc4`](https://github.com/graphile/crystal/commit/26a3fc47952afe75eaafa647249f197ce06ee10e),
  [`ead97bc`](https://github.com/graphile/crystal/commit/ead97bc8071b2f4272ba8faf9ae86e302408359a),
  [`92978f3`](https://github.com/graphile/crystal/commit/92978f39316da4e18c619be255d775d0e29843f7),
  [`f309fd7`](https://github.com/graphile/crystal/commit/f309fd716ebf1aaa21ef0b3c8ef0b25c7772953e),
  [`80545aa`](https://github.com/graphile/crystal/commit/80545aa82b3c108f4738b61579bc5dbfbbd63917),
  [`fac3cd3`](https://github.com/graphile/crystal/commit/fac3cd3d10c1501fc7decf55c634ff1dd79d10a2),
  [`e991bd8`](https://github.com/graphile/crystal/commit/e991bd887243bb7cac6426e3e1c54e2ebb0ccc31),
  [`631ed94`](https://github.com/graphile/crystal/commit/631ed94ec6a26c0016ef60fc561b612139b7460c),
  [`e8709d1`](https://github.com/graphile/crystal/commit/e8709d1ed9cf883d0a434d36915a1e1b82291f0a),
  [`c7dfb07`](https://github.com/graphile/crystal/commit/c7dfb072592ac0a706b2a2b2d27307fe4db3fbbe),
  [`901c0d1`](https://github.com/graphile/crystal/commit/901c0d1e508f445b03bf848fdf38793aaff2194a),
  [`e3bbac3`](https://github.com/graphile/crystal/commit/e3bbac34cb35274c45ed932a0ace174e16c16052),
  [`061e9b2`](https://github.com/graphile/crystal/commit/061e9b22ed8bc4b514de6a1e670a131628a3f27c),
  [`cfda9fa`](https://github.com/graphile/crystal/commit/cfda9fa6905a6f6eeca12e77bfb1f13024368283),
  [`a531205`](https://github.com/graphile/crystal/commit/a531205c0022e45f39f16bc53018b6d0ee7fe1fa),
  [`261078d`](https://github.com/graphile/crystal/commit/261078dc4839e00048e8bb6a8e27bb91374c56a0),
  [`2ab53f8`](https://github.com/graphile/crystal/commit/2ab53f8e81e88206ee3f5d79f634d959bc4558d5),
  [`90810f5`](https://github.com/graphile/crystal/commit/90810f52024bb2ab006864a5701b4df99be5e1a1),
  [`03251c3`](https://github.com/graphile/crystal/commit/03251c370f5b7fa1c6e1573aa771033d3d09cb16),
  [`0c73163`](https://github.com/graphile/crystal/commit/0c73163f8f543ec7ef709f177346341506d6daf7),
  [`753ee63`](https://github.com/graphile/crystal/commit/753ee63dbf96d9eb536a67eede6a9f09f0f12e24),
  [`ce7a395`](https://github.com/graphile/crystal/commit/ce7a39548af4dfc830f63cdf00b7a669a01ccfcc),
  [`0ea54a4`](https://github.com/graphile/crystal/commit/0ea54a423f7e2f3d802a2f98099427a7c24bd898),
  [`7d10815`](https://github.com/graphile/crystal/commit/7d1081585f94f901cf05586fe06fc259618210fc),
  [`bd44c67`](https://github.com/graphile/crystal/commit/bd44c67fd675a16d5c96d71be20604d2fe0c5ab9),
  [`23fe156`](https://github.com/graphile/crystal/commit/23fe156e14ac3971ac71d33b230b6340252aa5fa),
  [`6856d78`](https://github.com/graphile/crystal/commit/6856d7836d6b88d545b0f5b2b8c23bad2da937b1),
  [`582e349`](https://github.com/graphile/crystal/commit/582e3497e2cb665f73be581da775d0b5e4577473),
  [`92dbe1b`](https://github.com/graphile/crystal/commit/92dbe1b1d9acf696df84322f31ab05c77d09c578),
  [`e529f24`](https://github.com/graphile/crystal/commit/e529f2454f5f899f29ff156ecb7f242ea43b7753),
  [`4b948fc`](https://github.com/graphile/crystal/commit/4b948fc7a440887ee35f43e22fa0ae0f420ec3c1),
  [`3953e87`](https://github.com/graphile/crystal/commit/3953e87e72096281bb6b0edb8b3c96b6c05a8961),
  [`f0efc90`](https://github.com/graphile/crystal/commit/f0efc90930ffb1c43e3dab63c21a5b244bf2f94c),
  [`f47ce6d`](https://github.com/graphile/crystal/commit/f47ce6d2a541e937713c930f69936d2ce66ff756),
  [`56ae052`](https://github.com/graphile/crystal/commit/56ae0524d74b9162b433afb4cc32b23e69a97bd7),
  [`92b3ddf`](https://github.com/graphile/crystal/commit/92b3ddfaac44b273757c263529b41fd7bd25aaeb),
  [`a38b59f`](https://github.com/graphile/crystal/commit/a38b59fecdfef010aab86ece61c64d42f152a166),
  [`18bbd00`](https://github.com/graphile/crystal/commit/18bbd00b85dd32b248e5832bafa5d2202402c96c)]:
  - grafast@1.2.0
  - graphile-utils@5.1.0
  - @dataplan/pg@1.2.0
  - graphile-build-pg@5.2.0
  - @dataplan/json@1.0.2
  - @graphile/lru@5.0.1
  - grafserv@1.0.3
  - graphile-build@5.2.0
  - graphile-config@1.1.2
  - pg-sql2@5.0.2
  - tamedevil@0.1.2

## 5.1.5

### Patch Changes

- [#3145](https://github.com/graphile/crystal/pull/3145)
  [`f026f03`](https://github.com/graphile/crystal/commit/f026f030042fd052e402817bc8270cecf6900465)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug in
  `loadOneWithPgClient` and `loadManyWithPgClient` where the PG client might be
  released early if the loader returns a list of promises (or promise to the
  same). Solution is simple: wrap the list with `Promise.all(...)`.

- [#3143](https://github.com/graphile/crystal/pull/3143)
  [`321ea65`](https://github.com/graphile/crystal/commit/321ea650e4f93ad2b7d8611f1883c01f81b610a3)
  Thanks [@nick-kang](https://github.com/nick-kang)! - Apply
  `pgSettingsForIntrospection` when reading enum table values.

- [#3137](https://github.com/graphile/crystal/pull/3137)
  [`637408c`](https://github.com/graphile/crystal/commit/637408cec8c9c7c6c8f14a0be719d2b128c9834e)
  Thanks [@benjie](https://github.com/benjie)! - Fixes a planning bug where
  adding a non-unary dependency A to a unary step B correctly converts B to be
  non-unary... but didn't _cascade_ that change to unary steps that depend on B.
  The result was runtime (rather than plantime) exceptions:
  `GrafastInternalError<58bc38e2-8722-4c19-ba38-fd01a020654b>: unary step SomeStep[17] cannot be made dependent on non-unary step SomeOtherStep[29]!`
  This is now resolved by cascading the change.

- [#3116](https://github.com/graphile/crystal/pull/3116)
  [`19af784`](https://github.com/graphile/crystal/commit/19af784de17fc1f6c9e075c3270ce311213537a3)
  Thanks [@benjie](https://github.com/benjie)! - Address a slow memory leak in
  GraphQL subscriptions that can cause OOM errors when a single subscription
  hits many hundreds of thousands of events. The cause was racing an
  abortPromise with each event, causing the abort promise to build up a large
  list of callbacks in its internal Promise mechanics when the event always won
  the race. The fix was to move from using a promise for abort to an
  AbortController, where the abort task can be released after each event
  successfully resolves, avoiding memory buildup. Also applied this fix to
  similar patterns elsewhere in the codebase, albeit places much less sensitive
  to this issue.

- [#3128](https://github.com/graphile/crystal/pull/3128)
  [`56e8708`](https://github.com/graphile/crystal/commit/56e8708a7467f3902ca68b1b745b688f06bbd800)
  Thanks [@benjie](https://github.com/benjie)! - Fix a bug where `trap()` would
  prevent connection-capable list steps from resolving correctly (often
  replacing them with `null`).
- Updated dependencies
  [[`f026f03`](https://github.com/graphile/crystal/commit/f026f030042fd052e402817bc8270cecf6900465),
  [`321ea65`](https://github.com/graphile/crystal/commit/321ea650e4f93ad2b7d8611f1883c01f81b610a3),
  [`637408c`](https://github.com/graphile/crystal/commit/637408cec8c9c7c6c8f14a0be719d2b128c9834e),
  [`8717725`](https://github.com/graphile/crystal/commit/87177254c2cdaf46a446e60ff7b7e7485523a6c8),
  [`19af784`](https://github.com/graphile/crystal/commit/19af784de17fc1f6c9e075c3270ce311213537a3),
  [`4d113fa`](https://github.com/graphile/crystal/commit/4d113faa99e83efb1780f0972669f3d9c1d1c959),
  [`56e8708`](https://github.com/graphile/crystal/commit/56e8708a7467f3902ca68b1b745b688f06bbd800),
  [`ddf58fa`](https://github.com/graphile/crystal/commit/ddf58faafdbb194da11f0bca429285c25747c964)]:
  - @dataplan/pg@1.1.2
  - graphile-build-pg@5.1.4
  - grafast@1.1.3
  - grafserv@1.0.2
  - graphile-config@1.1.1

## 5.1.4

### Patch Changes

- [#3038](https://github.com/graphile/crystal/pull/3038)
  [`c90768b`](https://github.com/graphile/crystal/commit/c90768bdf13589708674ae82ced3e33e74283bcf)
  Thanks [@benjaie](https://github.com/benjaie)! - Add new `inhibitOnEmpty` and
  `inhibitIf` early exit helpers to Grafast.

- Updated dependencies
  [[`c90768b`](https://github.com/graphile/crystal/commit/c90768bdf13589708674ae82ced3e33e74283bcf)]:
  - grafast@1.1.2

## 5.1.3

### Patch Changes

- [#3119](https://github.com/graphile/crystal/pull/3119)
  [`53ffec5`](https://github.com/graphile/crystal/commit/53ffec58685ad8881664990a8f93d095a36a8413)
  Thanks [@benjie](https://github.com/benjie)! - Grafast now exports
  `variableValues()` helper to make moving from GraphQL.js resolvers to Grafast
  plan resolvers easier.

- [#3121](https://github.com/graphile/crystal/pull/3121)
  [`4b6f5bf`](https://github.com/graphile/crystal/commit/4b6f5bf91ce1ddcddc498319ebaf48b94b50d755)
  Thanks [@benjie](https://github.com/benjie)! - Allow PostgreSQL enum table
  with no values... catch at GraphQL layer.

- [#3085](https://github.com/graphile/crystal/pull/3085)
  [`711f932`](https://github.com/graphile/crystal/commit/711f93271f7d3c4eb74ef884e6f07f7591329d85)
  Thanks [@benjie](https://github.com/benjie)! - Fix types in
  `loadOne`/`loadMany` that were allowing steps to become `Step<Promise<TData>>`
  rather than `Step<TData>`. Steps will never represent a promise.

- [#3118](https://github.com/graphile/crystal/pull/3118)
  [`1ad8bce`](https://github.com/graphile/crystal/commit/1ad8bced55e11f0144d458f62c67a840de858d71)
  Thanks [@benjie](https://github.com/benjie)! - Adds `parentType` to
  `FieldInfo` so it's easier to emulate GraphQLResolveInfo when migrating to
  Grafast.
- Updated dependencies
  [[`53ffec5`](https://github.com/graphile/crystal/commit/53ffec58685ad8881664990a8f93d095a36a8413),
  [`4b6f5bf`](https://github.com/graphile/crystal/commit/4b6f5bf91ce1ddcddc498319ebaf48b94b50d755),
  [`711f932`](https://github.com/graphile/crystal/commit/711f93271f7d3c4eb74ef884e6f07f7591329d85),
  [`1ad8bce`](https://github.com/graphile/crystal/commit/1ad8bced55e11f0144d458f62c67a840de858d71)]:
  - grafast@1.1.1
  - graphile-build-pg@5.1.3

## 5.1.2

### Patch Changes

- [#3113](https://github.com/graphile/crystal/pull/3113)
  [`fce4f8c`](https://github.com/graphile/crystal/commit/fce4f8c6417d5f6d7cca7227264d60a17dbb2157)
  Thanks [@benjie](https://github.com/benjie)! - Add more details to `scope` of
  row-by-unique accessor fields

- [#3114](https://github.com/graphile/crystal/pull/3114)
  [`10cab4a`](https://github.com/graphile/crystal/commit/10cab4ab16311f156e40a7df10fd0471f19e6378)
  Thanks [@benjie](https://github.com/benjie)! - Node accessor fields now get
  additional scopes (for better plugin hooking).

- Updated dependencies
  [[`fce4f8c`](https://github.com/graphile/crystal/commit/fce4f8c6417d5f6d7cca7227264d60a17dbb2157),
  [`10cab4a`](https://github.com/graphile/crystal/commit/10cab4ab16311f156e40a7df10fd0471f19e6378)]:
  - graphile-build-pg@5.1.2
  - graphile-build@5.1.1

## 5.1.1

### Patch Changes

- [#3107](https://github.com/graphile/crystal/pull/3107)
  [`a56df3a`](https://github.com/graphile/crystal/commit/a56df3ae4abe5b79b7f81f641f9a75eda3c288a0)
  Thanks [@benjie](https://github.com/benjie)! - In development,
  `$pgSelect.orderBy(...)` now has some runtime validation rather than relying
  solely on types.

- [#3107](https://github.com/graphile/crystal/pull/3107)
  [`dca7492`](https://github.com/graphile/crystal/commit/dca74929c1813119cb5d729a4cc18912e12cdd26)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug in `addPgTableOrderBy`
  that meant that an override for the `nullable` parameter would be ignored.

- [#3105](https://github.com/graphile/crystal/pull/3105)
  [`0b00895`](https://github.com/graphile/crystal/commit/0b00895e7fcbb905e8232235e7883b9cc8c12548)
  Thanks [@benjie](https://github.com/benjie)! - Introduce
  build.getPgCodecByDatabaseName helper.

- [#3108](https://github.com/graphile/crystal/pull/3108)
  [`c67c6ef`](https://github.com/graphile/crystal/commit/c67c6ef8a5312f6a217322dc0c013dc4b9c0dd30)
  Thanks [@benjaie](https://github.com/benjaie)! - Turn getGraphQLTypeByPgCodec
  situations into a string union with central registry so it can be
  autocompleted.

- [#3112](https://github.com/graphile/crystal/pull/3112)
  [`cc61adc`](https://github.com/graphile/crystal/commit/cc61adc5c10afdd5530d6170e96ae009e47a8866)
  Thanks [@benjie](https://github.com/benjie)! - Add `@isIndexed` smart tag so
  columns and foreign key constraints can be treated as if they are indexed even
  if they aren't (for the purposes of the default index behavior plugin)
- Updated dependencies
  [[`a56df3a`](https://github.com/graphile/crystal/commit/a56df3ae4abe5b79b7f81f641f9a75eda3c288a0),
  [`dca7492`](https://github.com/graphile/crystal/commit/dca74929c1813119cb5d729a4cc18912e12cdd26),
  [`d228173`](https://github.com/graphile/crystal/commit/d228173ba16a09c0a599a56ed77f607de75be166),
  [`0b00895`](https://github.com/graphile/crystal/commit/0b00895e7fcbb905e8232235e7883b9cc8c12548),
  [`c67c6ef`](https://github.com/graphile/crystal/commit/c67c6ef8a5312f6a217322dc0c013dc4b9c0dd30),
  [`cc61adc`](https://github.com/graphile/crystal/commit/cc61adc5c10afdd5530d6170e96ae009e47a8866),
  [`5d0f9bc`](https://github.com/graphile/crystal/commit/5d0f9bc3a0e0dcfb05c5377e29973c5a0d253c7e)]:
  - @dataplan/pg@1.1.1
  - graphile-utils@5.0.3
  - graphile-build-pg@5.1.1

## 5.1.0

### Minor Changes

- [#3084](https://github.com/graphile/crystal/pull/3084)
  [`dd3db66`](https://github.com/graphile/crystal/commit/dd3db664c1315ee594e190e9723a667da7806cfa)
  Thanks [@benjie](https://github.com/benjie)! - Add 'oid' as a builtin type.

- [#3098](https://github.com/graphile/crystal/pull/3098)
  [`75444ac`](https://github.com/graphile/crystal/commit/75444ac72b03f8479fb4e007795be247ad5e8115)
  Thanks [@benjie](https://github.com/benjie)! - Fix: index behaviors plugin
  updated so that only attributes (columns) on tables, materialized views and
  foreign tables are scanned for indexes; all other types (including composite
  types, views, ...) are given the benefit of the doubt.

  This might result in more fields showing up in your schema.

- [#3081](https://github.com/graphile/crystal/pull/3081)
  [`557791f`](https://github.com/graphile/crystal/commit/557791f9c4760cc384a1de142faf487ae557115e)
  Thanks [@benjie](https://github.com/benjie)! - V4 preset now supports `@omit`
  smart tags with spaces between values (e.g. `@omit create, update, delete`
  rather than `@omit create,update,delete`)

- [#3097](https://github.com/graphile/crystal/pull/3097)
  [`b28eb75`](https://github.com/graphile/crystal/commit/b28eb7564124aa052b5b835de0dc040748ddbdc0)
  Thanks [@benjie](https://github.com/benjie)! - V4 preset now also grants
  `+filterProc` behavior when `@filterable` is present. Fixes compatibility with
  `postgraphile-plugin-connection-filter`.

- [#3090](https://github.com/graphile/crystal/pull/3090)
  [`35d8b3e`](https://github.com/graphile/crystal/commit/35d8b3e440b8b7f6d6db49344bba2963d4536eaf)
  Thanks [@benjie](https://github.com/benjie)! - Bugfix: the V4 preset now
  correctly ignores `@omit select` like V4 would. Previously, the V4 preset
  would silently turn `@omit select` into `-select`, which differs to V4's
  handling of this. (Note: `@omit read` is probably what you're looking for,
  `@omit select` is silently ignored.)

- [#3060](https://github.com/graphile/crystal/pull/3060)
  [`c21f24c`](https://github.com/graphile/crystal/commit/c21f24c2f34dac34f7c264b66ce56721bb155ae5)
  Thanks [@benjie](https://github.com/benjie)! - `makeSchema` now awaits the
  writing of the SDL if enabled by `exportSchemaSDLPath`

### Patch Changes

- [#3065](https://github.com/graphile/crystal/pull/3065)
  [`9446f64`](https://github.com/graphile/crystal/commit/9446f64f35b7f6f46fd4ea37fbde67331f4ac947)
  Thanks [@benjie](https://github.com/benjie)! - `fieldArgs` are now created in
  the root plan and applied in the layer plan of the target step; this fixes an
  issue where fieldArgs could not be applied to step with side effects.

- [#3088](https://github.com/graphile/crystal/pull/3088)
  [`d3d4376`](https://github.com/graphile/crystal/commit/d3d4376dbf900b53f87e85574839939b85a31dbb)
  Thanks [@benjie](https://github.com/benjie)! - Add
  `pgResource.extensions.isView`, `.isMaterializedView`, `.isForeignTable` so
  plugins can determine which resources came from views/materialized
  views/foreign tables.

- [#3099](https://github.com/graphile/crystal/pull/3099)
  [`4b5b673`](https://github.com/graphile/crystal/commit/4b5b6730748c75a9a94502d933eeb2eae6c8504c)
  Thanks [@benjie](https://github.com/benjie)! - PostGraphile will only throw an
  error when it fails to read enum table values from a table in a published
  schema (one in the `schemas` list in your pgServices); enum tables in other
  schemas will result in a warning instead (since during the gather phase we
  don't know whether or not they will be needed come schema build time).

- [#3089](https://github.com/graphile/crystal/pull/3089)
  [`24a9481`](https://github.com/graphile/crystal/commit/24a94819ec9d35fb147c5228d6803f455109eda7)
  Thanks [@benjie](https://github.com/benjie)! - Domain codecs can now indicate
  if they have a default value.

- [#3071](https://github.com/graphile/crystal/pull/3071)
  [`3dff681`](https://github.com/graphile/crystal/commit/3dff681c8da4c66c37ac2f82896dc869b54d0c21)
  Thanks [@benjie](https://github.com/benjie)! - Previously we used
  `rootValue()` to represent the Query type; but in GraphQL.js rootValue can be
  null/undefined. Typically you just need a truthy value, so we now use an empty
  object.

- [#3077](https://github.com/graphile/crystal/pull/3077)
  [`5f95b1c`](https://github.com/graphile/crystal/commit/5f95b1c6ee298b3fcde49a41621861ea44809f9d)
  Thanks [@benjie](https://github.com/benjie)! - CLIs will now correctly
  auto-import `graphile.config.mts` files (previously `graphile.config.ts` files
  worked, but `graphile.config.mts` files would be ignored). With all major
  versions of Node.js now having native support for type stripping and
  require(esm), we recommend moving your configuration files to TypeScript
  (using ESM and erasable syntax only).

- [#3078](https://github.com/graphile/crystal/pull/3078)
  [`00bb2ba`](https://github.com/graphile/crystal/commit/00bb2babf1900d396d064f88de520f524f67c94f)
  Thanks [@evolkmann](https://github.com/evolkmann)! - Export types related to
  the `pgSmartTags`/etc utils (`PgSmartTagRule`, `PgSmartTagTags`,
  `PgSmartTagFilterFunction`, `JSONPgSmartTags`, etc.).

- [#3083](https://github.com/graphile/crystal/pull/3083)
  [`3cbbd88`](https://github.com/graphile/crystal/commit/3cbbd88f8be499796ef2604a15f157094f0caa29)
  Thanks [@benjie](https://github.com/benjie)! - Add safer assumptions to
  `@omit` behavior fallback

- Updated dependencies
  [[`9446f64`](https://github.com/graphile/crystal/commit/9446f64f35b7f6f46fd4ea37fbde67331f4ac947),
  [`dd3db66`](https://github.com/graphile/crystal/commit/dd3db664c1315ee594e190e9723a667da7806cfa),
  [`d3d4376`](https://github.com/graphile/crystal/commit/d3d4376dbf900b53f87e85574839939b85a31dbb),
  [`d5fa38b`](https://github.com/graphile/crystal/commit/d5fa38bf6fadea8d71be9372b10e814e07dccb1a),
  [`56f8add`](https://github.com/graphile/crystal/commit/56f8add2f7b99d7ceee0c5c18354b236f6194537),
  [`1a9b835`](https://github.com/graphile/crystal/commit/1a9b835d0b8bc8adb22a864a23eff0c521e2309f),
  [`ccbbd7c`](https://github.com/graphile/crystal/commit/ccbbd7c6d4245ab5f0f1a2e6a5f2f8611241ea3c),
  [`65527f8`](https://github.com/graphile/crystal/commit/65527f86826757e1c92a7e8b4e74fc2a299b740c),
  [`3b56a51`](https://github.com/graphile/crystal/commit/3b56a51ad751ce14b0c8c167df09bc9c3fbc11c3),
  [`e60e2ed`](https://github.com/graphile/crystal/commit/e60e2ed455068a1d745af99fe6f9f779a8ce8088),
  [`79b234e`](https://github.com/graphile/crystal/commit/79b234e4eea1844349bcef673f37e1858e11ef57),
  [`f0d1f48`](https://github.com/graphile/crystal/commit/f0d1f487ecd12299cd5e416aa5c7282dfd7c9992),
  [`4b5b673`](https://github.com/graphile/crystal/commit/4b5b6730748c75a9a94502d933eeb2eae6c8504c),
  [`75444ac`](https://github.com/graphile/crystal/commit/75444ac72b03f8479fb4e007795be247ad5e8115),
  [`24a9481`](https://github.com/graphile/crystal/commit/24a94819ec9d35fb147c5228d6803f455109eda7),
  [`3dff681`](https://github.com/graphile/crystal/commit/3dff681c8da4c66c37ac2f82896dc869b54d0c21),
  [`350dd8d`](https://github.com/graphile/crystal/commit/350dd8df273c44f3a51805a99e48497300942de3),
  [`8b3904d`](https://github.com/graphile/crystal/commit/8b3904dcd26d95e0459ca4b8c469e13cf9454dc1),
  [`d3156df`](https://github.com/graphile/crystal/commit/d3156df8cd95c517f329ffa904bb2fec9db2b370),
  [`5f95b1c`](https://github.com/graphile/crystal/commit/5f95b1c6ee298b3fcde49a41621861ea44809f9d),
  [`00bb2ba`](https://github.com/graphile/crystal/commit/00bb2babf1900d396d064f88de520f524f67c94f),
  [`c21f24c`](https://github.com/graphile/crystal/commit/c21f24c2f34dac34f7c264b66ce56721bb155ae5)]:
  - graphile-build-pg@5.1.0
  - grafast@1.1.0
  - @dataplan/pg@1.1.0
  - @dataplan/json@1.0.1
  - grafserv@1.0.1
  - graphile-build@5.1.0
  - graphile-config@1.1.0
  - graphile-utils@5.0.2

## 5.0.3

### Patch Changes

- [#3054](https://github.com/graphile/crystal/pull/3054)
  [`109c7fe`](https://github.com/graphile/crystal/commit/109c7fea6147e2bc82f805b148c33b6233481098)
  Thanks [@benjie](https://github.com/benjie)! - Require newer versions of
  @dataplan/pg graphile-build and grafast so we can rely on the new
  PgCondition/setParams methods

## 5.0.2

### Patch Changes

- [#3034](https://github.com/graphile/crystal/pull/3034)
  [`582476e`](https://github.com/graphile/crystal/commit/582476e69c58a6e192dec8be53adf590dfa9c769)
  Thanks [@benjaie](https://github.com/benjaie)! - Add `TYPES.unknown` codec to
  make porting from V4 easier

- Updated dependencies
  [[`b992c23`](https://github.com/graphile/crystal/commit/b992c23948b168859c9e911d87dba41557af3f10),
  [`582476e`](https://github.com/graphile/crystal/commit/582476e69c58a6e192dec8be53adf590dfa9c769),
  [`385d557`](https://github.com/graphile/crystal/commit/385d557a464d8e273f8e5bd0688421d52fa0e8ea)]:
  - tamedevil@0.1.1
  - graphile-build-pg@5.0.2
  - @dataplan/pg@1.0.2
  - graphile-build@5.0.1

## 5.0.1

### Patch Changes

- [#2974](https://github.com/graphile/crystal/pull/2974)
  [`52364e7`](https://github.com/graphile/crystal/commit/52364e71e4b6cade8e7b797f07f35d8ad4ecb039)
  Thanks [@benjie](https://github.com/benjie)! - V4 preset now adds build.pgSql
  (=build.sql) for back compat

- [#3028](https://github.com/graphile/crystal/pull/3028)
  [`b1b6bf3`](https://github.com/graphile/crystal/commit/b1b6bf3c6daa88a16158d07e5650b236c2d77634)
  Thanks [@benjie](https://github.com/benjie)! - Fix homepage URL in
  package.json

- [#2983](https://github.com/graphile/crystal/pull/2983)
  [`86aab72`](https://github.com/graphile/crystal/commit/86aab720d5f963fe1f41845a465e7684097df09d)
  Thanks [@msotnikov](https://github.com/msotnikov)! - Optimize ACL role
  lookups, significantly improving performance for schemas with many roles
  (reported 11,000 roles goes from 20+ minutes to 5 seconds!)

- [#3012](https://github.com/graphile/crystal/pull/3012)
  [`23c5c6e`](https://github.com/graphile/crystal/commit/23c5c6e80ca831c84b65b3c3442253a80cb28633)
  Thanks [@benjie](https://github.com/benjie)! - Further enhance performance of
  pgIntrospection through precomputed lookups.

- [#2973](https://github.com/graphile/crystal/pull/2973)
  [`dda2e78`](https://github.com/graphile/crystal/commit/dda2e7897e69681b326baed5e15d047b6393e314)
  Thanks [@benjie](https://github.com/benjie)! - Restore `sql.TRUE`, `sql.FALSE`
  and `sql.NULL` from v4 of pg-sql2.

- Updated dependencies
  [[`be429b8`](https://github.com/graphile/crystal/commit/be429b8d2ce7e9923af076cb89d8483fa44e6ae0),
  [`4555428`](https://github.com/graphile/crystal/commit/45554280b59d955e4e1e2a589d1f87717f4e48a0),
  [`86fa95c`](https://github.com/graphile/crystal/commit/86fa95c93937e5483cceb16b5afaafb0fdec5397),
  [`92106c3`](https://github.com/graphile/crystal/commit/92106c3b8e8ef34e68c52503dc22d13d30d85a9e),
  [`dda2e78`](https://github.com/graphile/crystal/commit/dda2e7897e69681b326baed5e15d047b6393e314),
  [`647ed8b`](https://github.com/graphile/crystal/commit/647ed8b5993f1e676fbce8e9c6e9dfec7b99ed10)]:
  - @dataplan/pg@1.0.1
  - graphile-build-pg@5.0.1
  - grafast@1.0.1
  - graphile-config@1.0.1
  - graphile-utils@5.0.1
  - pg-sql2@5.0.1

## 5.0.0

Identical to 5.0.0-rc.10.

PostGraphile has been rewritten from the ground-up on top of the cutting edge
[Gra*fast* planning and execution engine for GraphQL](https://grafast.org/news/2026-03-24-v1-released).
This has done away with the complexity and awkwardness of V4's lookahead system
and replaced it with a much more concise, straightforward, and ergonomic API in
the form of "plan resolvers".

This re-write gave us a chance to also solve a huge number of longstanding
issues in PostGraphile and enable a wealth of new features and capabilities.

Read more about the PostGraphile V5 release in the
[release announcement](https://postgraphile.org/news/2026-03-24-v5-published),
find out how to migrate from V4 to V5 in the
[migration guide](https://postgraphile.org/postgraphile/5/migrating-from-v4/)
(and keep an eye out for the codemods we hope to publish soon!), or check out a
list of some of the
[main new features of PostGraphile V5](https://postgraphile.org/postgraphile/5/migrating-from-v4/v5-new-feature-summary).

A huge thank you to all of our sponsors and testers who have made this release
possible; some people have been running PostGraphile V5 in production for well
over a year already, and we really appreciate their dedication and feedback.

We'd also like to extend our heartfelt thanks to the Featured Sponsors who
helped support many of the key PostGraphile V5 and Gra*fast* development
efforts: **The Guild, Dovetail, Steelhead, Surge, Netflix, StoryScript, Chad
Furman, Fanatics, Enzuzo and Accenture**.

## 5.0.0-rc.10

### Patch Changes

- [#2990](https://github.com/graphile/crystal/pull/2990)
  [`5d408bd`](https://github.com/graphile/crystal/commit/5d408bd4fc33d1d4f2dc0410c7379a97406682e6)
  Thanks [@benjie](https://github.com/benjie)! - No code changes. Updates the
  release process, cleans up package.json, uses fixed identifiers for peer
  dependencies (unless they're explicit dependencies also). Hopefully move to
  trusted publishing.
- Updated dependencies
  [[`5d408bd`](https://github.com/graphile/crystal/commit/5d408bd4fc33d1d4f2dc0410c7379a97406682e6)]:
  - graphile-build-pg@5.0.0-rc.8
  - graphile-build@5.0.0-rc.6
  - graphile-utils@5.0.0-rc.8
  - @dataplan/json@1.0.0-rc.6
  - graphile-config@1.0.0-rc.6
  - @dataplan/pg@1.0.0-rc.8
  - grafserv@1.0.0-rc.7
  - grafast@1.0.0-rc.9
  - tamedevil@0.1.0-rc.6
  - pg-sql2@5.0.0-rc.5
  - @graphile/lru@5.0.0-rc.5

## 5.0.0-rc.9

### Patch Changes

- [#2968](https://github.com/graphile/crystal/pull/2968)
  [`f9b5e53`](https://github.com/graphile/crystal/commit/f9b5e533c57180ef18f6687e4c924049a9378b7c)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 PostgreSQL function
  parameters `required` property has been removed and replaced with its inverse
  `optional`. Checks for `parameter.required` should be replaced with
  `!parameter.optional`. Omitting this configuration option will now have the
  effect of marking the parameter as _required_ (which matches Postgres'
  default) rather than _optional_ as before.

  (A temporary `getter` has been added to allow both `required` and `optional`
  to be used for a short time, but this will output a warning if it's hit and
  will not persist through an executable schema export. Please update your code
  to use `optional` instead of `required` as soon as possible, we'll be removing
  this compatibility shim once V5 is released.)

- Updated dependencies
  [[`f9b5e53`](https://github.com/graphile/crystal/commit/f9b5e533c57180ef18f6687e4c924049a9378b7c)]:
  - graphile-build-pg@5.0.0-rc.7
  - @dataplan/pg@1.0.0-rc.7

## 5.0.0-rc.8

### Minor Changes

- [#2954](https://github.com/graphile/crystal/pull/2954)
  [`eb9695b`](https://github.com/graphile/crystal/commit/eb9695ba9bd04f28473cf78bc4e3a2b862c58c9e)
  Thanks [@dargmuesli](https://github.com/dargmuesli)! - Add tsvector and
  tsquery support

### Patch Changes

- [#2957](https://github.com/graphile/crystal/pull/2957)
  [`5615d3f`](https://github.com/graphile/crystal/commit/5615d3f37ecd78aff6503069e09481b72ff95618)
  Thanks [@benjie](https://github.com/benjie)! - Significantly reduce the size
  of a PostGraphile exported schema (around 20% reduction on test fixtures) by:
  - marking optional things as optional
  - excluding many optional things from being specified in configuration objects
    (including `tags` objects if no tags are present)
  - using `LIST_TYPES` for PostgreSQL builtin list types
  - extracting inline function definitions to be global functions where
    appropriate, and simplifying functions where not

  Breaking changes to types (but more accurate reflection of reality):
  - `extensions` is now marked as optional in many places.
  - `extensions.tags` is now marked optional in many places.
  - `PgCodecAttribute.notNull` is now marked as optional.
  - `PgResourceParameter.requires` is now marked as optional.
  - `PgCodecRelation.isUnique` is now marked as optional.
  - `pgGetArgDetailsFromParameters().argDetails.postgresArgName` is now optional
    (may return `undefined` in addition to `null`) and `.required` is now
    optional (returns `boolean | undefined`)

- [#2959](https://github.com/graphile/crystal/pull/2959)
  [`8384026`](https://github.com/graphile/crystal/commit/83840262d8a6bc734840037d87cf9d7cd5292585)
  Thanks [@benjie](https://github.com/benjie)! - Add experimental schema
  minification support, useful for people exporting to Lambda or similar.

- [#2967](https://github.com/graphile/crystal/pull/2967)
  [`dbdc8d8`](https://github.com/graphile/crystal/commit/dbdc8d8138164028ec2953ff81531e9238ecf05c)
  Thanks [@benjie](https://github.com/benjie)! - Further optimize the `optimize`
  step in Graphile Export

- [#2964](https://github.com/graphile/crystal/pull/2964)
  [`8543720`](https://github.com/graphile/crystal/commit/8543720a111133234b20b5448b83887fcb0f0708)
  Thanks [@benjie](https://github.com/benjie)! - Reduce export size by
  simplifying a plan resolver.

- [#2962](https://github.com/graphile/crystal/pull/2962)
  [`b73416b`](https://github.com/graphile/crystal/commit/b73416b09c947fc0ce57ea9d4f26d15679dbc112)
  Thanks [@benjaie](https://github.com/benjaie)! - Improve export optimization
  to remove redundant repeated identifier arguments from local helper function
  calls, resulting in smaller and more straight-forward exports and easier
  optimizations for third-party plugins where `import`s are discouraged.
- Updated dependencies
  [[`5615d3f`](https://github.com/graphile/crystal/commit/5615d3f37ecd78aff6503069e09481b72ff95618),
  [`b793077`](https://github.com/graphile/crystal/commit/b793077f81c0bb56e5cb75853c06db6f934223ff),
  [`8384026`](https://github.com/graphile/crystal/commit/83840262d8a6bc734840037d87cf9d7cd5292585),
  [`81ade71`](https://github.com/graphile/crystal/commit/81ade71eb278d1d9a6283e7bef48328964e5e56c),
  [`57dfa70`](https://github.com/graphile/crystal/commit/57dfa70b70b026c4d84d58a6fd64731f22f7b11a),
  [`d15e1c2`](https://github.com/graphile/crystal/commit/d15e1c2dc9ffad906d08d3ec2963034494d43d98),
  [`eb9695b`](https://github.com/graphile/crystal/commit/eb9695ba9bd04f28473cf78bc4e3a2b862c58c9e),
  [`c0b8af9`](https://github.com/graphile/crystal/commit/c0b8af9162059607109028e53e7fa65304f09449),
  [`5821e39`](https://github.com/graphile/crystal/commit/5821e397f02166ac6c27de1e24089eee0b995968),
  [`c9fd9f3`](https://github.com/graphile/crystal/commit/c9fd9f3132ffbce7f7562e7c86b64eb41762fd92),
  [`60c8690`](https://github.com/graphile/crystal/commit/60c8690d20f70aab8af0380aa3a83a5cc03b4c2b),
  [`8543720`](https://github.com/graphile/crystal/commit/8543720a111133234b20b5448b83887fcb0f0708),
  [`b73416b`](https://github.com/graphile/crystal/commit/b73416b09c947fc0ce57ea9d4f26d15679dbc112)]:
  - graphile-build-pg@5.0.0-rc.6
  - graphile-build@5.0.0-rc.5
  - graphile-utils@5.0.0-rc.7
  - @dataplan/pg@1.0.0-rc.6
  - grafast@1.0.0-rc.8
  - tamedevil@0.1.0-rc.5

## 5.0.0-rc.7

### Patch Changes

- [#2937](https://github.com/graphile/crystal/pull/2937)
  [`8f50146`](https://github.com/graphile/crystal/commit/8f5014605d2d3a3353ab99e2ac4bbadaadcccdca)
  Thanks [@benjie](https://github.com/benjie)! - Eliminate dangling promises,
  reducing chance of process exit due to unhandled promise rejection.

- [#2950](https://github.com/graphile/crystal/pull/2950)
  [`f75fc20`](https://github.com/graphile/crystal/commit/f75fc20c07f71fb8e8322d14ee1267e294bc0beb)
  Thanks [@benjie](https://github.com/benjie)! - Add support for `baked()` and
  `apply()` in input object definitions in `extendSchema()`.
- Updated dependencies
  [[`04a7a75`](https://github.com/graphile/crystal/commit/04a7a75af90e03ac6949113dde1a23b493043a5b),
  [`8f50146`](https://github.com/graphile/crystal/commit/8f5014605d2d3a3353ab99e2ac4bbadaadcccdca),
  [`5e83533`](https://github.com/graphile/crystal/commit/5e83533f2d7005ba031d800c079e21f9fa1fecd5),
  [`03e5ce5`](https://github.com/graphile/crystal/commit/03e5ce5b3feaed585b9fabef9e81a0b0564bc725),
  [`cdeae97`](https://github.com/graphile/crystal/commit/cdeae97178c40cfcb1a4a4c470ea98b4376856dc),
  [`0971ae0`](https://github.com/graphile/crystal/commit/0971ae065c952837237c2e8c0ee2021b30f82f86),
  [`f75fc20`](https://github.com/graphile/crystal/commit/f75fc20c07f71fb8e8322d14ee1267e294bc0beb),
  [`f213a8e`](https://github.com/graphile/crystal/commit/f213a8e4813ec79beddc81fc994314e99a9b67f9)]:
  - grafserv@1.0.0-rc.6
  - graphile-build-pg@5.0.0-rc.5
  - graphile-config@1.0.0-rc.5
  - @dataplan/pg@1.0.0-rc.5
  - grafast@1.0.0-rc.7
  - @dataplan/json@1.0.0-rc.5
  - graphile-utils@5.0.0-rc.6

## 5.0.0-rc.6

### Patch Changes

- [#2934](https://github.com/graphile/crystal/pull/2934)
  [`3bb06eb`](https://github.com/graphile/crystal/commit/3bb06eb073777029d0db1639ad303cc76aa557f9)
  Thanks [@benjie](https://github.com/benjie)! - Fix major bug in PostGraphile
  v5 RC5 where smart tag string matching matches all entities after the first
  check due to mutation.
- Updated dependencies
  [[`3bb06eb`](https://github.com/graphile/crystal/commit/3bb06eb073777029d0db1639ad303cc76aa557f9),
  [`fc2f84f`](https://github.com/graphile/crystal/commit/fc2f84f62777b3e6ad952121a0fe8e4595f6ec4f)]:
  - graphile-utils@5.0.0-rc.5
  - grafast@1.0.0-rc.6

## 5.0.0-rc.5

### Patch Changes

- [`a3722d6`](https://github.com/graphile/crystal/commit/a3722d613bc6fb9e32f167aae9a31eaa422ceef1)
  Thanks [@benjie](https://github.com/benjie)! - Refactor to enable TypeScript
  options rewriteRelativeImportExtensions and erasableSyntaxOnly (including
  using .ts extensions in source code)

- [#2912](https://github.com/graphile/crystal/pull/2912)
  [`ebe1d22`](https://github.com/graphile/crystal/commit/ebe1d22e45156d9ec2274f291bbb824405e02049)
  Thanks [@benjie](https://github.com/benjie)! - Ruru now depends on ruru-types
  package - stripped down vs ruru-components

- [#2895](https://github.com/graphile/crystal/pull/2895)
  [`7b20942`](https://github.com/graphile/crystal/commit/7b2094266477eab8b94c77e3009199d3897cb097)
  Thanks [@benjie](https://github.com/benjie)! - Fix the `wrapPlans()` resolver
  emulation warning to only occur when the type has no `assertStep`, group
  related calls and log them together, offer an option to disable this warning
  (along with the ability to name the plugin), and introduce an error page with
  detailed information about the why and how to fix of the issue.

- [#2927](https://github.com/graphile/crystal/pull/2927)
  [`1d5d63e`](https://github.com/graphile/crystal/commit/1d5d63e376999b1b4d911e75cbff77a07d4e17b9)
  Thanks [@benjie](https://github.com/benjie)! - Added Fastify v5 adaptor
  (copy/paste of v4 adaptor)

- [#2897](https://github.com/graphile/crystal/pull/2897)
  [`7ca663e`](https://github.com/graphile/crystal/commit/7ca663e055a20f8d5e3f1c424896f1d120c4443a)
  Thanks [@benjie](https://github.com/benjie)! - Fix various places where
  `inflection.builtin()` was not called, and thus changes to builtin inflection
  were not reflected. (Also adds test to prevent regression.)
- Updated dependencies
  [[`9eb3829`](https://github.com/graphile/crystal/commit/9eb3829ea337041e4585e0cfeb63b44e87d7d14f),
  [`a3722d6`](https://github.com/graphile/crystal/commit/a3722d613bc6fb9e32f167aae9a31eaa422ceef1),
  [`8b4b611`](https://github.com/graphile/crystal/commit/8b4b611b42d167e06c5b1048f532d180468637e8),
  [`e688cc1`](https://github.com/graphile/crystal/commit/e688cc18f26b5b2d4e836e14cb44fadb544ae82c),
  [`0f913ee`](https://github.com/graphile/crystal/commit/0f913ee4d91e9383aceda001640e171aa8a3069a),
  [`7b20942`](https://github.com/graphile/crystal/commit/7b2094266477eab8b94c77e3009199d3897cb097),
  [`5fc379e`](https://github.com/graphile/crystal/commit/5fc379ea1ee56ea033a3f7d8c4a1ee00a6c83de7),
  [`1d5d63e`](https://github.com/graphile/crystal/commit/1d5d63e376999b1b4d911e75cbff77a07d4e17b9),
  [`7ca663e`](https://github.com/graphile/crystal/commit/7ca663e055a20f8d5e3f1c424896f1d120c4443a)]:
  - graphile-build@5.0.0-rc.4
  - graphile-utils@5.0.0-rc.4
  - @dataplan/json@1.0.0-rc.4
  - graphile-config@1.0.0-rc.4
  - @dataplan/pg@1.0.0-rc.4
  - grafast@1.0.0-rc.5
  - graphile-build-pg@5.0.0-rc.4
  - grafserv@1.0.0-rc.5
  - tamedevil@0.1.0-rc.4
  - pg-sql2@5.0.0-rc.4
  - @graphile/lru@5.0.0-rc.4

## 5.0.0-rc.4

### Patch Changes

- [#2876](https://github.com/graphile/crystal/pull/2876)
  [`c2ae685`](https://github.com/graphile/crystal/commit/c2ae685a5ce001f79356c4a994613b16cdb01475)
  Thanks [@benjie](https://github.com/benjie)! - When the PostgreSQL LISTEN is
  interrupted (networking issue/server restart/etc), subscriptions will now be
  TERMINATED. This is a change in behavior to ensure that messages are not
  dropped without client knowledge - we want at-least-once delivery, and if we
  can't guarantee that we should terminate the subscription so the client can
  perform any necessary resynchronization.

- [#2877](https://github.com/graphile/crystal/pull/2877)
  [`1e45a3d`](https://github.com/graphile/crystal/commit/1e45a3d6495cfea45bfdde95af889a453b82def3)
  Thanks [@benjie](https://github.com/benjie)! - Safety - use null prototype
  objects in more places.

- [#2873](https://github.com/graphile/crystal/pull/2873)
  [`0772086`](https://github.com/graphile/crystal/commit/0772086411a55d56b4e345cff1eef133eee31b36)
  Thanks [@benjie](https://github.com/benjie)! - Update TypeScript configuration
  to support Node 22 minimum

- [#2849](https://github.com/graphile/crystal/pull/2849)
  [`a60ed2a`](https://github.com/graphile/crystal/commit/a60ed2acc7abbdfce727eaef48f6ca0349c24635)
  Thanks [@benjie](https://github.com/benjie)! - "Transliterate" non-latin
  characters so that schemas can be constructed more easily when characters
  incompatible with GraphQL's `Name` are used.

  To disable, remove the new plugin:

  ```diff
   const preset = {
     extends: [AmberPreset /* ... */],
  +  disablePlugins: ['TransliterationPlugin'],
     /* ... */
   }
  ```

- [#2881](https://github.com/graphile/crystal/pull/2881)
  [`1606298`](https://github.com/graphile/crystal/commit/1606298cdac2938e02675d0e7e5e134364ac7bcf)
  Thanks [@benjie](https://github.com/benjie)! - Fix `{"isTrusted": true}` error
  that would be output in Ruru when websocket connection unexpectedly
  terminated.

- [#2887](https://github.com/graphile/crystal/pull/2887)
  [`a565503`](https://github.com/graphile/crystal/commit/a5655035dfee7000c1d37e4791354d7a2ba35792)
  Thanks [@benjie](https://github.com/benjie)! - Internals reworked to use
  `Promise.withResolvers()` instead of removed `defer()` function.

- [#2878](https://github.com/graphile/crystal/pull/2878)
  [`d9ccc82`](https://github.com/graphile/crystal/commit/d9ccc82a30ca6167f480e5c8bc15d17df51c0d1c)
  Thanks [@benjie](https://github.com/benjie)! - Eliminate a number of potential
  unhandled promise rejection issues by adding noop-handling.

- [#2888](https://github.com/graphile/crystal/pull/2888)
  [`1a56db2`](https://github.com/graphile/crystal/commit/1a56db2f53bc455a3d3ba6555a2cd777b27b271c)
  Thanks [@benjaie](https://github.com/benjaie)! - Node v22+ is required for
  this module.

- [#2883](https://github.com/graphile/crystal/pull/2883)
  [`2e770df`](https://github.com/graphile/crystal/commit/2e770df354db58d39aead55c3aeca8ee2fb41833)
  Thanks [@benjie](https://github.com/benjie)! - Ruru gains ability to export
  schema as SDL (with options!)

- [#2850](https://github.com/graphile/crystal/pull/2850)
  [`456d387`](https://github.com/graphile/crystal/commit/456d387887bb6fb9a880d2c3cd8cc6ece8391cf0)
  Thanks [@benjie](https://github.com/benjie)! - Handle primary key columns
  called `Id`, `ID` and... I guess... `iD` when renaming `id` -> `rowId` to make
  space for the `id: ID!` Relay column when using the Amber preset without V4
  preset.

- [#2872](https://github.com/graphile/crystal/pull/2872)
  [`4ca27c1`](https://github.com/graphile/crystal/commit/4ca27c1f543359d5a7dc53fae35fc35caddb4076)
  Thanks [@benjie](https://github.com/benjie)! - Fix a bug where `apply()`
  couldn't be added to enum values via `extendSchema()`. This is a breaking
  fix - if you add non-scalar enum values to your schema via `extendSchema()`
  then you will now need to use an object wrapper to set them instead (see
  example below). An error will be thrown if we suspect this of being the case,
  to ensure we don't incorrectly build your schema.

  ```diff
   extendSchema({
     typeDefs: `enum SomeEnum { FOO, BAR }`,
     enums: {
       SomeEnum: {
         values: {
  +        // Scalar values can be specified directly
           FOO: 7,

  +        // Non-scalars look like enum specification (`value`, `apply()`,
  +        // `extensions`, etc), so must be specified via a wrapper object:
  -        BAR: { mol: 42 },
  +        BAR: {
  +          value: { mol: 42 },
  +        },
         }
       }
     }
   })
  ```

- [#2868](https://github.com/graphile/crystal/pull/2868)
  [`a258427`](https://github.com/graphile/crystal/commit/a2584278e78535dc3c611c5257c332e515c280bc)
  Thanks [@benjie](https://github.com/benjie)! - Overhaul types of `.where()`,
  `.having()`, `.orderBy()` and similar methods to avoid invalid embeds
  resulting in runtime errors - TypeScript should complain if you do the wrong
  thing now. To fix your code in most cases you can switch to the callback form:
  e.g. `.orderBy({ ... })` becomes `.orderBy(sql => ({ ... }))` - the `sql` here
  is scoped to explicitly allow some embeds.

- [#2859](https://github.com/graphile/crystal/pull/2859)
  [`65d9556`](https://github.com/graphile/crystal/commit/65d9556cf18c54a7cd9c291aa10aa9806adb3c7a)
  Thanks [@benjie](https://github.com/benjie)! - Add tracing to inflectors

- Updated dependencies
  [[`44555c7`](https://github.com/graphile/crystal/commit/44555c7f479d531d6aef100f99859c3bcbf06c93),
  [`86db203`](https://github.com/graphile/crystal/commit/86db203bf8e3697860c0bb52ac2d64b87170b3e8),
  [`b69a2b0`](https://github.com/graphile/crystal/commit/b69a2b01cadc5ea2af5cf9cfcc52c34b1ad26481),
  [`c2ae685`](https://github.com/graphile/crystal/commit/c2ae685a5ce001f79356c4a994613b16cdb01475),
  [`1e45a3d`](https://github.com/graphile/crystal/commit/1e45a3d6495cfea45bfdde95af889a453b82def3),
  [`0772086`](https://github.com/graphile/crystal/commit/0772086411a55d56b4e345cff1eef133eee31b36),
  [`a60ed2a`](https://github.com/graphile/crystal/commit/a60ed2acc7abbdfce727eaef48f6ca0349c24635),
  [`a565503`](https://github.com/graphile/crystal/commit/a5655035dfee7000c1d37e4791354d7a2ba35792),
  [`d9ccc82`](https://github.com/graphile/crystal/commit/d9ccc82a30ca6167f480e5c8bc15d17df51c0d1c),
  [`1a56db2`](https://github.com/graphile/crystal/commit/1a56db2f53bc455a3d3ba6555a2cd777b27b271c),
  [`eafa3f0`](https://github.com/graphile/crystal/commit/eafa3f036ce68e6ffb65935f0a78edee2fa6bdf8),
  [`22bfbc0`](https://github.com/graphile/crystal/commit/22bfbc0053294a716f1ec92c8c50fed556ea9a4e),
  [`ced4abe`](https://github.com/graphile/crystal/commit/ced4abe359bb1c5edc432844cfdb283bf24b46eb),
  [`bd3250e`](https://github.com/graphile/crystal/commit/bd3250e0b8e0f45991e3553f9d3d1d0afa785f59),
  [`456d387`](https://github.com/graphile/crystal/commit/456d387887bb6fb9a880d2c3cd8cc6ece8391cf0),
  [`c65d03c`](https://github.com/graphile/crystal/commit/c65d03c2ad5f238f382eb9936c85571d00daa08b),
  [`b27c562`](https://github.com/graphile/crystal/commit/b27c562409f7a2fd8a0eeaca96cd2c6b935efe4c),
  [`f23f0cf`](https://github.com/graphile/crystal/commit/f23f0cf8812eddff7c91c529499a4f20f1f2978c),
  [`afe31f0`](https://github.com/graphile/crystal/commit/afe31f09a5b204f79321f8db9b42440df23a1183),
  [`4ca27c1`](https://github.com/graphile/crystal/commit/4ca27c1f543359d5a7dc53fae35fc35caddb4076),
  [`d3a1be9`](https://github.com/graphile/crystal/commit/d3a1be921d70d143a94ca376d9d08dd85269f5bf),
  [`a258427`](https://github.com/graphile/crystal/commit/a2584278e78535dc3c611c5257c332e515c280bc),
  [`65d9556`](https://github.com/graphile/crystal/commit/65d9556cf18c54a7cd9c291aa10aa9806adb3c7a)]:
  - grafast@1.0.0-rc.4
  - graphile-build-pg@5.0.0-rc.3
  - @dataplan/pg@1.0.0-rc.3
  - graphile-build@5.0.0-rc.3
  - graphile-utils@5.0.0-rc.3
  - @dataplan/json@1.0.0-rc.3
  - grafserv@1.0.0-rc.4
  - graphile-config@1.0.0-rc.3
  - @graphile/lru@5.0.0-rc.3
  - pg-sql2@5.0.0-rc.3
  - tamedevil@0.1.0-rc.3

## 5.0.0-rc.3

### Patch Changes

- [#2836](https://github.com/graphile/crystal/pull/2836)
  [`c4f2e52`](https://github.com/graphile/crystal/commit/c4f2e527c9c3a8ea99777f6940330c04d8c4f618)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug with Ruru bundling

- Updated dependencies
  [[`c4f2e52`](https://github.com/graphile/crystal/commit/c4f2e527c9c3a8ea99777f6940330c04d8c4f618)]:
  - grafast@1.0.0-rc.3
  - grafserv@1.0.0-rc.3

## 5.0.0-rc.2

### Patch Changes

- [#2806](https://github.com/graphile/crystal/pull/2806)
  [`5ad7ad0`](https://github.com/graphile/crystal/commit/5ad7ad018c0c4429005da8c680ba5f415ad560ed)
  Thanks [@benjie](https://github.com/benjie)! - Fix issues with extending
  interfaces by adding new `build.append` helper.

- [#2834](https://github.com/graphile/crystal/pull/2834)
  [`bd6b605`](https://github.com/graphile/crystal/commit/bd6b60574e7c6f4e296eefb6de3475479beb7c93)
  Thanks [@benjie](https://github.com/benjie)! - Hide conflict errors when
  installing watch fixtures.

- [#2829](https://github.com/graphile/crystal/pull/2829)
  [`a82e6fa`](https://github.com/graphile/crystal/commit/a82e6fae099f7e9d62fb3fc1ee173368cdabca27)
  Thanks [@benjie](https://github.com/benjie)! - Update dependency ranges.

- Updated dependencies
  [[`5ad7ad0`](https://github.com/graphile/crystal/commit/5ad7ad018c0c4429005da8c680ba5f415ad560ed),
  [`f3a9869`](https://github.com/graphile/crystal/commit/f3a9869c6f9e7aa1eb501af5f7d582d2073be585),
  [`68f61cd`](https://github.com/graphile/crystal/commit/68f61cdbeea19e81b1d59a3fac69a569642c5c88),
  [`8cfe23f`](https://github.com/graphile/crystal/commit/8cfe23f6e694503ffb99a642f816e858275f5b4e),
  [`bd6b605`](https://github.com/graphile/crystal/commit/bd6b60574e7c6f4e296eefb6de3475479beb7c93),
  [`980e97e`](https://github.com/graphile/crystal/commit/980e97e9306d0af5472e14a36f87bd019d28f641),
  [`a82e6fa`](https://github.com/graphile/crystal/commit/a82e6fae099f7e9d62fb3fc1ee173368cdabca27)]:
  - graphile-build-pg@5.0.0-rc.2
  - graphile-build@5.0.0-rc.2
  - graphile-utils@5.0.0-rc.2
  - grafast@1.0.0-rc.2
  - pg-sql2@5.0.0-rc.2
  - @dataplan/json@1.0.0-rc.2
  - graphile-config@1.0.0-rc.2
  - @dataplan/pg@1.0.0-rc.2
  - grafserv@1.0.0-rc.2
  - tamedevil@0.1.0-rc.2
  - @graphile/lru@5.0.0-rc.2

## 5.0.0-rc.1

### Patch Changes

- [#2767](https://github.com/graphile/crystal/pull/2767)
  [`9797500`](https://github.com/graphile/crystal/commit/9797500071f4bbd0cc1b73c74e7f402cb1bb687f)
  Thanks [@benjie](https://github.com/benjie)! - Use tuple comparison for cursor
  pagination when possible.

- [#2736](https://github.com/graphile/crystal/pull/2736)
  [`3fb7111`](https://github.com/graphile/crystal/commit/3fb71118462ba2d97f045023c715e4b0a447766a)
  Thanks [@benjie](https://github.com/benjie)! - `wrapPlans()` now automatically
  applies `fieldArgs` when you call the underlying `plan()`, so your wrapper
  applies _after_ field args have been applied. This helps address invalid plan
  heirarchy issues due to side effects your plan wrappers may wish to add and
  similar. Opt out via
  `{ autoApplyFieldArgs: false, plan(plan, $parent, fieldArgs) { ... } }`.

- [#2752](https://github.com/graphile/crystal/pull/2752)
  [`92781a1`](https://github.com/graphile/crystal/commit/92781a183b3548902ed92b152ae915d597d62b97)
  Thanks [@benjie](https://github.com/benjie)! - Softens the requirements for a
  column/relation to be treated as "indexed" to reflect the optimizations in
  Postgres v18+. (This may result in more fields, filters, orders and relations
  appearing in your PostGraphile schema - you can use
  `@behavior -filterBy -orderBy` on columns and
  `@behavior -select -list -connection -single -manyToMany` on foreign key
  constraints to remove them again.)

- [#2745](https://github.com/graphile/crystal/pull/2745)
  [`71adb87`](https://github.com/graphile/crystal/commit/71adb87f21069f70df1c1f8b90146bd176bd30fe)
  Thanks [@benjie](https://github.com/benjie)! - V4 compat with smart tags: only
  add behavior if non-empty.

- [#2756](https://github.com/graphile/crystal/pull/2756)
  [`982c1a5`](https://github.com/graphile/crystal/commit/982c1a566da21706f85c7bfb0adda210e251e6e1)
  Thanks [@benjie](https://github.com/benjie)! - Fixes bug with parsing arrays
  that use alternative delimeters (e.g. `;` instead of `,`) - for example
  `box[]`.

- [#2777](https://github.com/graphile/crystal/pull/2777)
  [`6a4e3b9`](https://github.com/graphile/crystal/commit/6a4e3b9ec182f7d066600aee0f8cc21d451b0ae2)
  Thanks [@benjie](https://github.com/benjie)! - Implement queue for
  `watchGather`/`watchSchema`/etc and integrate with grafserv's `setPreset`
  middleware. Promises returned by such now delay schema application, preventing
  growing concurrent work.

- [#2758](https://github.com/graphile/crystal/pull/2758)
  [`eb39702`](https://github.com/graphile/crystal/commit/eb3970215a61a78e18359e6ebb473c2cb3991bd7)
  Thanks [@benjie](https://github.com/benjie)! - Apply `pgOrderByNullsLast` to
  computed columns too.

- [#2777](https://github.com/graphile/crystal/pull/2777)
  [`c6cbe61`](https://github.com/graphile/crystal/commit/c6cbe6175b0f1f034db59d42cbe594e7d329aba6)
  Thanks [@benjie](https://github.com/benjie)! - Tighten our public API surface
  by:
  - renaming `EventStreamHeandlerResult` to the correctly spelt
    `EventStreamHandlerResult` (and keeping only a deprecated alias for the old
    name)
  - dropping the long-deprecated Grafast exports `InterfaceOrUnionPlans` (use
    `InterfacePlan` or `UnionPlan` as appropriate), `deepEval` (should be
    `applyTransforms`) and `DeepEvalStep` (should be `ApplyTransformsStep`)
  - removing the `PgAdaptorOptions` alias in favour of `PgAdaptorSettings`
  - deleting the PostGraphile preset aliases `postgraphilePresetAmber` should be
    `PostGraphileAmberPreset`) and `PgRelayPreset` (should be
    `PostGraphileRelayPreset`), and updating all first-party usage to the
    canonical names

- [`8a5a7c5`](https://github.com/graphile/crystal/commit/8a5a7c536fc4b9b702600c5cc3d413724670c327)
  Thanks [@benjie](https://github.com/benjie)! - Bump to release candidate

- [#2785](https://github.com/graphile/crystal/pull/2785)
  [`b6821f5`](https://github.com/graphile/crystal/commit/b6821f5f4dc13abd0b605be7396c1b3c36e66177)
  Thanks [@benjie](https://github.com/benjie)! - Fix types for abstract type's
  `planType` method:
  1. `AbtractTypePlan`'s `TSpecifier` generic is now the first generic parameter
     (previously second) and now represents the specifier _data_, not the
     _step_.
  2. Existence of `planType`'s second parameter (`info`) is now reflected in the
     types.
  3. The same changes are made for `UnionPlan` and `InterfacePlan`.

  If you were using `graphql-codegen-grafast`, be sure to update to the latest
  version and regenerate the types so these changes are reflected.

- Updated dependencies
  [[`9797500`](https://github.com/graphile/crystal/commit/9797500071f4bbd0cc1b73c74e7f402cb1bb687f),
  [`be318e6`](https://github.com/graphile/crystal/commit/be318e666c18ee06e62291d3e7ed7d0d1345eb3b),
  [`abb623d`](https://github.com/graphile/crystal/commit/abb623d59e517c0949f0fef5440b817103c685bf),
  [`3fb7111`](https://github.com/graphile/crystal/commit/3fb71118462ba2d97f045023c715e4b0a447766a),
  [`31b388c`](https://github.com/graphile/crystal/commit/31b388c6d5546640af7dcf4e6021643e47892ed1),
  [`8a852d2`](https://github.com/graphile/crystal/commit/8a852d21c80c7b06f2b3dd9fa01727e2d8a5522b),
  [`92781a1`](https://github.com/graphile/crystal/commit/92781a183b3548902ed92b152ae915d597d62b97),
  [`930240a`](https://github.com/graphile/crystal/commit/930240a4a7d3373f5691d495df752bb8fedac2af),
  [`7b86454`](https://github.com/graphile/crystal/commit/7b864546fa81803ce0e573a2efa2e7f0905b2040),
  [`42a0785`](https://github.com/graphile/crystal/commit/42a0785ddabf58812a22d764eeddfde9362974e5),
  [`d196d60`](https://github.com/graphile/crystal/commit/d196d60664fbc9ffd410c11645db27554b22ac0b),
  [`982c1a5`](https://github.com/graphile/crystal/commit/982c1a566da21706f85c7bfb0adda210e251e6e1),
  [`6a4e3b9`](https://github.com/graphile/crystal/commit/6a4e3b9ec182f7d066600aee0f8cc21d451b0ae2),
  [`eb39702`](https://github.com/graphile/crystal/commit/eb3970215a61a78e18359e6ebb473c2cb3991bd7),
  [`c6cbe61`](https://github.com/graphile/crystal/commit/c6cbe6175b0f1f034db59d42cbe594e7d329aba6),
  [`d4ac603`](https://github.com/graphile/crystal/commit/d4ac603da7df6ea01aaa483a7cb29b1e514a90cd),
  [`f23e0e0`](https://github.com/graphile/crystal/commit/f23e0e0da9105a973dd8ac76f8ae519345d0a5b1),
  [`8a5a7c5`](https://github.com/graphile/crystal/commit/8a5a7c536fc4b9b702600c5cc3d413724670c327),
  [`ea0135f`](https://github.com/graphile/crystal/commit/ea0135fac3f43850b65828f2ff2b01a34cfdff15),
  [`91b8376`](https://github.com/graphile/crystal/commit/91b83765f9ded133031c1de53d6b3926c8011bf5),
  [`b6821f5`](https://github.com/graphile/crystal/commit/b6821f5f4dc13abd0b605be7396c1b3c36e66177)]:
  - @dataplan/pg@1.0.0-rc.1
  - grafast@1.0.0-rc.1
  - graphile-utils@5.0.0-rc.1
  - pg-sql2@5.0.0-rc.1
  - graphile-build-pg@5.0.0-rc.1
  - graphile-build@5.0.0-rc.1
  - grafserv@1.0.0-rc.1
  - @dataplan/json@1.0.0-rc.1
  - graphile-config@1.0.0-rc.1
  - tamedevil@0.1.0-rc.1
  - @graphile/lru@5.0.0-rc.1

## 5.0.0-beta.49

### Patch Changes

- [#2730](https://github.com/graphile/crystal/pull/2730)
  [`4c3cf22`](https://github.com/graphile/crystal/commit/4c3cf22592f44cb28e399434474ca5fcef0e1a3b)
  Thanks [@benjie](https://github.com/benjie)! - Update `graphql` version range

- [#2142](https://github.com/graphile/crystal/pull/2142)
  [`0465b4a`](https://github.com/graphile/crystal/commit/0465b4a038cc8d7ef4a857fb929a3c3b0104441c)
  Thanks [@benjie](https://github.com/benjie)! - GraphQL v16.9.0+ is now
  required for enum thunk support (enums will now break without this)

- [#2723](https://github.com/graphile/crystal/pull/2723)
  [`e790f7a`](https://github.com/graphile/crystal/commit/e790f7ac7933c8ed01465688e20c2af76d2a79e8)
  Thanks [@benjie](https://github.com/benjie)! - `@dataplan/pg` now exports
  `sql` from `pg-sql2` and also adds forwards to the whole module
  (`import ... from '@dataplan/pg/pg-sql2'`)

- [#2721](https://github.com/graphile/crystal/pull/2721)
  [`a27b599`](https://github.com/graphile/crystal/commit/a27b5996544169314575d2361bc438515a4a3db5)
  Thanks [@benjie](https://github.com/benjie)! - Simple subscriptions plugin now
  supports `initialEvent` argument, as in V4.

- [#2718](https://github.com/graphile/crystal/pull/2718)
  [`74e15d5`](https://github.com/graphile/crystal/commit/74e15d5bf2c6aada713711722aa31fb8b2da232d)
  Thanks [@benjie](https://github.com/benjie)! - Port the
  ["enum table domains" feature](https://github.com/graphile/graphile-engine/pull/832)
  from PostGraphile V4, so enum table values can be used as input and output
  from PostgreSQL functions.

- [#2725](https://github.com/graphile/crystal/pull/2725)
  [`d414491`](https://github.com/graphile/crystal/commit/d41449156d4983466fee4f34e3e361df4d561b3e)
  Thanks [@benjie](https://github.com/benjie)! - Enable partitions to be exposed
  via the `@partitionExpose child` or `@partitionExpose both` smart tags on the
  partitioned table. Also adds a global configuration option for managing the
  default setting for this (`parent` by default: only expose the parent
  partitioned table, not its underlying child partitions).
- Updated dependencies
  [[`2814c63`](https://github.com/graphile/crystal/commit/2814c639983437e9883de040c64cceda433a2687),
  [`4c3cf22`](https://github.com/graphile/crystal/commit/4c3cf22592f44cb28e399434474ca5fcef0e1a3b),
  [`7ce4d41`](https://github.com/graphile/crystal/commit/7ce4d41f9befce7c26e52cbfd7bf98febc764968),
  [`0465b4a`](https://github.com/graphile/crystal/commit/0465b4a038cc8d7ef4a857fb929a3c3b0104441c),
  [`71e0af2`](https://github.com/graphile/crystal/commit/71e0af265c90e9d9d0dc764cc552f7470e860251),
  [`a26ad3e`](https://github.com/graphile/crystal/commit/a26ad3ebcc008acb9a6f5216e3f27ef74f138953),
  [`a0a6082`](https://github.com/graphile/crystal/commit/a0a6082173247caf8f76df925a9d8e7926792663),
  [`ab96e5f`](https://github.com/graphile/crystal/commit/ab96e5f58aa3315db9b85b452b048f600cb8353e),
  [`278b4d3`](https://github.com/graphile/crystal/commit/278b4d398eb7db1935caba4155e1d1727284a370),
  [`eaa771b`](https://github.com/graphile/crystal/commit/eaa771b34dbdac1c4d701faa8fb5947e9cf1d1be),
  [`b539002`](https://github.com/graphile/crystal/commit/b539002a627bf3d595ffb994e871dfc2eb5c2b64),
  [`e28e4d9`](https://github.com/graphile/crystal/commit/e28e4d9b651a8ee40582006de34dd011309ba4e1),
  [`020b579`](https://github.com/graphile/crystal/commit/020b5791b57282d6fcbd42d0cbfd8be9e95cee47),
  [`e790f7a`](https://github.com/graphile/crystal/commit/e790f7ac7933c8ed01465688e20c2af76d2a79e8),
  [`32ba479`](https://github.com/graphile/crystal/commit/32ba479160eb5b9ceb5dbb10161a37b62a20f3aa),
  [`c8412aa`](https://github.com/graphile/crystal/commit/c8412aa73875aafe64317cc4c655654a86486047),
  [`13eb44b`](https://github.com/graphile/crystal/commit/13eb44b0c8fb56252f1ecb3aea99d8f0fe10e3fa),
  [`d0c15cc`](https://github.com/graphile/crystal/commit/d0c15ccc32ed8dec19ff068f851529132dc93302),
  [`74e15d5`](https://github.com/graphile/crystal/commit/74e15d5bf2c6aada713711722aa31fb8b2da232d),
  [`3488ac0`](https://github.com/graphile/crystal/commit/3488ac0e0e3ffe0dd2a072858390df51e0ebaf39),
  [`b20a63f`](https://github.com/graphile/crystal/commit/b20a63f5ee77734ce2e3aa71f9f4de3c00e27e55),
  [`bffbb77`](https://github.com/graphile/crystal/commit/bffbb775ea76d1add85422866a6b7e904d2311af),
  [`d414491`](https://github.com/graphile/crystal/commit/d41449156d4983466fee4f34e3e361df4d561b3e),
  [`c48ca48`](https://github.com/graphile/crystal/commit/c48ca4840227b8e5e6a1dc198a189cfd911a602b),
  [`05f3e44`](https://github.com/graphile/crystal/commit/05f3e449a771aefcd9a81c6275a376ad87e3d316),
  [`81c62bb`](https://github.com/graphile/crystal/commit/81c62bb9f9b05f7ff1251695712e1777de7315f9)]:
  - graphile-utils@5.0.0-beta.45
  - graphile-build-pg@5.0.0-beta.47
  - graphile-build@5.0.0-beta.39
  - @dataplan/pg@0.0.1-beta.39
  - grafserv@0.1.1-beta.29
  - grafast@0.1.1-beta.27

## 5.0.0-beta.48

### Patch Changes

- [#2700](https://github.com/graphile/crystal/pull/2700)
  [`dcd3583`](https://github.com/graphile/crystal/commit/dcd35835d86eb2758bbbc8e24ce647e97dee42b6)
  Thanks [@benjie](https://github.com/benjie)! - Switch to consistently using
  workspace:^ dependencies (in an attempt to appease pnpm)
- Updated dependencies
  [[`dcd3583`](https://github.com/graphile/crystal/commit/dcd35835d86eb2758bbbc8e24ce647e97dee42b6)]:
  - graphile-build-pg@5.0.0-beta.46
  - @dataplan/pg@0.0.1-beta.38

## 5.0.0-beta.47

### Patch Changes

- [#2675](https://github.com/graphile/crystal/pull/2675)
  [`b09719f`](https://github.com/graphile/crystal/commit/b09719f5107eada15104c2bbfa4f1290af0a4465)
  Thanks [@slaskis](https://github.com/slaskis)! - Fix "simple subscriptions"
  `ListenPayload.relatedNode` following the overhaul of polymorphism (thanks
  @slaskis for the reproduction in the test suite!)

- [#2686](https://github.com/graphile/crystal/pull/2686)
  [`5dbb9e8`](https://github.com/graphile/crystal/commit/5dbb9e87850ce8de29ab4fec18c9d06333b642de)
  Thanks [@benjie](https://github.com/benjie)! - Fix a bug with mutations where
  the results of computed columns were calculated using the snapshot from before
  the mutation (due to the way Postgres works). Solved by breaking the
  post-mutation function calls out into a separate post-mutation statement.

- [#2690](https://github.com/graphile/crystal/pull/2690)
  [`208364f`](https://github.com/graphile/crystal/commit/208364f9423abd240a0772b661986aae6e185c47)
  Thanks [@benjie](https://github.com/benjie)! - Add keepalive to grafserv
  websocket connections.

- [#2689](https://github.com/graphile/crystal/pull/2689)
  [`6762c70`](https://github.com/graphile/crystal/commit/6762c7005c56d17c06cebb6857e8d295d86399eb)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug in
  PgIndexBehaviorsPlugin that would treat all view attributes as unindexed.
  Views can't have indexes, so we must give them the benefit of the doubt.

- [#2694](https://github.com/graphile/crystal/pull/2694)
  [`13513dd`](https://github.com/graphile/crystal/commit/13513ddaea15ad9498a77de7c4e92679498f99ca)
  Thanks [@benjie](https://github.com/benjie)! - Add support for `onError` RFC
  with `PROPAGATE`, `NULL` and `HALT` behaviors implemented.

- [#2659](https://github.com/graphile/crystal/pull/2659)
  [`bc2b188`](https://github.com/graphile/crystal/commit/bc2b188a50e00f153dc68df6955399c5917130bd)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 Tracking of side effects has
  been completely overhauled, the main difference for users is that if you hit
  issues you may need to ensure that **this.hasSideEffects = true**, if set, is
  the last thing that your step does in its constructor (previously, doing this
  anywhere in the constructor was okay). This should fix a number of oddities
  around side effects and their impact on the operation plan - essentially it's
  a lot stricter now.

- [#2691](https://github.com/graphile/crystal/pull/2691)
  [`703d162`](https://github.com/graphile/crystal/commit/703d162df2cc148ac343c1339b8e7df750aa781d)
  Thanks [@benjie](https://github.com/benjie)! - Deprecate
  `withPgClient`/`withPgClientTransaction` because people are using them
  incorrectly and causing themselves N+1 issues. Instead, rename to
  `sideEffectWithPgClient` and introduce new `loadOneWithPgClient` and
  `loadManyWithPgClient` helpers that people should use instead of
  `withPgClient`.

- [#2659](https://github.com/graphile/crystal/pull/2659)
  [`4a9072b`](https://github.com/graphile/crystal/commit/4a9072bfa3d3e86c6013caf2b89a31e87f2bb421)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 **Building connections
  overhauled** - `connection()` has been overhauled, please re-read the docs on
  this and adjust your plans as necessary.
  - If your custom steps have the `connectionClone` method, the first argument
    (`$connection`) has been removed because connection depends on your
    collection step (rather than the other way around as it was previously) -
    this should simplify implementation.
  - Custom steps that are used with `connection()` are now just assumed to be
    simple lists unless they indicate otherwise using `paginationSupport` (see
    the `connection()` docs) - this means you can use any (list-returning) step
    with `connection()`! 🎉
  - `PgPageInfoStep` is no more. Various other steps have been rearranged and
    had (mostly internal, or at least extremely rarely used) methods renamed,
    replaced or removed. (E.g. `PgSelectSingleStep` no longer has `.node()` or
    `.cursor()` methods since it is no longer implicitly an "edge step".)
  - `@stream` has been optimized somewhat, no longer requiring multiple
    independent streams from the database as required previously (and as would
    be required by GraphQL.js under the same circumstances)

- [#2687](https://github.com/graphile/crystal/pull/2687)
  [`7766c19`](https://github.com/graphile/crystal/commit/7766c19ecefd3aebc965306db90ba29b3b05200c)
  Thanks [@benjie](https://github.com/benjie)! - Fix issue whereby
  nodeId:insert/nodeId:update permissions were not rejected by PgRBACPlugin when
  the underlying columns were not writable.

- [#2678](https://github.com/graphile/crystal/pull/2678)
  [`6dafac1`](https://github.com/graphile/crystal/commit/6dafac162955291e5147c21e57734b44e30acb98)
  Thanks [@benjie](https://github.com/benjie)! - Remove peer dependency
  optionality in an attempt to satisfy pnpm's installation algorithms

- [#2692](https://github.com/graphile/crystal/pull/2692)
  [`aa8fb3d`](https://github.com/graphile/crystal/commit/aa8fb3dbd23b0c3b6b8039922cb4ab7293b51844)
  Thanks [@benjie](https://github.com/benjie)! - Forbid export of 'build', this
  has required a slight degradation of the
  makeAddPgTableConditionPlugin/addPgTableCondition signature for people using
  the legacy signature - namely the entire build object is no longer available
  in the callback that is the fourth argument. (Only have 3 arguments to your
  call? You're not impacted!) In the unlikely event this causes you any issues,
  your best bet is to move to the `apply()` approach (only use the 3 documented
  arguments), but we can also potentially expand the parts of build that are
  made available.

- [#2688](https://github.com/graphile/crystal/pull/2688)
  [`e15f886`](https://github.com/graphile/crystal/commit/e15f886cae1041416b44b74b75426f8d43000dcf)
  Thanks [@benjie](https://github.com/benjie)! - Fixes bug where two different
  plugins with the same name would be allowed to exist in the same (resolved)
  preset. Users of dynamically created presets and plugins (e.g.
  `makeV4Preset(...)` in PostGraphile) should be wary not to include two calls
  to the same factory in their preset (directly or indirectly).

- [#2659](https://github.com/graphile/crystal/pull/2659)
  [`185d449`](https://github.com/graphile/crystal/commit/185d449ed30d29c9134cc898b50a1473ab2910a2)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 `loadOne` and `loadMany` no
  longer accept 2-4 arguments; instead exactly two arguments are accepted.
  **There is a codeshift available** in the repository
  (`shifts/loadArguments.ts`) that you can execute with `jscodeshift` (see
  comment at top of file) to do this rewrite for you across your codebase. Be
  sure to check the results carefully!

  The first argument is unchanged, the second argument is either the loader
  callback (as before) or a "loader object":
  - `shared` (optional) - replaces the `unary` argument, and works as before
    except you may now also use a thunk! (See below)
  - `ioEquivalence` (optional) - as before
  - `load` (required) - the loader callback
  - `name` (optional) - display name for the callback (will appear in plan
    diagrams)
  - `paginationSupport` (optional) - only relevant to loadMany, add this to
    indicate which optimizations your loader callback supports (see the
    documentation) - for example, does it support applying a `limit`?

  **The motivation for the "loader object"** is that every step that calls a
  given load function should have the same `ioEquivalence`, `shared`, `name` and
  `paginationSupport` - so rather than defining them in each of your plan
  resolvers, we should **associate the metadata with the callback directly**.

  To make this practical, `shared` (previously: `unary`) can now be a callback
  so that you can create steps to provide any shared details, e.g. database or
  API clients from `context()`.

  Ultimately the aim is to move this boilerplate out of your plan resolvers and
  instead to co-locate it with your data loading callbacks:

  ```diff
   function User_friends($user, { $first }) {
     const $userId = get($user, "id");
  -  const $apiClient = context().get("apiClient");
  -  const $collection = loadMany(
  -    $userId,
  -    null, // ioEquivalence
  -    $apiClient, // shared (previously 'unary')
  -    batchGetFriendsByUserId // load callback
  -  );
  +  const $collection = loadMany($userId, batchGetFriendIdsByUserId);
     $collection.setParam("limit", $first);
     return $collection;
   }

   const batchGetFriendsByUserId =
  +  {
  +    shared: () => context().get("apiClient"),
  +    load:
         (userIds, info) => {
  -        const apiClient = info.unary;
  +        const apiClient = info.shared;
           /* ... */
         }
  +  }
  ```

- [#2657](https://github.com/graphile/crystal/pull/2657)
  [`f83b191`](https://github.com/graphile/crystal/commit/f83b191f39c9d521fd12563cca6aa20d1a6f0494)
  Thanks [@dependabot](https://github.com/apps/dependabot)! - Add support for
  Koa v3 (via v2 code) and update package exports.

- Updated dependencies
  [[`5dbb9e8`](https://github.com/graphile/crystal/commit/5dbb9e87850ce8de29ab4fec18c9d06333b642de),
  [`cfd4c3c`](https://github.com/graphile/crystal/commit/cfd4c3cff0ef40ed87a2c700b7719c1ca0e73588),
  [`c3f9c38`](https://github.com/graphile/crystal/commit/c3f9c38cb00ad4553e4bc3c04e16a7c77bd16142),
  [`68a1243`](https://github.com/graphile/crystal/commit/68a1243f104227ebf7d1f3cedcbec49dc3c8e258),
  [`3d5c464`](https://github.com/graphile/crystal/commit/3d5c4641df66b431066efd6c74b67ca0d38ba7f4),
  [`208364f`](https://github.com/graphile/crystal/commit/208364f9423abd240a0772b661986aae6e185c47),
  [`6762c70`](https://github.com/graphile/crystal/commit/6762c7005c56d17c06cebb6857e8d295d86399eb),
  [`05b971e`](https://github.com/graphile/crystal/commit/05b971e2d63cb5c946512bb83e6c255a7d9ec93f),
  [`13513dd`](https://github.com/graphile/crystal/commit/13513ddaea15ad9498a77de7c4e92679498f99ca),
  [`bc2b188`](https://github.com/graphile/crystal/commit/bc2b188a50e00f153dc68df6955399c5917130bd),
  [`5bea9c1`](https://github.com/graphile/crystal/commit/5bea9c14b7b20609eec1593fe3109f8d6c170b44),
  [`87a4c92`](https://github.com/graphile/crystal/commit/87a4c92dc89093a8bd601dcd692910eadf0c4cd3),
  [`703d162`](https://github.com/graphile/crystal/commit/703d162df2cc148ac343c1339b8e7df750aa781d),
  [`c13813e`](https://github.com/graphile/crystal/commit/c13813eecb42c0d9a6703540c022e318e18c5751),
  [`4a9072b`](https://github.com/graphile/crystal/commit/4a9072bfa3d3e86c6013caf2b89a31e87f2bb421),
  [`7766c19`](https://github.com/graphile/crystal/commit/7766c19ecefd3aebc965306db90ba29b3b05200c),
  [`6dafac1`](https://github.com/graphile/crystal/commit/6dafac162955291e5147c21e57734b44e30acb98),
  [`aa8fb3d`](https://github.com/graphile/crystal/commit/aa8fb3dbd23b0c3b6b8039922cb4ab7293b51844),
  [`e15f886`](https://github.com/graphile/crystal/commit/e15f886cae1041416b44b74b75426f8d43000dcf),
  [`34efed0`](https://github.com/graphile/crystal/commit/34efed09892d4b6533f40026de4a6b0a8a35035d),
  [`185d449`](https://github.com/graphile/crystal/commit/185d449ed30d29c9134cc898b50a1473ab2910a2),
  [`e2048e2`](https://github.com/graphile/crystal/commit/e2048e260bf99ed946f92d6ea579e08f126ba4d5),
  [`33c7784`](https://github.com/graphile/crystal/commit/33c7784a8c81ac29c1e2e4a8733d04c30ef7035b),
  [`f83b191`](https://github.com/graphile/crystal/commit/f83b191f39c9d521fd12563cca6aa20d1a6f0494)]:
  - graphile-build-pg@5.0.0-beta.45
  - @dataplan/pg@0.0.1-beta.37
  - graphile-config@0.0.1-beta.18
  - grafast@0.1.1-beta.26
  - graphile-build@5.0.0-beta.38
  - graphile-utils@5.0.0-beta.44
  - tamedevil@0.0.0-beta.9
  - grafserv@0.1.1-beta.28

## 5.0.0-beta.46

### Patch Changes

- Updated dependencies
  [[`9e21b2a`](https://github.com/graphile/crystal/commit/9e21b2ac0814c351d68f50b5a121699e088209bd),
  [`2adfd6e`](https://github.com/graphile/crystal/commit/2adfd6efedd1ab6831605526a515c683a7e95c2c),
  [`8cfd4b3`](https://github.com/graphile/crystal/commit/8cfd4b37057ec54814f2f53f96a42400cbde69ca),
  [`73f626b`](https://github.com/graphile/crystal/commit/73f626b8065389f226f66a4752112cf6b013855a),
  [`6113518`](https://github.com/graphile/crystal/commit/61135188900c39d0cb6bd2f9c0033f0954cd0e6a)]:
  - graphile-build@5.0.0-beta.37
  - graphile-build-pg@5.0.0-beta.44
  - @dataplan/json@0.0.1-beta.33
  - @dataplan/pg@0.0.1-beta.36
  - grafast@0.1.1-beta.25
  - graphile-utils@5.0.0-beta.43

## 5.0.0-beta.45

### Patch Changes

- [#2635](https://github.com/graphile/crystal/pull/2635)
  [`85c8364`](https://github.com/graphile/crystal/commit/85c83642b6fe7abcdb17c6879fbafbe162175843)
  Thanks [@benjie](https://github.com/benjie)! - Remove non-functional fields
  generated from mode:union-returning functions from the schema.
- Updated dependencies
  [[`85c8364`](https://github.com/graphile/crystal/commit/85c83642b6fe7abcdb17c6879fbafbe162175843)]:
  - graphile-build-pg@5.0.0-beta.43

## 5.0.0-beta.44

### Patch Changes

- [#2559](https://github.com/graphile/crystal/pull/2559)
  [`4c8f028`](https://github.com/graphile/crystal/commit/4c8f028a7e5c4388efbab53ea65e7b3018ab6d47)
  Thanks [@benjie](https://github.com/benjie)! - Remove `make...Plugin`
  prefix/suffix from plugin factories. (Old name is still supported but
  deprecated, this is non-breaking.)

- [#2571](https://github.com/graphile/crystal/pull/2571)
  [`5451c90`](https://github.com/graphile/crystal/commit/5451c9031e341bdae16dc1b7a3b6b19154056701)
  Thanks [@slaskis](https://github.com/slaskis)! - Add support for JSONPath type
  (thanks @slaskis!)

- [#2578](https://github.com/graphile/crystal/pull/2578)
  [`1d76d2f`](https://github.com/graphile/crystal/commit/1d76d2f0d19b4d56895ee9988440a35d2c60f9f9)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 **Ruru has been "rebuilt"!
  The loading methods and APIs have changed!**

  Ruru is now built on top of GraphiQL v5, which moves to using the Monaco
  editor (the same editor used in VSCode) enabling more familiar keybindings and
  more features (e.g. press F1 in the editor to see the command palette, and you
  can now add comments in the variables JSON). This has required a
  rearchitecture to Ruru's previously "single file" approach since Monaco uses
  workers which require additional files.

  In this release we have embraced the bundle splitting approach. We now bundle
  both `prettier` and `mermaid`, and they are now loaded on-demand.

  Usage instructions for all environments have had to change since we can no
  longer serve Ruru as a single HTML file. We now include helpers for serving
  Ruru's static files from whatever JS-based webserver you are using.

  We've also added some additional improvements:
  - Formatting with prettier now maintains the cursor position
    (`Ctrl-Shift-P`/`Meta-Shift-P`/`Cmd-Shift-P` depending on platform)
  - All editors are now formatted, not just the GraphQL editor
  - Prettier and mermaid should now work offline
  - Even more GraphiQL props are now passed through, including
    `inputValueDeprecation` and `schemaDeprecation` which you can set to false
    if your GraphQL server is, _ahem_, a little behind the GraphQL spec draft.

  🚨 **Changes you need to make:** 🚨
  - If you are using Ruru directly (i.e. importing from `ruru/server`), please
    see the new Ruru README for setup instructions, you'll want to switch out
    your previous setup. In particular, `ruru/bundle` no longer exists and you
    now need to serve the static files (via `ruru/static`).
  - `defaultHTMLParts` is no more; instead `config.htmlParts` (also
    `preset.ruru.htmlParts` for Graphile Config users) now allows the entries to
    be callback functions reducing boilerplate:
    ```diff
    -import { defaultHTMLParts } from "ruru/server";
     const config = {
       htmlParts: {
    -    metaTags: defaultHTMLParts.metaTags + "<!-- local override -->",
    +    metaTags: (base) => base + "<!-- local override -->",
       }
     }
    ```
    (alternatively you can use `makeHTMLParts(config)`)
  - Grafserv users: `plugin.grafserv.middleware.ruruHTMLParts` is renamed to
    `ruruHTML` and wraps the generation of the HTML - simply trim `Parts` from
    the name and be sure calling `next()` is the final line of the function
    ```diff
     const plugin = {
       grafserv: {
         middleware: {
    -      ruruHTMLParts(next, event) {
    +      ruruHTML(next, event) {
             const { htmlParts, request } = event;
             htmlParts.titleTag = `<title>${escapeHTML(
               "Ruru | " + request.getHeader("host"),
             )}</title>`;
             return next();
           },
         },
       },
     };
    ```

  Additional changes:
  - `RuruConfig.clientConfig` has been added for props to explicitly pass to
    Ruru making it explicit that these will be sent to the client
  - `RuruServerConfig` has deprecated the client options `editorTheme`,
    `debugTools` and `eventSourceInit` at the top level; instead these should be
    passed via `RuruServerConfig.clientConfig` making it explicit these will be
    sent to the client and expanding to cover more props
    ```diff
     const config = {
       endpoint: "/graphql",
    +  clientConfig: {
       editorTheme: "dark",
    +  },
     }
    ```

- [#2571](https://github.com/graphile/crystal/pull/2571)
  [`7147cb0`](https://github.com/graphile/crystal/commit/7147cb07e4d7286bb3b9e949164a2a232d59e28c)
  Thanks [@slaskis](https://github.com/slaskis)! - 🚨 Give built-in codecs a
  concept of "natural sorting" and "natural equality"; disable ordering by
  default for those without natural sorting, disable filtering by default for
  those without natural equality. Those using AmberPreset will have some order
  enum options and filter options removed from their schema; V4 preset users
  should be unaffected. To restore the previous items, a small plugin can be
  introduced, see:
  https://github.com/slaskis/crystal/blob/bb940399a3a741c0982b53fffbe4604eebe6ffb0/postgraphile/postgraphile/src/plugins/PgV4BehaviorPlugin.ts#L81-L98

- [#2593](https://github.com/graphile/crystal/pull/2593)
  [`7847c0b`](https://github.com/graphile/crystal/commit/7847c0b09aa6be5526df8ccdb3f429e680a2da03)
  Thanks [@benjie](https://github.com/benjie)! - Fixes a bug where ordering or
  filtering by 'via' attributes (such as those from polymorphic 'relational'
  tables) resulted in an error.

- [#2593](https://github.com/graphile/crystal/pull/2593)
  [`0e6c4e0`](https://github.com/graphile/crystal/commit/0e6c4e062be3ecb79c0ae30c89fad1550a0b5e98)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 `resource.resolveVia()` has
  changed result format; from `{ relation: string, attribute: string }` to
  `{ relationName: string, attributeName: string, relation: PgCodecRelation, attribute: PgCodecAttribute }`.
  If you use `resolveVia`, please be sure to extract the correct properties.

- [#2600](https://github.com/graphile/crystal/pull/2600)
  [`ad588ec`](https://github.com/graphile/crystal/commit/ad588ecde230359f56800e414b7c5fa1aed14957)
  Thanks [@benjie](https://github.com/benjie)! - Mark all
  peerDependencies=dependencies modules as optional peerDependencies to make
  pnpm marginally happier hopefully.

- [#2598](https://github.com/graphile/crystal/pull/2598)
  [`e8bb5be`](https://github.com/graphile/crystal/commit/e8bb5be91df242d3c2b8ed4e7010d48feffdcfe2)
  Thanks [@benjie](https://github.com/benjie)! - Amber and V4 preset now
  implicitly import `postgraphile` which imports the Graphile Config types you
  need from graphile-build, grafast, etc automatically.
- Updated dependencies
  [[`4c8f028`](https://github.com/graphile/crystal/commit/4c8f028a7e5c4388efbab53ea65e7b3018ab6d47),
  [`5451c90`](https://github.com/graphile/crystal/commit/5451c9031e341bdae16dc1b7a3b6b19154056701),
  [`1d76d2f`](https://github.com/graphile/crystal/commit/1d76d2f0d19b4d56895ee9988440a35d2c60f9f9),
  [`c54c6db`](https://github.com/graphile/crystal/commit/c54c6db320b3967ab16784a504770c9b5ef24494),
  [`7147cb0`](https://github.com/graphile/crystal/commit/7147cb07e4d7286bb3b9e949164a2a232d59e28c),
  [`7847c0b`](https://github.com/graphile/crystal/commit/7847c0b09aa6be5526df8ccdb3f429e680a2da03),
  [`9d86063`](https://github.com/graphile/crystal/commit/9d86063aacf2d064c35bd62e2cf58ea687910ac8),
  [`a480f6d`](https://github.com/graphile/crystal/commit/a480f6d22605fbb0d0fcdf6845cbdf294d3194b5),
  [`0e6c4e0`](https://github.com/graphile/crystal/commit/0e6c4e062be3ecb79c0ae30c89fad1550a0b5e98),
  [`ad588ec`](https://github.com/graphile/crystal/commit/ad588ecde230359f56800e414b7c5fa1aed14957)]:
  - graphile-build-pg@5.0.0-beta.42
  - graphile-utils@5.0.0-beta.42
  - @dataplan/pg@0.0.1-beta.35
  - grafserv@0.1.1-beta.27
  - grafast@0.1.1-beta.24
  - graphile-build@5.0.0-beta.36

## 5.0.0-beta.43

### Patch Changes

- [#2577](https://github.com/graphile/crystal/pull/2577)
  [`0c6b1f1`](https://github.com/graphile/crystal/commit/0c6b1f1e188f6e2913832adfed9ca76dfdc25c47)
  Thanks [@benjie](https://github.com/benjie)! - Update dependencies

- Updated dependencies
  [[`0c6b1f1`](https://github.com/graphile/crystal/commit/0c6b1f1e188f6e2913832adfed9ca76dfdc25c47),
  [`1f4544d`](https://github.com/graphile/crystal/commit/1f4544d011a1442688c4e34b677f7123f3ae6927),
  [`e0cdabe`](https://github.com/graphile/crystal/commit/e0cdabe25c8894da550546c93bc03b895585544c),
  [`faee38b`](https://github.com/graphile/crystal/commit/faee38bbff0421bbccfaa77c0dffa5c2d44e2b92)]:
  - graphile-build-pg@5.0.0-beta.41
  - graphile-build@5.0.0-beta.35
  - graphile-utils@5.0.0-beta.41
  - graphile-config@0.0.1-beta.17
  - @dataplan/pg@0.0.1-beta.34
  - grafserv@0.1.1-beta.26
  - grafast@0.1.1-beta.23
  - @dataplan/json@0.0.1-beta.32

## 5.0.0-beta.42

### Patch Changes

- [#2575](https://github.com/graphile/crystal/pull/2575)
  [`5c802ea6819361eed36b75f246ae0adb35b14669`](https://github.com/graphile/crystal/commit/5c802ea6819361eed36b75f246ae0adb35b14669)
  Thanks [@benjie](https://github.com/benjie)! - Fixes a bug in relational
  polymorphism where PostgreSQL functions returning polymorphic records were
  causing planning errors.
- Updated dependencies
  [[`5c802ea6819361eed36b75f246ae0adb35b14669`](https://github.com/graphile/crystal/commit/5c802ea6819361eed36b75f246ae0adb35b14669)]:
  - graphile-build-pg@5.0.0-beta.40
  - graphile-utils@5.0.0-beta.40
  - @dataplan/pg@0.0.1-beta.33
  - graphile-build@5.0.0-beta.34

## 5.0.0-beta.41

### Patch Changes

- [#2444](https://github.com/graphile/crystal/pull/2444)
  [`192a27e08763ea26607344a2ea6c7f5c595cc2a3`](https://github.com/graphile/crystal/commit/192a27e08763ea26607344a2ea6c7f5c595cc2a3)
  Thanks [@benjie](https://github.com/benjie)! - Upgrade to Mermaid 11, and
  reduce verbosity of polymorphism in plan diagrams.

- [#2525](https://github.com/graphile/crystal/pull/2525)
  [`09d95319be3e25e023dfbab9d1542dfe06f65355`](https://github.com/graphile/crystal/commit/09d95319be3e25e023dfbab9d1542dfe06f65355)
  Thanks [@benjie](https://github.com/benjie)! - Plan computed column inputs
  (particularly Node IDs) in the root layer plan, allowing for greater plan
  deduplication and more efficient SQL generation.

- [#2478](https://github.com/graphile/crystal/pull/2478)
  [`a830770e775a65ce1d09fa767f38e84f5c0e5139`](https://github.com/graphile/crystal/commit/a830770e775a65ce1d09fa767f38e84f5c0e5139)
  Thanks [@benjie](https://github.com/benjie)! - Use new .addRef and .getRef
  methods from grafast.

- [#2482](https://github.com/graphile/crystal/pull/2482)
  [`459e1869a2ec58925b2bac5458af487c52a8ca37`](https://github.com/graphile/crystal/commit/459e1869a2ec58925b2bac5458af487c52a8ca37)
  Thanks [@benjie](https://github.com/benjie)! - Minimum version of Node.js
  bumped to Node 22 (the latest LTS).

- [#2521](https://github.com/graphile/crystal/pull/2521)
  [`c43ed67b9d3acbadb172ee88ba9c2a4d32528a25`](https://github.com/graphile/crystal/commit/c43ed67b9d3acbadb172ee88ba9c2a4d32528a25)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug in nullable nodeID
  handling for computed column arguments with the Relay preset that was causing
  the entire select to be inhibited on null/undefined.

- [#2527](https://github.com/graphile/crystal/pull/2527)
  [`576fb8bad56cb940ab444574d752e914d462018a`](https://github.com/graphile/crystal/commit/576fb8bad56cb940ab444574d752e914d462018a)
  Thanks [@{](https://github.com/{)! - In order to make the libraries more type
  safe, `makeGrafastSchema` (from `grafast`) and `makeExtendSchemaPlugin` (from
  `postgraphile/utils`) have deprecated the `typeDefs`/`plans` pattern since
  `plans` (like `resolvers` in the traditional format) ended up being a
  mish-mash of lots of different types and `__`-prefixed fields for special
  cases.

  Instead the configuration should be split into `typeDefs` with `objects`,
  `interfaces`, `unions`, `inputObjects`, `scalars` and `enums`; and object and
  input object fields should be specified via the `plans` entry within the type
  to avoid conflicts with `resolveType`/`isTypeOf`/`planType`/`scope` and
  similar type-level (rather than field-level) properties. Similarly, enum
  values should be added under a `values` property. This also means these
  type-level fields no longer have the `__` prefix.

  Migration is quite straightforward:
  1. **Add new top-level properties**. Add `objects`, `interfaces`, `unions`,
     `inputObjects`, `scalars`, and `enums` as top level properties alongside
     `typeDefs` and `plans`. Each should be an empty object. You can skip any
     where you're not defining types of that kind.
  1. **Split definitions based on type kind**. For each type defined in `plans`
     move it into the appropriate new property based on the keyword used to
     define the type in the `typeDefs` (`type` &rarr; `objects`, `interface`
     &rarr; `interfaces`, `union` &rarr; `unions`, `input object` &rarr;
     `inputObjects`, `scalar` &rarr; `scalars`, `enum` &rarr; `enums`).
  1. **Move field plans into nested `plans: {...}` object**. For each type
     defined in the new `objects` and `inputObjects` maps: create a
     `plans: { ... }` entry inside the type and move all fields (anything not
     prefixed with `__`) inside this new (nested) property.
  1. **Move enum values into nested `values: {...}` object**. For each type
     defined in the new `enums` map: create a `values: { ... }` entry inside the
     type and move all values (anything not prefixed with `__`) inside this new
     (nested) property.
  1. **Remove `__` prefixes**. For each type across
     `objects`/`interfaces`/`unions`/`interfaceObjects`/`scalars` and `enums`:
     remove the `__` prefix from any methods/properties.

  Example:

  ```diff
   typeDefs: ...,
  -plans: {
  +objects: {

  -    __isTypeOf(v) {
  +    isTypeOf(v) {
         return v.username != null;
       },
  +    plans: {
         fieldName($source, fieldArgs) {
           // ...
         },
  +    },
     },
  +},
  +interfaces: {,
     MyInterface: {
  -    __resolveType($specifier) {
  +    resolveType($specifier) {
         // ...
       }
     }
  +},
  +enums: {
     MyEnum: {
  +    values: {
         ONE: {value: 1},
         TWO: {value: 2},
         THREE: {value: 3},
  +    }
     }
   },
  ```

  Other changes:
  - `ObjectPlans`/`GrafastPlans`/`FieldPlans`/`InputObjectPlans`/`ScalarPlans`
    all changed to signular
  - `InterfaceOrUnionPlans` split to `InterfacePlan`/`UnionPlan` (identical
    currently)
  - Shape of `ObjectPlan`/`InterfacePlan`/`UnionPlan` has changed;
    `DeprecatedObjectPlan`/etc exist for backcompat
  - `FieldArgs` can now accept an input shape indicating the args and their
    types
  - `FieldPlanResolver<TArgs, TParentStep, TResultStep>` has switched the order
    of the first two generic parameters:
    `FieldPlanResolver<TParentStep, TArgs, TResultStep>` - this is to reflect
    the order of the arguments to the function. Also null has been removed from
    the generics.
  - Various generics (including `GrafastFieldConfig`) that used to take a
    GraphQL type instance as a generic parameter no longer do - you need to use
    external code generation because TypeScript cannot handle the dynamic
    creation.
  - `GrafastFieldConfig` last two generics swapped order.
  - `GrafastArgumentConfig` generics completely changed

- [#2548](https://github.com/graphile/crystal/pull/2548)
  [`45adaff886e7cd72b864150927be6c0cb4a7dfe8`](https://github.com/graphile/crystal/commit/45adaff886e7cd72b864150927be6c0cb4a7dfe8)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 Complete overhaul of
  polymorphism:
  - Centralized the responsibility of polymorphic resolution from field plan
    resolvers into abstract types.
  - Eliminated the concept of "polymorphic capable" steps: any step may now be
    used for polymorphism.
  - Steps such as `polymorphicBranch`, `pgPolymorphism`, and other polymorphism
    related steps no longer exist as they are no longer supported in this new
    paradigm.
  - Abstract types gain a `planType` method: passed a `$specifier` step from the
    field plan resolver, and returns an `AbstractTypePlanner` object which
    returns a `$__typename` step indicating the concrete object type name for
    this `$specifier` along with an (optional) `planForType(objectType)` method
    to plan how to turn the `$specifier` into a step suitable for usage by the
    given object type (assuming the `$__typename` matches).
  - No more exponential branching: we now merge the previous polymorphic branch
    into a single `$specifier` step before planning the next level of
    polymorphism.

  PostGraphile Postgres-level polymorphism users are unaffected (all changes
  have been done for you); SQL queries are now slightly smaller, and in general
  there may be fewer requests to the DB.

  If you've written your own plan resolvers by hand, first: thanks for being
  brave! Second, sorry... You're going to have to rewrite them. Hopefully the
  result will be a net reduction in complexity though &mdash; you can move
  repetative polymorphism handling code from the field plan resolvers themselves
  to the new `planType` method on the abstract type. It's hard to explain all
  the possible ways of re-writing these plans, so read the docs about the new
  pattern first and, if you still need help, please do reach out
  [on Discord](https://discord.gg/graphile)!

  This is the last breaking change to hand written plan resolvers that we expect
  to make before the v1.0 release (other than some improvements around
  TypeScript types) and marks the completion of the fourth and final epic that
  was outlined in the first Grafast Working Group. With this change, we're much
  closer to moving to release candidate status!

- [#2523](https://github.com/graphile/crystal/pull/2523)
  [`b05d57b932ea00d10715dcab9f79d443408881fc`](https://github.com/graphile/crystal/commit/b05d57b932ea00d10715dcab9f79d443408881fc)
  Thanks [@Dacjan](https://github.com/Dacjan)! - Fix bug with `@ref ... plural`
  smart tag where multiple `@refVia` are present but the target type is not
  abstract.
- Updated dependencies
  [[`0e36cb9077c76710d2e407830323f86c5038126e`](https://github.com/graphile/crystal/commit/0e36cb9077c76710d2e407830323f86c5038126e),
  [`5a26196eff8fd1956d73e0b8fdf5cfcb7f01b7d3`](https://github.com/graphile/crystal/commit/5a26196eff8fd1956d73e0b8fdf5cfcb7f01b7d3),
  [`c0c3f48fa9f60cb9a4436ea135979b779ecc71ec`](https://github.com/graphile/crystal/commit/c0c3f48fa9f60cb9a4436ea135979b779ecc71ec),
  [`cef9a37f846b4af105ac20960530d65c9f44afa9`](https://github.com/graphile/crystal/commit/cef9a37f846b4af105ac20960530d65c9f44afa9),
  [`56ce94a847c6a4094643665cbf5d3712f56140b6`](https://github.com/graphile/crystal/commit/56ce94a847c6a4094643665cbf5d3712f56140b6),
  [`070467c4ea693a2516fc8006bebb88b1ab96fb26`](https://github.com/graphile/crystal/commit/070467c4ea693a2516fc8006bebb88b1ab96fb26),
  [`192a27e08763ea26607344a2ea6c7f5c595cc2a3`](https://github.com/graphile/crystal/commit/192a27e08763ea26607344a2ea6c7f5c595cc2a3),
  [`142e39f26ce329f09bee0b5427f1ddc5103e610e`](https://github.com/graphile/crystal/commit/142e39f26ce329f09bee0b5427f1ddc5103e610e),
  [`6ef6abce15936a896156d5316020df55cf7d18e3`](https://github.com/graphile/crystal/commit/6ef6abce15936a896156d5316020df55cf7d18e3),
  [`17b160d5450e20e0f5c6597d5cffe125ece49d65`](https://github.com/graphile/crystal/commit/17b160d5450e20e0f5c6597d5cffe125ece49d65),
  [`0239c2d519300a72f545e0db7c371adae4ade2a9`](https://github.com/graphile/crystal/commit/0239c2d519300a72f545e0db7c371adae4ade2a9),
  [`09d95319be3e25e023dfbab9d1542dfe06f65355`](https://github.com/graphile/crystal/commit/09d95319be3e25e023dfbab9d1542dfe06f65355),
  [`873b24dc70cea68e236e5dcf5bc7ff8f46fa43fe`](https://github.com/graphile/crystal/commit/873b24dc70cea68e236e5dcf5bc7ff8f46fa43fe),
  [`eb771be5e8b06a0cd53476cb36495e7e1aca56b7`](https://github.com/graphile/crystal/commit/eb771be5e8b06a0cd53476cb36495e7e1aca56b7),
  [`0ea439d33ccef7f8d01ac5f54893ab2bbf1cbd4d`](https://github.com/graphile/crystal/commit/0ea439d33ccef7f8d01ac5f54893ab2bbf1cbd4d),
  [`8034614d1078b1bd177b6e7fcc949420614e3245`](https://github.com/graphile/crystal/commit/8034614d1078b1bd177b6e7fcc949420614e3245),
  [`a830770e775a65ce1d09fa767f38e84f5c0e5139`](https://github.com/graphile/crystal/commit/a830770e775a65ce1d09fa767f38e84f5c0e5139),
  [`459e1869a2ec58925b2bac5458af487c52a8ca37`](https://github.com/graphile/crystal/commit/459e1869a2ec58925b2bac5458af487c52a8ca37),
  [`c350e49e372ec12a4cbf04fb6b4260e01832d12b`](https://github.com/graphile/crystal/commit/c350e49e372ec12a4cbf04fb6b4260e01832d12b),
  [`3176ea3e57d626b39613a73117ef97627370ec83`](https://github.com/graphile/crystal/commit/3176ea3e57d626b39613a73117ef97627370ec83),
  [`46a42f5547c041289aa98657ebc6815f4b6c8539`](https://github.com/graphile/crystal/commit/46a42f5547c041289aa98657ebc6815f4b6c8539),
  [`a87bbd76f1a8b60fd86de65922746d830cc160b4`](https://github.com/graphile/crystal/commit/a87bbd76f1a8b60fd86de65922746d830cc160b4),
  [`be3f174c5aae8fe78a240e1bc4e1de7f18644b43`](https://github.com/graphile/crystal/commit/be3f174c5aae8fe78a240e1bc4e1de7f18644b43),
  [`c43ed67b9d3acbadb172ee88ba9c2a4d32528a25`](https://github.com/graphile/crystal/commit/c43ed67b9d3acbadb172ee88ba9c2a4d32528a25),
  [`576fb8bad56cb940ab444574d752e914d462018a`](https://github.com/graphile/crystal/commit/576fb8bad56cb940ab444574d752e914d462018a),
  [`9f459101fa4428aa4bac71531e75f99e33da8e17`](https://github.com/graphile/crystal/commit/9f459101fa4428aa4bac71531e75f99e33da8e17),
  [`921665df8babe2651ab3b5886ab68bb518f2125b`](https://github.com/graphile/crystal/commit/921665df8babe2651ab3b5886ab68bb518f2125b),
  [`78bb1a615754d772a5fda000e96073c91fa9eba7`](https://github.com/graphile/crystal/commit/78bb1a615754d772a5fda000e96073c91fa9eba7),
  [`c9cd0cc72a4db4b02b2bdf770161c9346cb4b174`](https://github.com/graphile/crystal/commit/c9cd0cc72a4db4b02b2bdf770161c9346cb4b174),
  [`ab0bcda5fc3c136eea09493a7d9ed4542975858e`](https://github.com/graphile/crystal/commit/ab0bcda5fc3c136eea09493a7d9ed4542975858e),
  [`455f4811d37ad8fff91183c7a88621bcf9d79acf`](https://github.com/graphile/crystal/commit/455f4811d37ad8fff91183c7a88621bcf9d79acf),
  [`45adaff886e7cd72b864150927be6c0cb4a7dfe8`](https://github.com/graphile/crystal/commit/45adaff886e7cd72b864150927be6c0cb4a7dfe8),
  [`b05d57b932ea00d10715dcab9f79d443408881fc`](https://github.com/graphile/crystal/commit/b05d57b932ea00d10715dcab9f79d443408881fc)]:
  - grafast@0.1.1-beta.22
  - pg-sql2@5.0.0-beta.9
  - @dataplan/pg@0.0.1-beta.33
  - grafserv@0.1.1-beta.25
  - graphile-build-pg@5.0.0-beta.39
  - @dataplan/json@0.0.1-beta.31
  - graphile-build@5.0.0-beta.34
  - graphile-utils@5.0.0-beta.39
  - graphile-config@0.0.1-beta.16
  - @graphile/lru@5.0.0-beta.4
  - tamedevil@0.0.0-beta.8

## 5.0.0-beta.40

### Patch Changes

- Updated dependencies []:
  - grafserv@0.1.1-beta.24
  - graphile-build-pg@5.0.0-beta.38
  - @dataplan/pg@0.0.1-beta.32
  - graphile-utils@5.0.0-beta.38

## 5.0.0-beta.39

### Patch Changes

- [#2335](https://github.com/graphile/crystal/pull/2335)
  [`2f31836cb89a7ab27a8919803fe12b53a46d77e4`](https://github.com/graphile/crystal/commit/2f31836cb89a7ab27a8919803fe12b53a46d77e4)
  Thanks [@benjie](https://github.com/benjie)! - PgSelectStep and PgUnionAllStep
  now return objects rather than arrays/streams; thanks to the new Grafast
  .items() method and these classes being "opaque" steps this is _mostly_ a
  non-breaking change.

- [#2424](https://github.com/graphile/crystal/pull/2424)
  [`e6da5d956ab696932410e7172cedfacba71dbf5e`](https://github.com/graphile/crystal/commit/e6da5d956ab696932410e7172cedfacba71dbf5e)
  Thanks [@benjie](https://github.com/benjie)! - Small tweaks to make exported
  schemas have nicer formatting.

- [#2335](https://github.com/graphile/crystal/pull/2335)
  [`72b300b436a7acedaa7d0e3a7a5458d15a0e5396`](https://github.com/graphile/crystal/commit/72b300b436a7acedaa7d0e3a7a5458d15a0e5396)
  Thanks [@benjie](https://github.com/benjie)! - PgSelectStep's stream behavior
  updated to match the latest logic in Grafast.

- [#2376](https://github.com/graphile/crystal/pull/2376)
  [`da6f3c04efe3d8634c0bc3fcf93ac2518de85322`](https://github.com/graphile/crystal/commit/da6f3c04efe3d8634c0bc3fcf93ac2518de85322)
  Thanks [@benjie](https://github.com/benjie)! - Overhaul Grafast to remove more
  input planning - inputs should be evaluated at runtime - and remove more
  plan-time step evaluation.

  `FieldArgs.get` is no more; use `FieldArgs.getRaw` or use `bakedInput()`
  (TODO: document) to get the "baked" version of a raw input value.

  Input object fields no longer have `applyPlan`/`inputPlan`, instead having the
  runtime equivalents `apply()` and `baked()`. `FieldArgs` is no longer
  available on input object fields, since these fields are no longer called at
  plantime; instead, the actual value is passed.

  `FieldArgs` gains `.typeAt(path)` method that details the GraphQL input type
  at the given path.

  Field arguments are no longer passed `FieldArgs`, instead they're passed a
  (similar) `FieldArg` object representing the argument value itself.

  `autoApplyAfterParentPlan` is no more - instead if an argument has `applyPlan`
  it will be called automatically unless it was called during the field plan
  resolver itself.

  `autoApplyAfterParentSubscribePlan` is no more - instead if an argument has
  `applySubscribePlan` it will be called automatically unless it was called
  during the field plan resolver itself.

  Field arguments no longer support `inputPlan` - use `bakedInput()` if you need
  that.

  Input fields no longer support `inputPlan`, `applyPlan`,
  `autoApplyAfterParentInputPlan` nor `autoApplyAfterParentApplyPlan`. Instead,
  `apply()` (which is called by `applyStep()` at runtime) has been added.

  `sqlValueWithCodec(value, codec)` can be used at runtime in places where
  `$step.placeholder($value, codec)` would have been used previously.
  `placeholder` has been removed from all places that are now runtime - namely
  the list of modifiers below...

  The following `ModifierStep` classes have all dropped their `Step` suffix,
  these `Modifier` classes now all run at runtime, and are thus no longer steps;
  they're invoked as part of the new `applyInput()` (TODO: document) step:
  - `ModifierStep` &rArr; `Modifier`
  - `PgBooleanFilterStep` &rArr; `PgBooleanFilter`
  - `PgClassFilterStep` &rArr; `PgClassFilter`
  - `PgConditionCapableParentStep` &rArr; `PgConditionCapableParent`
  - `PgConditionLikeStep` &rArr; `PgConditionLike`
  - `PgConditionStepMode` &rArr; `PgConditionMode`
  - `PgConditionStep` &rArr; `PgCondition`
  - `PgManyFilterStep` &rArr; `PgManyFilter`
  - `PgOrFilterStep` &rArr; `PgOrFilter`
  - `PgTempTableStep` &rArr; `PgTempTable`
  - `SetterCapableStep` &rArr; `SetterCapable`
  - `SetterStep` &rArr; `Setter`

  (Interestingly, other than the removal of `placeholder` and the fact they deal
  with runtime values rather than steps now, they're very similar to what they
  were before.)

  The deprecated forms of the above have been removed.

  Methods that rely on these modifier plans have been removed:
  - `PgUnionAllStep.wherePlan` - use
    `fieldArg.apply($unionAll, qb => qb.whereBuilder())` instead
  - `PgUnionAllStep.havingPlan` - use
    `fieldArg.apply($unionAll, qb => qb.havingBuilder())` instead
  - Same for PgSelectStep

  The following gain query builders:
  - `PgInsertSingle`
  - `PgUpdateSingle`
  - `PgDeleteSingle`

  Query builders gain `meta`, an object that can be augmented with metadata
  about the operation (typically this relates to cursors and similar
  functionality). This is now used to implement `clientMutationId`.

  Extends query builders with additional functionality.

  Many of the types have had their generics changed, TypeScript should guide you
  if you have issues here.

  `NodeIdHandler` now requires a `getIdentifiers` method that runs at runtime
  and returns the identifiers from a decoded NodeId string.

  Types around GraphQL Global Object Identification (i.e. `Node` / `id`) have
  changed.

- [#2357](https://github.com/graphile/crystal/pull/2357)
  [`8026b982a81776fb3d1d808392970c2d678c4023`](https://github.com/graphile/crystal/commit/8026b982a81776fb3d1d808392970c2d678c4023)
  Thanks [@benjie](https://github.com/benjie)! - Start migrating away from
  `applyPlan`/`inputPlan`. ~~When adding an argument to a field you can now
  augment the field's plan resolver via `context.addToPlanResolver` hook~~ (this
  was later replaced with new `inputApply()` step, and arguments still keep
  `applyPlan` though input object fields lose it). Use this and other changes to
  move handling of orderBy to runtime from plantime.

  Introduces runtime query builder for `PgSelectStep` and `PgUnionAllStep`, and
  `PgSelectStep.apply()`/`PgUnionAllStep.apply()` so that you can register
  callbacks that will augment the query builder at runtime.

- Updated dependencies
  [[`d34014a9a3c469154cc796086ba13719954731e5`](https://github.com/graphile/crystal/commit/d34014a9a3c469154cc796086ba13719954731e5),
  [`d3ae3415c230784fdfefc9d192ad93aca462bceb`](https://github.com/graphile/crystal/commit/d3ae3415c230784fdfefc9d192ad93aca462bceb),
  [`98516379ac355a0833a64e002f3717cc3a1d6473`](https://github.com/graphile/crystal/commit/98516379ac355a0833a64e002f3717cc3a1d6473),
  [`f8602d05eed3247c90b87c55d7af580d1698effc`](https://github.com/graphile/crystal/commit/f8602d05eed3247c90b87c55d7af580d1698effc),
  [`65df25534fa3f787ba2ab7fd9547d295ff2b1288`](https://github.com/graphile/crystal/commit/65df25534fa3f787ba2ab7fd9547d295ff2b1288),
  [`1b3c76efd27df73eab3a5a1d221ce13de4cd6b1a`](https://github.com/graphile/crystal/commit/1b3c76efd27df73eab3a5a1d221ce13de4cd6b1a),
  [`f6e22692b628703b8ea48e580dc0b6f0bcbc9c5a`](https://github.com/graphile/crystal/commit/f6e22692b628703b8ea48e580dc0b6f0bcbc9c5a),
  [`e10c372dafbe0d6014b1e946349b22f40aa87ef9`](https://github.com/graphile/crystal/commit/e10c372dafbe0d6014b1e946349b22f40aa87ef9),
  [`c3538050abbb485cf1d43f7c870b89f1ad7c2218`](https://github.com/graphile/crystal/commit/c3538050abbb485cf1d43f7c870b89f1ad7c2218),
  [`3c0a925f26f10cae627a23c49c75ccd8d76b60c8`](https://github.com/graphile/crystal/commit/3c0a925f26f10cae627a23c49c75ccd8d76b60c8),
  [`fcaeb48844156e258a037f420ea1505edb50c52a`](https://github.com/graphile/crystal/commit/fcaeb48844156e258a037f420ea1505edb50c52a),
  [`68926abc31c32ce527327ffbb1ede4b0b7be446b`](https://github.com/graphile/crystal/commit/68926abc31c32ce527327ffbb1ede4b0b7be446b),
  [`98c5009e21e423b0da22c2cb70cdb62909578f50`](https://github.com/graphile/crystal/commit/98c5009e21e423b0da22c2cb70cdb62909578f50),
  [`4b49dbd2df3b339a2ba3f1e9ff400fa1a125298b`](https://github.com/graphile/crystal/commit/4b49dbd2df3b339a2ba3f1e9ff400fa1a125298b),
  [`d7950e8e28ec6106a4ce2f7fe5e35d88b10eac48`](https://github.com/graphile/crystal/commit/d7950e8e28ec6106a4ce2f7fe5e35d88b10eac48),
  [`c8f1971ea4198633ec97f72f82abf65089f71a88`](https://github.com/graphile/crystal/commit/c8f1971ea4198633ec97f72f82abf65089f71a88),
  [`182ed0564104f59b012e0f9ffd452556b0927750`](https://github.com/graphile/crystal/commit/182ed0564104f59b012e0f9ffd452556b0927750),
  [`dd3d22eab73a8554715bf1111e30586251f69a88`](https://github.com/graphile/crystal/commit/dd3d22eab73a8554715bf1111e30586251f69a88),
  [`a120a8e43b24dfc174950cdbb69e481272a0b45e`](https://github.com/graphile/crystal/commit/a120a8e43b24dfc174950cdbb69e481272a0b45e),
  [`be1e558d6a1a8cae3bf4b5724c340469d8837504`](https://github.com/graphile/crystal/commit/be1e558d6a1a8cae3bf4b5724c340469d8837504),
  [`3b0f5082b2272997ce33ce8823a4752513d19e28`](https://github.com/graphile/crystal/commit/3b0f5082b2272997ce33ce8823a4752513d19e28),
  [`84f06eafa051e907a3050237ac6ee5aefb184652`](https://github.com/graphile/crystal/commit/84f06eafa051e907a3050237ac6ee5aefb184652),
  [`4a3aeaa77c8b8d2e39c1a9d05581d0c613b812cf`](https://github.com/graphile/crystal/commit/4a3aeaa77c8b8d2e39c1a9d05581d0c613b812cf),
  [`3789326b2e2fdb86519acc75e606c752ddefe590`](https://github.com/graphile/crystal/commit/3789326b2e2fdb86519acc75e606c752ddefe590),
  [`12d3a7174949794a1679132635e196f5dadce8a2`](https://github.com/graphile/crystal/commit/12d3a7174949794a1679132635e196f5dadce8a2),
  [`ab7658ac44e1a5a0a98c6bb688a26d94b1175cc1`](https://github.com/graphile/crystal/commit/ab7658ac44e1a5a0a98c6bb688a26d94b1175cc1),
  [`bc2a00d35f0a1954dba22e857adc3f4e2f5118e5`](https://github.com/graphile/crystal/commit/bc2a00d35f0a1954dba22e857adc3f4e2f5118e5),
  [`ceeb9a6b63e566b09298e0440a385943302ad0f9`](https://github.com/graphile/crystal/commit/ceeb9a6b63e566b09298e0440a385943302ad0f9),
  [`3e8c64bef928295494119e15e1e55cbdadb696fa`](https://github.com/graphile/crystal/commit/3e8c64bef928295494119e15e1e55cbdadb696fa),
  [`0fc2db95d90df918cf5c59ef85f22ac78d8000d3`](https://github.com/graphile/crystal/commit/0fc2db95d90df918cf5c59ef85f22ac78d8000d3),
  [`d68c5831ed66dc8a7a79aab2100ca733409c6f72`](https://github.com/graphile/crystal/commit/d68c5831ed66dc8a7a79aab2100ca733409c6f72),
  [`90e81a5deeae554a8be2dd55dcd01489860e96e6`](https://github.com/graphile/crystal/commit/90e81a5deeae554a8be2dd55dcd01489860e96e6),
  [`836c8327a5ca1bd3c69f72055e71d00694de363e`](https://github.com/graphile/crystal/commit/836c8327a5ca1bd3c69f72055e71d00694de363e),
  [`2f31836cb89a7ab27a8919803fe12b53a46d77e4`](https://github.com/graphile/crystal/commit/2f31836cb89a7ab27a8919803fe12b53a46d77e4),
  [`c59132eb7a93bc82493d2f1ca050db8aaea9f4d1`](https://github.com/graphile/crystal/commit/c59132eb7a93bc82493d2f1ca050db8aaea9f4d1),
  [`7c38cdeffe034c9b4f5cdd03a8f7f446bd52dcb7`](https://github.com/graphile/crystal/commit/7c38cdeffe034c9b4f5cdd03a8f7f446bd52dcb7),
  [`728888b28fcd2a6fc481e0ccdfe20d41181a091f`](https://github.com/graphile/crystal/commit/728888b28fcd2a6fc481e0ccdfe20d41181a091f),
  [`f4f39092d7a51517668384945895d3b450237cce`](https://github.com/graphile/crystal/commit/f4f39092d7a51517668384945895d3b450237cce),
  [`5cf3dc9d158891eaf324b2cd4f485d1d4bbb6b5e`](https://github.com/graphile/crystal/commit/5cf3dc9d158891eaf324b2cd4f485d1d4bbb6b5e),
  [`925689578ee9def403382df70f0e003bb299c166`](https://github.com/graphile/crystal/commit/925689578ee9def403382df70f0e003bb299c166),
  [`83d3b533e702cc875b46ba2ca02bf3642b421be8`](https://github.com/graphile/crystal/commit/83d3b533e702cc875b46ba2ca02bf3642b421be8),
  [`7001138c38e09822ad13db1018c62d2cac37941e`](https://github.com/graphile/crystal/commit/7001138c38e09822ad13db1018c62d2cac37941e),
  [`e9e7e33665e22ec397e9ead054d2e4aad3eadc8c`](https://github.com/graphile/crystal/commit/e9e7e33665e22ec397e9ead054d2e4aad3eadc8c),
  [`bb6ec8d834e3e630e28316196246f514114a2296`](https://github.com/graphile/crystal/commit/bb6ec8d834e3e630e28316196246f514114a2296),
  [`3e188c2e981193d228ba3b7433f5e326336f629b`](https://github.com/graphile/crystal/commit/3e188c2e981193d228ba3b7433f5e326336f629b),
  [`07a5469e5d3d050a7bcab928bb751c9e150d2e49`](https://github.com/graphile/crystal/commit/07a5469e5d3d050a7bcab928bb751c9e150d2e49),
  [`e6da5d956ab696932410e7172cedfacba71dbf5e`](https://github.com/graphile/crystal/commit/e6da5d956ab696932410e7172cedfacba71dbf5e),
  [`2b1918d053f590cdc534c8cb81f7e74e96c1bbe6`](https://github.com/graphile/crystal/commit/2b1918d053f590cdc534c8cb81f7e74e96c1bbe6),
  [`037a1bcdc8ed8493d4748e08c18f258e4382a815`](https://github.com/graphile/crystal/commit/037a1bcdc8ed8493d4748e08c18f258e4382a815),
  [`72b300b436a7acedaa7d0e3a7a5458d15a0e5396`](https://github.com/graphile/crystal/commit/72b300b436a7acedaa7d0e3a7a5458d15a0e5396),
  [`770363214ee630746cddc9080dec22bbf38a3bb5`](https://github.com/graphile/crystal/commit/770363214ee630746cddc9080dec22bbf38a3bb5),
  [`d1ecb39693a341f85762b27012ec4ea013857b0c`](https://github.com/graphile/crystal/commit/d1ecb39693a341f85762b27012ec4ea013857b0c),
  [`042ebafe11fcf7e2ecac9b131265a55dddd42a6d`](https://github.com/graphile/crystal/commit/042ebafe11fcf7e2ecac9b131265a55dddd42a6d),
  [`fa005eb0783c58a2476add984fbdd462e0e91dbe`](https://github.com/graphile/crystal/commit/fa005eb0783c58a2476add984fbdd462e0e91dbe),
  [`7bb77961a38abea8a07980a3f47bc3ca22dac8f8`](https://github.com/graphile/crystal/commit/7bb77961a38abea8a07980a3f47bc3ca22dac8f8),
  [`df0e5a0f968cf6f9ae97b68745a9a2f391324bf5`](https://github.com/graphile/crystal/commit/df0e5a0f968cf6f9ae97b68745a9a2f391324bf5),
  [`ef4cf75acd80e6b9c700c2b5a7ace899e565ef7f`](https://github.com/graphile/crystal/commit/ef4cf75acd80e6b9c700c2b5a7ace899e565ef7f),
  [`ba2bfa15deaaddd92757a56c2b761624afe940bd`](https://github.com/graphile/crystal/commit/ba2bfa15deaaddd92757a56c2b761624afe940bd),
  [`c041fd250372c57601188b65a6411c8f440afab6`](https://github.com/graphile/crystal/commit/c041fd250372c57601188b65a6411c8f440afab6),
  [`629b45aab49151810f6efc18ac18f7d735626433`](https://github.com/graphile/crystal/commit/629b45aab49151810f6efc18ac18f7d735626433),
  [`6d19724330d50d076aab9442660fa8abddd095cb`](https://github.com/graphile/crystal/commit/6d19724330d50d076aab9442660fa8abddd095cb),
  [`ca5bc1a834df7b894088fb8602a12f9fcff55b38`](https://github.com/graphile/crystal/commit/ca5bc1a834df7b894088fb8602a12f9fcff55b38),
  [`da6f3c04efe3d8634c0bc3fcf93ac2518de85322`](https://github.com/graphile/crystal/commit/da6f3c04efe3d8634c0bc3fcf93ac2518de85322),
  [`8026b982a81776fb3d1d808392970c2d678c4023`](https://github.com/graphile/crystal/commit/8026b982a81776fb3d1d808392970c2d678c4023),
  [`d257a1a1e59a7d4da0bf67345c07b04c04a2f7da`](https://github.com/graphile/crystal/commit/d257a1a1e59a7d4da0bf67345c07b04c04a2f7da),
  [`00d79e6f5608affc3f36bb0ce4ca2547230174e7`](https://github.com/graphile/crystal/commit/00d79e6f5608affc3f36bb0ce4ca2547230174e7),
  [`412b92a0b1e03ad962521f630b57a996d8620cf6`](https://github.com/graphile/crystal/commit/412b92a0b1e03ad962521f630b57a996d8620cf6),
  [`15854c5109114919b3d38fa675c539cda1f634a1`](https://github.com/graphile/crystal/commit/15854c5109114919b3d38fa675c539cda1f634a1),
  [`f0bc64b71914dfdd3612f4b65370401fd85b97bc`](https://github.com/graphile/crystal/commit/f0bc64b71914dfdd3612f4b65370401fd85b97bc)]:
  - grafast@0.1.1-beta.21
  - @dataplan/pg@0.0.1-beta.32
  - pg-sql2@5.0.0-beta.8
  - graphile-build-pg@5.0.0-beta.38
  - graphile-utils@5.0.0-beta.38
  - graphile-build@5.0.0-beta.33
  - @dataplan/json@0.0.1-beta.30
  - graphile-config@0.0.1-beta.15
  - grafserv@0.1.1-beta.23

## 5.0.0-beta.38

### Patch Changes

- Updated dependencies
  [[`fc9d64eb8`](https://github.com/graphile/crystal/commit/fc9d64eb8002d3b72625bc505ed76c07f4296d68),
  [`a2dbad945`](https://github.com/graphile/crystal/commit/a2dbad9457195bec797d72e4e6d45f45278f9f69),
  [`31078842a`](https://github.com/graphile/crystal/commit/31078842ad0eeaa7111491fa9eb5e3bd026fb38a),
  [`5a0ec31de`](https://github.com/graphile/crystal/commit/5a0ec31deae91f1dd17a77a4bb7c1a911a27e26a)]:
  - @dataplan/pg@0.0.1-beta.31
  - grafast@0.1.1-beta.20
  - graphile-build-pg@5.0.0-beta.37
  - graphile-utils@5.0.0-beta.37
  - @dataplan/json@0.0.1-beta.29
  - grafserv@0.1.1-beta.22
  - graphile-build@5.0.0-beta.32

## 5.0.0-beta.37

### Patch Changes

- Updated dependencies
  [[`83c546509`](https://github.com/graphile/crystal/commit/83c546509d24be2955a56120981363ad3c3a5f3f)]:
  - graphile-config@0.0.1-beta.14
  - @dataplan/pg@0.0.1-beta.30
  - grafast@0.1.1-beta.19
  - grafserv@0.1.1-beta.21
  - graphile-build@5.0.0-beta.31
  - graphile-build-pg@5.0.0-beta.36
  - graphile-utils@5.0.0-beta.36
  - @dataplan/json@0.0.1-beta.28

## 5.0.0-beta.36

### Patch Changes

- [#2279](https://github.com/graphile/crystal/pull/2279)
  [`b336a5829`](https://github.com/graphile/crystal/commit/b336a58291cfec7aef884d3843172d408abfaf3c)
  Thanks [@benjie](https://github.com/benjie)! - Introduce step caching to
  reduce deduplication workload safely, thereby reducing planning time for many
  larger queries.
- Updated dependencies
  [[`7580bc16a`](https://github.com/graphile/crystal/commit/7580bc16a050fd8d916c6dabe9d1ded980090349),
  [`b336a5829`](https://github.com/graphile/crystal/commit/b336a58291cfec7aef884d3843172d408abfaf3c)]:
  - graphile-config@0.0.1-beta.13
  - @dataplan/pg@0.0.1-beta.29
  - grafast@0.1.1-beta.18
  - grafserv@0.1.1-beta.20
  - graphile-build@5.0.0-beta.30
  - graphile-build-pg@5.0.0-beta.35
  - graphile-utils@5.0.0-beta.35
  - @dataplan/json@0.0.1-beta.27

## 5.0.0-beta.35

### Patch Changes

- [#2269](https://github.com/graphile/crystal/pull/2269)
  [`bee1db4f4`](https://github.com/graphile/crystal/commit/bee1db4f442502b62cb05cd0f7092990328497b8)
  Thanks [@benjie](https://github.com/benjie)! - Hotfix to inflection changes in
  beta.34 - fixes behavior of `orderByAttributeEnum` and removes V4 override of
  `_joinAttributeNames` which shouldn't be necessary (and seems to do more harm
  than good).
- Updated dependencies
  [[`bee1db4f4`](https://github.com/graphile/crystal/commit/bee1db4f442502b62cb05cd0f7092990328497b8)]:
  - graphile-build-pg@5.0.0-beta.34
  - graphile-utils@5.0.0-beta.34

## 5.0.0-beta.34

### Patch Changes

- [#2251](https://github.com/graphile/crystal/pull/2251)
  [`555d65cce`](https://github.com/graphile/crystal/commit/555d65ccecb875f1e34cb40108176f0ddc11df64)
  Thanks [@benjie](https://github.com/benjie)! - We now enforce GraphQL name
  checks earlier and supply more information to better reveal where any invalid
  names are originating.

- [#2251](https://github.com/graphile/crystal/pull/2251)
  [`efa25d97d`](https://github.com/graphile/crystal/commit/efa25d97df2e00f13bc29806d396a8366a121031)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 **Inflection changes!** V4
  preset should be (mostly) unaffected, but Amber preset will likely have
  changes between `ID` and `ROW_ID` in various places, plus missing underscores
  may reappear/etc. Be sure to diff your schema before/after this update (as you
  should with every update... and to be honest, with everything else that
  changes your schema).

  Normally `camelCase`/`upperCamelCase`/`constantCase`/etc are the final step
  before we name a field/type/enumValue/etc; however it turns out that some
  inflectors were using the camel-cased output as input to their own
  inflection - for example, when calculating the name of a relation it would
  take the column names _camel-cased_ and then combine them into a string which
  was then camel-cased again. Even worse, when these values are then used in an
  enum, it would then be _constant-cased_, so you end up with string 👉
  camel-case 👉 concatenate 👉 camel-case 👉 concatenate 👉 constant-case. This
  lead to certain edge cases where fields with numbers or underscores may come
  out in unexpected ways.

  This release creates "raw" backing inflectors for a few things that remove the
  final step (camel-casing) so that later usage may choose to use the raw value
  rather than the camel-cased value. And due to this, we've also moved the `id`
  👉 `rowId` tweaks from the `attribute()` inflector into the `_attributeName()`
  inflector - which is where most of the changes have come from. We've undone
  this change in the V4 preset, so if you don't use the V5 preset but need to
  undo this change, please check out the V4 overrides of:
  - [`_attributeName`](https://github.com/graphile/crystal/blob/ca9c872ff6c95915bd9e2f33c1370d86742ce815/postgraphile/postgraphile/src/presets/v4.ts#L135-L145)
  - [`_joinAttributeNames`](https://github.com/graphile/crystal/blob/ca9c872ff6c95915bd9e2f33c1370d86742ce815/postgraphile/postgraphile/src/plugins/PgV4InflectionPlugin.ts#L131-L138)
  - [`attribute`](https://github.com/graphile/crystal/blob/ca9c872ff6c95915bd9e2f33c1370d86742ce815/postgraphile/postgraphile/src/presets/v4.ts#L158-L169)

  Note: the V4 preset is fairly stable, but the Amber preset is being constantly
  iterated to improve the OOTB V5 experience - it will only be stable once
  V5.0.0 is released.

- [#2252](https://github.com/graphile/crystal/pull/2252)
  [`d88b69d05`](https://github.com/graphile/crystal/commit/d88b69d0591601fb44b3e6e71b137b8235e70157)
  Thanks [@benjie](https://github.com/benjie)! - V4 preset now supports
  extendedErrors, showErrorStack and bodySizeLimit options.

- [#2257](https://github.com/graphile/crystal/pull/2257)
  [`2a37fb99a`](https://github.com/graphile/crystal/commit/2a37fb99a04784647dff6ab8c5bfffb072cc6e8a)
  Thanks [@benjie](https://github.com/benjie)! - Overhaul how PostgreSQL arrays
  are handled, and fix the "empty arrays become null" bug caused by using
  `array_agg()`.

- [#2265](https://github.com/graphile/crystal/pull/2265)
  [`5d9f2de85`](https://github.com/graphile/crystal/commit/5d9f2de8519b216732b17464d0b326ec8d7c58de)
  Thanks [@benjie](https://github.com/benjie)! - Prevents inlining (via joins)
  child PgSelect queries into parents when the parent is relying on implicit
  ordering coming from a function or suitably flagged subquery.
- Updated dependencies
  [[`555d65cce`](https://github.com/graphile/crystal/commit/555d65ccecb875f1e34cb40108176f0ddc11df64),
  [`866673e14`](https://github.com/graphile/crystal/commit/866673e14f7ad76b6f6d83d1b4e3a4eff8fdba37),
  [`69ab227b5`](https://github.com/graphile/crystal/commit/69ab227b5e1c057a6fc8ebba87bde80d5aa7f3c8),
  [`efa25d97d`](https://github.com/graphile/crystal/commit/efa25d97df2e00f13bc29806d396a8366a121031),
  [`9a0f9e78c`](https://github.com/graphile/crystal/commit/9a0f9e78c4ee46f50f49bb068baddef7e1de4119),
  [`d13b76f0f`](https://github.com/graphile/crystal/commit/d13b76f0fef2a58466ecb44880af62d25910e83e),
  [`b167bd849`](https://github.com/graphile/crystal/commit/b167bd8499be5866b71bac6594d55bd768fda1d0),
  [`a202145c5`](https://github.com/graphile/crystal/commit/a202145c5af3e5467424e6772d532c2db1eb67c6),
  [`7bf045282`](https://github.com/graphile/crystal/commit/7bf04528264c3b9c509f148253fed96d3394141d),
  [`2a37fb99a`](https://github.com/graphile/crystal/commit/2a37fb99a04784647dff6ab8c5bfffb072cc6e8a),
  [`5d9f2de85`](https://github.com/graphile/crystal/commit/5d9f2de8519b216732b17464d0b326ec8d7c58de),
  [`6a13ecbd4`](https://github.com/graphile/crystal/commit/6a13ecbd45534c39c846c1d8bc58242108426dd1),
  [`84f07626d`](https://github.com/graphile/crystal/commit/84f07626d9dd9e22f6ae6a1045053df046fbc4ea),
  [`86e228299`](https://github.com/graphile/crystal/commit/86e22829996a745dc1f8cbaf32e709b1bd346e79),
  [`933786868`](https://github.com/graphile/crystal/commit/9337868689f4f05ab5faf2d4bb18a8ad8e23e189),
  [`cba6ee06d`](https://github.com/graphile/crystal/commit/cba6ee06d38ec5ae4ef4dafa58569fad61f239ac)]:
  - graphile-build-pg@5.0.0-beta.33
  - graphile-build@5.0.0-beta.29
  - grafserv@0.1.1-beta.19
  - grafast@0.1.1-beta.17
  - graphile-config@0.0.1-beta.12
  - pg-sql2@5.0.0-beta.7
  - @dataplan/pg@0.0.1-beta.28
  - graphile-utils@5.0.0-beta.33
  - @dataplan/json@0.0.1-beta.26

## 5.0.0-beta.33

### Patch Changes

- [#2229](https://github.com/graphile/crystal/pull/2229)
  [`87bdf9730`](https://github.com/graphile/crystal/commit/87bdf973036a3801e44b22cfc9f0feb639de4aa9)
  Thanks [@benjie](https://github.com/benjie)! - Fixes bug handling optional
  arguments to computed column functions.

- [#2230](https://github.com/graphile/crystal/pull/2230)
  [`aa480f6a3`](https://github.com/graphile/crystal/commit/aa480f6a3db8b545ff113e7a3a4b479be42a0eab)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug recognizing the
  required-ness of arguments to functions using `out` args or `returns table` -
  this particularly affects people using `pgStrictFunctions` and should result
  in a couple of required arguments becoming nullable.
- Updated dependencies
  [[`87bdf9730`](https://github.com/graphile/crystal/commit/87bdf973036a3801e44b22cfc9f0feb639de4aa9),
  [`5626c7d36`](https://github.com/graphile/crystal/commit/5626c7d3649285e11fe9857dfa319d2883d027eb),
  [`bf2a2e72a`](https://github.com/graphile/crystal/commit/bf2a2e72ab78a01f5aba6cda97b5a125563b1f3d),
  [`76c7340b7`](https://github.com/graphile/crystal/commit/76c7340b74d257c454beec883384d19ef078b21e),
  [`aa480f6a3`](https://github.com/graphile/crystal/commit/aa480f6a3db8b545ff113e7a3a4b479be42a0eab)]:
  - graphile-build-pg@5.0.0-beta.32
  - graphile-config@0.0.1-beta.11
  - grafserv@0.1.1-beta.18
  - grafast@0.1.1-beta.16
  - graphile-utils@5.0.0-beta.32
  - @dataplan/pg@0.0.1-beta.27
  - graphile-build@5.0.0-beta.28
  - @dataplan/json@0.0.1-beta.25

## 5.0.0-beta.32

### Patch Changes

- Updated dependencies
  [[`632691409`](https://github.com/graphile/crystal/commit/6326914098af55f20ac85ccf3537e75910a7dafa)]:
  - graphile-build-pg@5.0.0-beta.31
  - graphile-build@5.0.0-beta.27
  - graphile-utils@5.0.0-beta.31

## 5.0.0-beta.31

### Patch Changes

- Updated dependencies
  [[`0b1f7b577`](https://github.com/graphile/crystal/commit/0b1f7b577114a49b8e3283823845ec6e37484240)]:
  - graphile-build-pg@5.0.0-beta.30
  - graphile-build@5.0.0-beta.26
  - graphile-utils@5.0.0-beta.30

## 5.0.0-beta.30

### Patch Changes

- [#2197](https://github.com/graphile/crystal/pull/2197)
  [`d7e6e714f`](https://github.com/graphile/crystal/commit/d7e6e714f0cc5656112703484298b77538b2dccc)
  Thanks [@benjie](https://github.com/benjie)! - Amber preset now supports
  `@resultFieldName` on mutation functions, like V4 preset does.

- [#2187](https://github.com/graphile/crystal/pull/2187)
  [`bb006ec7b`](https://github.com/graphile/crystal/commit/bb006ec7bdab24192c84f093ce3f92969aeb7279)
  Thanks [@benjie](https://github.com/benjie)! - Fix behavior inheritance
  especially around functions incorrectly inheriting from their underlying
  codecs, bugs in unlogged/temp table behavior, and incorrect skipping of
  generating table types. You may find after this change you have fields
  appearing in your schema that were not present before, typically these will
  represent database functions where you `@omit`'d the underlying table -
  omitting the table should not prevent a function from accessing it. Further,
  fix behavior of `@omit read` emulation to add
  `-connection -list -array -single`.

- [#2156](https://github.com/graphile/crystal/pull/2156)
  [`6fdc6cad8`](https://github.com/graphile/crystal/commit/6fdc6cad8f8d1230202df533d05cc2bd80538f09)
  Thanks [@benjie](https://github.com/benjie)! - Added `pgRegistry.pgExecutors`
  so executors don't need to be looked up from a resource (this causes
  confusion) - instead they can be referenced directly. By default there's one
  executor called `main`, i.e. `build.input.pgRegistry.pgExecutors.main`.

- [#2175](https://github.com/graphile/crystal/pull/2175)
  [`c69b2fdec`](https://github.com/graphile/crystal/commit/c69b2fdec2d73f1101440eb96fe126f9ad77db98)
  Thanks [@benjie](https://github.com/benjie)! - Fix 'Container is falsy' error
  message the latest Babel patch release would cause.

- [#2191](https://github.com/graphile/crystal/pull/2191)
  [`1eac03ec2`](https://github.com/graphile/crystal/commit/1eac03ec2e9da65c64b7754c04292f43da82c40b)
  Thanks [@benjie](https://github.com/benjie)! - Broaden types around
  `pgSelectSingleFromRecord`

- [#2158](https://github.com/graphile/crystal/pull/2158)
  [`dfac43992`](https://github.com/graphile/crystal/commit/dfac43992019b0b6c1d113d2490a87eb03d103d7)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 Amber preset no longer
  enables backward pagination options (`before`, `last`) on functions by
  default - add `+backwards` behavior to these functions to enable. If you're
  using the V4 preset you should be unaffected by this change because it enables
  `+backwards` by default.

- [#2160](https://github.com/graphile/crystal/pull/2160)
  [`426e9320e`](https://github.com/graphile/crystal/commit/426e9320e76ef95927eebb6fe4072050b6208771)
  Thanks [@benjie](https://github.com/benjie)! - Massive overhaul of the
  behavior system which now has a centralized registry of known behaviors and
  applies behaviors in a more careful and nuanced way, removing many hacks and
  workarounds, and ultimately meaning that `defaultBehavior: "-*"` should now
  operate correctly. Importantly, `addBehaviorToTags()` has been removed - you
  should use `plugin.schema.entityBehaviors` to indicate behaviors as shown in
  this PR - do not mod the tags directly unless they're explicitly meant to be
  overrides.

  Technically this is a significant breaking change (besides the removal of the
  `addBehaviorToTags()` helper) because the order in which behaviors are applied
  has changed, and so a different behavior might ultimately "win". This shows up
  in places where there is ambiguity, for example if you add `@filterable` to a
  function that you don't have execute permissions on, that function will now
  show up in the schema since user overrides (smart tags) "win" versus inferred
  behaviors such as introspected permissions; this wasn't the case before.
  Hopefully most users will not notice any difference, and for those who do, the
  `graphile behavior debug` CLI may be able to help you figure out what's going
  on.

  Be sure to print your schema before and after this update and look for
  changes; if there are changes then you likely need to fix the relevant
  behaviors/smart tags. (Hopefully there's no changes for you!)

  You'll also need to change any places where you're specifying behaviors that
  will be type checked; you can either cast your existing strings e.g.
  `defaultBehavior: "+connection -list" as GraphileBuild.BehaviorString`, or
  preferably you can specify your behaviors as an array, which should give you
  auto-complete on each entry; e.g. `defaultBehavior: ["connection", "-list"]`.

- [#2188](https://github.com/graphile/crystal/pull/2188)
  [`282eb909f`](https://github.com/graphile/crystal/commit/282eb909f3e2dc74fb262714248d29056464fb1d)
  Thanks [@benjie](https://github.com/benjie)! - PostGraphile V4 preset now
  automatically includes the Amber preset on which it relies.

- [#2202](https://github.com/graphile/crystal/pull/2202)
  [`2efadc0f8`](https://github.com/graphile/crystal/commit/2efadc0f80c3a0c172fb94c770afecc5447e832b)
  Thanks [@benjie](https://github.com/benjie)! - Postgres v17 support

- [#2151](https://github.com/graphile/crystal/pull/2151)
  [`e8a9fd424`](https://github.com/graphile/crystal/commit/e8a9fd4243981b892364148eca1df66620ddeb87)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug preventing using
  certain steps as input to `resource.find({...})` and `resource.get({...})`.

- [#2188](https://github.com/graphile/crystal/pull/2188)
  [`cc0941731`](https://github.com/graphile/crystal/commit/cc0941731a1679bc04ce7b7fd4254009bb5f1f62)
  Thanks [@benjie](https://github.com/benjie)! - Overhaul the way in which
  `graphile-config` presets work such that including a preset at two different
  layers shouldn't result in unexpected behavior.

- [#2157](https://github.com/graphile/crystal/pull/2157)
  [`50f6ce456`](https://github.com/graphile/crystal/commit/50f6ce456de3edd084869b54ee9f2eaf51a7fa0c)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 PostGraphile now ignores
  unlogged database tables by default.

- [#2190](https://github.com/graphile/crystal/pull/2190)
  [`b0865d169`](https://github.com/graphile/crystal/commit/b0865d1691105b5419009954c98c8109a27a5d81)
  Thanks [@benjie](https://github.com/benjie)! - Apply `assertNotAsync` and
  `assertNotPromise` in more places to detect plan resolvers returning promises.

- [#2199](https://github.com/graphile/crystal/pull/2199)
  [`3b09b414f`](https://github.com/graphile/crystal/commit/3b09b414ff43c34593373fa1f242481b0c7ada70)
  Thanks [@benjie](https://github.com/benjie)! - Database enum comments are now
  reflected in the schema.

- [#2196](https://github.com/graphile/crystal/pull/2196)
  [`b7b6dd64f`](https://github.com/graphile/crystal/commit/b7b6dd64fcc07f2ca15528fd39d61297d743dcc6)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 `@notNull` on a volatile
  function now results in the field on the payload becoming non-null, not the
  mutation field itself.

- [#2155](https://github.com/graphile/crystal/pull/2155)
  [`8b472cd51`](https://github.com/graphile/crystal/commit/8b472cd51cd66d8227f9f2722d09c0a774792b0f)
  Thanks [@benjie](https://github.com/benjie)! - `disablePlugins` now supports
  TypeScript auto-completion of known plugin names. Other names are still
  accepted without error, so this is just a minor DX improvement rather than
  type safety.

- [#2198](https://github.com/graphile/crystal/pull/2198)
  [`ba637b56d`](https://github.com/graphile/crystal/commit/ba637b56d79a14f82fe555739921724eab0c07f7)
  Thanks [@benjie](https://github.com/benjie)! - Ensure that interface subtypes
  are added to schema even if not referenced directly.
- Updated dependencies
  [[`d7e6e714f`](https://github.com/graphile/crystal/commit/d7e6e714f0cc5656112703484298b77538b2dccc),
  [`d5834def1`](https://github.com/graphile/crystal/commit/d5834def1fb84f3e2c0c0a6f146f8249a6df890a),
  [`bb006ec7b`](https://github.com/graphile/crystal/commit/bb006ec7bdab24192c84f093ce3f92969aeb7279),
  [`653929af0`](https://github.com/graphile/crystal/commit/653929af0a99a8a4d52b66e66c736be668b8700a),
  [`6fdc6cad8`](https://github.com/graphile/crystal/commit/6fdc6cad8f8d1230202df533d05cc2bd80538f09),
  [`42b982463`](https://github.com/graphile/crystal/commit/42b9824637a6c05e02935f2b05b5e8e0c61965a6),
  [`eb69c7361`](https://github.com/graphile/crystal/commit/eb69c7361fc7bf8c5b1ce342eeb698bd28c9e013),
  [`54054b873`](https://github.com/graphile/crystal/commit/54054b8733236ba7b2f2fa47d84e085f7196e3f9),
  [`884a4b429`](https://github.com/graphile/crystal/commit/884a4b4297af90fdadaf73addd524f1fbbcfdcce),
  [`0df171123`](https://github.com/graphile/crystal/commit/0df17112300a8ea391dfd220c5f05d362ceaa58a),
  [`1eac03ec2`](https://github.com/graphile/crystal/commit/1eac03ec2e9da65c64b7754c04292f43da82c40b),
  [`dfac43992`](https://github.com/graphile/crystal/commit/dfac43992019b0b6c1d113d2490a87eb03d103d7),
  [`38835313a`](https://github.com/graphile/crystal/commit/38835313ad93445206dccdd4cf07b90c5a6e4377),
  [`426e9320e`](https://github.com/graphile/crystal/commit/426e9320e76ef95927eebb6fe4072050b6208771),
  [`e8a9fd424`](https://github.com/graphile/crystal/commit/e8a9fd4243981b892364148eca1df66620ddeb87),
  [`cc0941731`](https://github.com/graphile/crystal/commit/cc0941731a1679bc04ce7b7fd4254009bb5f1f62),
  [`50f6ce456`](https://github.com/graphile/crystal/commit/50f6ce456de3edd084869b54ee9f2eaf51a7fa0c),
  [`b0865d169`](https://github.com/graphile/crystal/commit/b0865d1691105b5419009954c98c8109a27a5d81),
  [`3b09b414f`](https://github.com/graphile/crystal/commit/3b09b414ff43c34593373fa1f242481b0c7ada70),
  [`b7b6dd64f`](https://github.com/graphile/crystal/commit/b7b6dd64fcc07f2ca15528fd39d61297d743dcc6),
  [`8b472cd51`](https://github.com/graphile/crystal/commit/8b472cd51cd66d8227f9f2722d09c0a774792b0f),
  [`ba637b56d`](https://github.com/graphile/crystal/commit/ba637b56d79a14f82fe555739921724eab0c07f7),
  [`9cd9bb522`](https://github.com/graphile/crystal/commit/9cd9bb5222a9f0398ee4b8bfa4f741b6de2a2192)]:
  - graphile-build-pg@5.0.0-beta.29
  - grafast@0.1.1-beta.15
  - graphile-build@5.0.0-beta.25
  - @dataplan/pg@0.0.1-beta.26
  - graphile-config@0.0.1-beta.10
  - graphile-utils@5.0.0-beta.29
  - @dataplan/json@0.0.1-beta.24
  - grafserv@0.1.1-beta.17

## 5.0.0-beta.29

### Patch Changes

- [#2149](https://github.com/graphile/crystal/pull/2149)
  [`52ef49ca9`](https://github.com/graphile/crystal/commit/52ef49ca9357e63d0aa5c06ac089bf57ee991c73)
  Thanks [@benjie](https://github.com/benjie)! - Fixed a bug in 'relational'
  polymorphism where relations to each of the concrete types would
  non-sensically be added to each of the concrete types.
- Updated dependencies
  [[`52ef49ca9`](https://github.com/graphile/crystal/commit/52ef49ca9357e63d0aa5c06ac089bf57ee991c73),
  [`82ce02cd9`](https://github.com/graphile/crystal/commit/82ce02cd93df3df3c9570c3528483c4f720ff9bb),
  [`871d32b2a`](https://github.com/graphile/crystal/commit/871d32b2a18df0d257880fc54a61d9e68c4607d6),
  [`e8a0c4441`](https://github.com/graphile/crystal/commit/e8a0c4441cd04402974cd0af6b80816c9cda91e7),
  [`d9d07b97b`](https://github.com/graphile/crystal/commit/d9d07b97b41c928033b9a920931ae0ccccf88e82),
  [`a26e3a30c`](https://github.com/graphile/crystal/commit/a26e3a30c02f963f8f5e9c9d021e871f33689e1b),
  [`eca7e62e2`](https://github.com/graphile/crystal/commit/eca7e62e2a09af77f4f166a281dab81d009d9ec1),
  [`02c11a4d4`](https://github.com/graphile/crystal/commit/02c11a4d42bf434dffc9354b300e8d791c4eeb2d)]:
  - graphile-build-pg@5.0.0-beta.28
  - @dataplan/pg@0.0.1-beta.25
  - grafast@0.1.1-beta.14
  - graphile-build@5.0.0-beta.24
  - graphile-utils@5.0.0-beta.28
  - @dataplan/json@0.0.1-beta.23
  - grafserv@0.1.1-beta.16

## 5.0.0-beta.28

### Patch Changes

- Updated dependencies
  [[`807650035`](https://github.com/graphile/crystal/commit/8076500354a3e2bc2de1b6c4e947bd710cc5bddc)]:
  - @dataplan/pg@0.0.1-beta.24
  - grafast@0.1.1-beta.13
  - graphile-build-pg@5.0.0-beta.27
  - graphile-utils@5.0.0-beta.27
  - @dataplan/json@0.0.1-beta.22
  - grafserv@0.1.1-beta.15
  - graphile-build@5.0.0-beta.23

## 5.0.0-beta.27

### Patch Changes

- [#2129](https://github.com/graphile/crystal/pull/2129)
  [`1f67999eb`](https://github.com/graphile/crystal/commit/1f67999eb11435562ca76e8e7349aaadc28390f6)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug in orderBy planning
  that caused a new plan to be required for every request.

- [#2121](https://github.com/graphile/crystal/pull/2121)
  [`8bdc553b7`](https://github.com/graphile/crystal/commit/8bdc553b79aae21a27d22a4e1f1e57ee2e5d1d3f)
  Thanks [@benjie](https://github.com/benjie)! - Add support for accepting
  poolConfig via makePgService

- [#2128](https://github.com/graphile/crystal/pull/2128)
  [`4e102b1a1`](https://github.com/graphile/crystal/commit/4e102b1a1cd232e6f6703df0706415f01831dab2)
  Thanks [@adamni21](https://github.com/adamni21)! - Reduce planning cost of
  large input object trees by evaluating keys up front (thanks to @adamni21).

- [#1985](https://github.com/graphile/crystal/pull/1985)
  [`d6102714e`](https://github.com/graphile/crystal/commit/d6102714e4fec35952784c988c1617c789eee0cd)
  Thanks [@hannesj](https://github.com/hannesj)! - 🚨 PostgreSQL adaptor is no
  longer loaded via string value; instead you must pass the adaptor instance
  directly. If you have `adaptor: "@dataplan/pg/adaptors/pg"` then replace it
  with `adaptor: await import("@dataplan/pg/adaptors/pg")`. (This shouldn't
  cause you issues because you _should_ be using `makePgService` to construct
  your `pgServices` rather than building raw objects.)

  🚨 If you've implemented a custom PgAdaptor, talk to Benjie about how to port
  it. (Should be straightforward, but no point me figuring it out if no-one has
  done it yet 🤷)

  This change improves bundle-ability by reducing the number of dynamic imports.

  Also: `PgAdaptorOptions` has been renamed to `PgAdaptorSettings`, so please do
  a global find and replace for that.

- [#2094](https://github.com/graphile/crystal/pull/2094)
  [`c0e50a1b4`](https://github.com/graphile/crystal/commit/c0e50a1b4f1c95bfcafb5458dce0d5e56852d7d0)
  Thanks [@benjie](https://github.com/benjie)! - makeWrapPlansPlugin more likely
  to be exportable.

- Updated dependencies
  [[`1f67999eb`](https://github.com/graphile/crystal/commit/1f67999eb11435562ca76e8e7349aaadc28390f6),
  [`1bd50b61e`](https://github.com/graphile/crystal/commit/1bd50b61ebb10b7d09b3612c2e2767c41cca3b78),
  [`8bdc553b7`](https://github.com/graphile/crystal/commit/8bdc553b79aae21a27d22a4e1f1e57ee2e5d1d3f),
  [`61f8bbca5`](https://github.com/graphile/crystal/commit/61f8bbca5badda5b27872e0ee01a2d4c1372210d),
  [`4e102b1a1`](https://github.com/graphile/crystal/commit/4e102b1a1cd232e6f6703df0706415f01831dab2),
  [`1cabbd311`](https://github.com/graphile/crystal/commit/1cabbd311bdefd7ce78f8dacbf61a42237a6c73c),
  [`7bb1573ba`](https://github.com/graphile/crystal/commit/7bb1573ba45a4d8b7fa9ad53cdd79686d2641383),
  [`590b6fdf5`](https://github.com/graphile/crystal/commit/590b6fdf5d04a392c4cc9e8bdad83278377c547b),
  [`18addb385`](https://github.com/graphile/crystal/commit/18addb3852525aa91019a36d58fa2fecd8b5b443),
  [`d6102714e`](https://github.com/graphile/crystal/commit/d6102714e4fec35952784c988c1617c789eee0cd),
  [`6ed615e55`](https://github.com/graphile/crystal/commit/6ed615e557b2ab1fb57f1e68c06730a8e3da7175),
  [`b25cc539c`](https://github.com/graphile/crystal/commit/b25cc539c00aeda7a943c37509aaae4dc7812317),
  [`867f33136`](https://github.com/graphile/crystal/commit/867f331365346fc46ed1e0d23c79719846e398f4),
  [`925123497`](https://github.com/graphile/crystal/commit/925123497cf17b5e145ab80f62fa9de768a977ae),
  [`cf535c210`](https://github.com/graphile/crystal/commit/cf535c21078da06c14dd12f30e9b4378da4ded03),
  [`c0e50a1b4`](https://github.com/graphile/crystal/commit/c0e50a1b4f1c95bfcafb5458dce0d5e56852d7d0),
  [`acf99b190`](https://github.com/graphile/crystal/commit/acf99b190954e3c5926e820daed68dfe8eb3ee1f),
  [`4967a197f`](https://github.com/graphile/crystal/commit/4967a197fd2c71ee2a581fe29470ee9f30e74de5),
  [`1908e1ba1`](https://github.com/graphile/crystal/commit/1908e1ba11883a34dac66f985fc20ab160e572b1),
  [`084d80be6`](https://github.com/graphile/crystal/commit/084d80be6e17187c9a9932bcf079e3f460368782),
  [`aa0474755`](https://github.com/graphile/crystal/commit/aa0474755142a758fc58c5c1a30b8c754bc84e7c)]:
  - graphile-build-pg@5.0.0-beta.26
  - grafast@0.1.1-beta.12
  - @dataplan/pg@0.0.1-beta.23
  - grafserv@0.1.1-beta.14
  - graphile-utils@5.0.0-beta.26
  - @dataplan/json@0.0.1-beta.21
  - graphile-build@5.0.0-beta.22

## 5.0.0-beta.26

### Patch Changes

- [#2071](https://github.com/graphile/crystal/pull/2071)
  [`582bd768f`](https://github.com/graphile/crystal/commit/582bd768fec403ce3284f293b85b9fd86e4d3f40)
  Thanks [@benjie](https://github.com/benjie)! - `GrafastExecutionArgs` now
  accepts `resolvedPreset` and `requestContext` directly; passing these through
  additional arguments is now deprecated and support will be removed in a future
  revision. This affects:
  - `grafast()`
  - `execute()`
  - `subscribe()`
  - `hookArgs()`

  `graphile-config` has gained a middleware system which is more powerful than
  it's AsyncHooks system. Old hooks can be emulated through the middleware
  system safely since middleware is a superset of hooks' capabilities.
  `applyHooks` has been renamed to `orderedApply` (because it applies to more
  than just hooks), calling `applyHooks` will still work but is deprecated.

  🚨 `grafast` no longer automatically reads your `graphile.config.ts` or
  similar; you must do that yourself and pass the `resolvedPreset` to grafast
  via the `args`. This is to aid in bundling of grafast since it should not need
  to read from filesystem or dynamically load modules.

  `grafast` no longer outputs performance warning when you set
  `GRAPHILE_ENV=development`.

  🚨 `plugin.grafast.hooks.args` is now `plugin.grafast.middleware.prepareArgs`,
  and the signature has changed - you must be sure to call the `next()` function
  and ctx/resolvedPreset can be extracted directly from `args`:

  ```diff
   const plugin = {
     grafast: {
  -    hooks: {
  +    middleware: {
  -      args({ args, ctx, resolvedPreset }) {
  +      prepareArgs(next, { args }) {
  +        const { requestContext: ctx, resolvedPreset } = args;
           // ...
  +        return next();
         }
       }
     }
   }
  ```

  Many more middleware have been added; use TypeScript's autocomplete to see
  what's available until we have proper documentation for them.

  `plugin.grafserv.hooks.*` are still supported but deprecated; instead use
  middleware `plugin.grafserv.middleware.*` (note that call signatures have
  changed slightly, similar to the diff above):
  - `hooks.init` -> `middleware.setPreset`
  - `hooks.processGraphQLRequestBody` -> `middleware.processGraphQLRequestBody`
  - `hooks.ruruHTMLParts` -> `middleware.ruruHTMLParts`

  A few TypeScript types related to Hooks have been renamed, but their old names
  are still available, just deprecated. They will be removed in a future update:
  - `HookObject` -> `FunctionalityObject`
  - `PluginHook` -> `CallbackOrDescriptor`
  - `PluginHookObject` -> `CallbackDescriptor`
  - `PluginHookCallback` -> `UnwrapCallback`

- Updated dependencies
  [[`582bd768f`](https://github.com/graphile/crystal/commit/582bd768fec403ce3284f293b85b9fd86e4d3f40)]:
  - graphile-build@5.0.0-beta.21
  - graphile-config@0.0.1-beta.9
  - @dataplan/pg@0.0.1-beta.22
  - grafserv@0.1.1-beta.13
  - grafast@0.1.1-beta.11
  - graphile-build-pg@5.0.0-beta.25
  - graphile-utils@5.0.0-beta.25
  - @dataplan/json@0.0.1-beta.20

## 5.0.0-beta.25

### Patch Changes

- Updated dependencies
  [[`3c161f7e1`](https://github.com/graphile/crystal/commit/3c161f7e13375105b1035a7d5d1c0f2b507ca5c7),
  [`a674a9923`](https://github.com/graphile/crystal/commit/a674a9923bc908c9315afa40e0cb256ee0953d16),
  [`b7cfeffd1`](https://github.com/graphile/crystal/commit/b7cfeffd1019d61c713a5054c4f5929960a2a6ab)]:
  - grafast@0.1.1-beta.10
  - @dataplan/json@0.0.1-beta.19
  - @dataplan/pg@0.0.1-beta.21
  - grafserv@0.1.1-beta.12
  - graphile-build@5.0.0-beta.20
  - graphile-build-pg@5.0.0-beta.24
  - graphile-utils@5.0.0-beta.24

## 5.0.0-beta.24

### Patch Changes

- [#2064](https://github.com/graphile/crystal/pull/2064)
  [`437570f97`](https://github.com/graphile/crystal/commit/437570f97e8520afaf3d0d0b514d1f4c31546b76)
  Thanks [@benjie](https://github.com/benjie)! - Fix a bug relating to Global
  Object Identifiers (specifically in update mutations, but probably elsewhere
  too) related to early exit.
- Updated dependencies
  [[`437570f97`](https://github.com/graphile/crystal/commit/437570f97e8520afaf3d0d0b514d1f4c31546b76)]:
  - graphile-build-pg@5.0.0-beta.23
  - grafast@0.1.1-beta.9
  - graphile-utils@5.0.0-beta.23
  - @dataplan/json@0.0.1-beta.18
  - @dataplan/pg@0.0.1-beta.20
  - grafserv@0.1.1-beta.11
  - graphile-build@5.0.0-beta.19

## 5.0.0-beta.23

### Patch Changes

- [#2056](https://github.com/graphile/crystal/pull/2056)
  [`1842af661`](https://github.com/graphile/crystal/commit/1842af661950d5f962b65f6362a45a3b9c8f15e8)
  Thanks [@benjie](https://github.com/benjie)! - Improve exporting of resource
  options (neater export code)

- Updated dependencies
  [[`1842af661`](https://github.com/graphile/crystal/commit/1842af661950d5f962b65f6362a45a3b9c8f15e8),
  [`bd5a908a4`](https://github.com/graphile/crystal/commit/bd5a908a4d04310f90dfb46ad87398ffa993af3b)]:
  - graphile-build-pg@5.0.0-beta.22
  - graphile-build@5.0.0-beta.18
  - grafast@0.1.1-beta.8
  - graphile-utils@5.0.0-beta.22
  - @dataplan/json@0.0.1-beta.17
  - @dataplan/pg@0.0.1-beta.19
  - grafserv@0.1.1-beta.10

## 5.0.0-beta.22

### Patch Changes

- [#2015](https://github.com/graphile/crystal/pull/2015)
  [`5eca6d65a`](https://github.com/graphile/crystal/commit/5eca6d65a816bac3d0ceaa6cafa7df1a79c2be47)
  Thanks [@benjie](https://github.com/benjie)! - Use `inhibitOnNull` when
  decoding a spec ID to prevent it being consumed if invalid (e.g. don't allow
  using a 'Post' node ID to fetch a 'Person' record).

- [#1994](https://github.com/graphile/crystal/pull/1994)
  [`ab08cbf9c`](https://github.com/graphile/crystal/commit/ab08cbf9c504c3cc22495a99a965e7634c18a6a3)
  Thanks [@benjie](https://github.com/benjie)! - Introduce
  `interface SQLable {[$toSQL](): SQL}` to `pg-sql2` and use it to simplify SQL
  fragments in various places.

- [#1978](https://github.com/graphile/crystal/pull/1978)
  [`a287a57c2`](https://github.com/graphile/crystal/commit/a287a57c2765da0fb6a132ea0953f64453210ceb)
  Thanks [@benjie](https://github.com/benjie)! - Breaking: `connection()` step
  now accepts configuration object in place of 2nd argument onwards:

  ```diff
  -return connection($list, nodePlan, cursorPlan);
  +return connection($list, { nodePlan, cursorPlan });
  ```

  Feature: `edgeDataPlan` can be specified as part of this configuration object,
  allowing you to associate edge data with your connection edges:

  ```ts
  return connection($list, {
    edgeDataPlan($item) {
      return object({ item: $item, otherThing: $otherThing });
    },
  });

  // ...

  const plans = {
    FooEdge: {
      otherThing($edge) {
        return $edge.data().get("otherThing");
      },
    },
  };
  ```

  Feature: `ConnectionStep` and `EdgeStep` gain `get()` methods, so
  `*Connection.edges`, `*Connection.nodes`, `*Connection.pageInfo`, `*Edge.node`
  and `*Edge.cursor` no longer need plans to be defined.

- [#2006](https://github.com/graphile/crystal/pull/2006)
  [`7ad35fe4d`](https://github.com/graphile/crystal/commit/7ad35fe4d9b20f6ec82dc95c362390a87e25b42c)
  Thanks [@benjie](https://github.com/benjie)! - When replacing inflectors via
  `plugin.inflection.replace.<inflector_name>` the first argument is the
  previous inflector (or null). Previously this was typed including the
  `this: Inflection` argument which meant to appease TypeScript you needed to do
  `previous.call(this, arg1, arg2)`, but this was never necessary in JS. This is
  now fixed, and you can now issue `previous(arg1, arg2)` from TypeScript
  without error.

- [#2050](https://github.com/graphile/crystal/pull/2050)
  [`272608c13`](https://github.com/graphile/crystal/commit/272608c135e4ef0f76b8b5a9f764494a3f3ad779)
  Thanks [@benjie](https://github.com/benjie)! - Add missing EXPORTABLE (and
  remove excessive EXPORTABLE) to fix schema exports.

- [#1995](https://github.com/graphile/crystal/pull/1995)
  [`e0d69e518`](https://github.com/graphile/crystal/commit/e0d69e518a98c70f9b90f59d243ce33978c1b5a1)
  Thanks [@benjie](https://github.com/benjie)! - Refactoring of unary logic.

- [#2048](https://github.com/graphile/crystal/pull/2048)
  [`db8ceed0f`](https://github.com/graphile/crystal/commit/db8ceed0f17923eb78ff09c9f3f28800a5c7e3b6)
  Thanks [@benjie](https://github.com/benjie)! - Help detect more invalid
  presets and plugins (bad imports) by forbidding keys starting with a capital
  or the key `default`.

- [#2046](https://github.com/graphile/crystal/pull/2046)
  [`966203504`](https://github.com/graphile/crystal/commit/96620350467ab8c65b56adf2f055e19450f8e772)
  Thanks [@benjie](https://github.com/benjie)! - Envelop peer dependency
  upgraded to V5

- [#1973](https://github.com/graphile/crystal/pull/1973)
  [`a0e82b9c5`](https://github.com/graphile/crystal/commit/a0e82b9c5f4e585f1af1e147299cd07944ece6f8)
  Thanks [@benjie](https://github.com/benjie)! - Add 'unary steps' concept to
  codebase and refactor to using new executeV2 execution method which leverages
  them. Backwards compatibility maintained, but users should move to executeV2.

- [#1989](https://github.com/graphile/crystal/pull/1989)
  [`c48d3da7f`](https://github.com/graphile/crystal/commit/c48d3da7fe4fac2562fab5f085d252a0bfb6f0b6)
  Thanks [@benjie](https://github.com/benjie)! - Make it so that more pgSelect
  queries optimize themselves into parent queries via new step.canAddDependency
  helper.

- [#2006](https://github.com/graphile/crystal/pull/2006)
  [`bee0a0a68`](https://github.com/graphile/crystal/commit/bee0a0a68d48816f84b1a7f5ec69bd6069211426)
  Thanks [@benjie](https://github.com/benjie)! - Adopt improved inflection
  typings.

- [#2019](https://github.com/graphile/crystal/pull/2019)
  [`51a94417f`](https://github.com/graphile/crystal/commit/51a94417fb62b54d309be184f4be479bc267c2b7)
  Thanks [@benjie](https://github.com/benjie)! - Now possible to filter by relay
  node identifiers without weird results if you pass an incompatible node id
  (e.g. a 'Post' ID where a 'User' ID was expected) - significantly improves the
  Relay preset.

- [#1988](https://github.com/graphile/crystal/pull/1988)
  [`81d17460c`](https://github.com/graphile/crystal/commit/81d17460ced08608814635779c5cf997c19c101d)
  Thanks [@benjie](https://github.com/benjie)! - Fix issue with record types
  when attributes need to be cast; this previously caused errors with computed
  columns when passed particular arguments.
- Updated dependencies
  [[`357d475f5`](https://github.com/graphile/crystal/commit/357d475f54fecc8c51892e0346d6872b34132430),
  [`30bcd6c12`](https://github.com/graphile/crystal/commit/30bcd6c12e59f878617ea987c35a2f589ce05cb8),
  [`3551725e7`](https://github.com/graphile/crystal/commit/3551725e71c3ed876554e19e5ab2c1dcb0fb1143),
  [`80836471e`](https://github.com/graphile/crystal/commit/80836471e5cedb29dee63bc5002550c4f1713cfd),
  [`b788dd868`](https://github.com/graphile/crystal/commit/b788dd86849e703cc3aa863fd9190c36a087b865),
  [`5eca6d65a`](https://github.com/graphile/crystal/commit/5eca6d65a816bac3d0ceaa6cafa7df1a79c2be47),
  [`a5c20fefb`](https://github.com/graphile/crystal/commit/a5c20fefb571dea6d1187515dc48dd547e9e6204),
  [`1ce08980e`](https://github.com/graphile/crystal/commit/1ce08980e2a52ed9bc81564d248c19648ecd3616),
  [`ab08cbf9c`](https://github.com/graphile/crystal/commit/ab08cbf9c504c3cc22495a99a965e7634c18a6a3),
  [`dff4f2535`](https://github.com/graphile/crystal/commit/dff4f2535ac6ce893089b312fcd5fffcd98573a5),
  [`a287a57c2`](https://github.com/graphile/crystal/commit/a287a57c2765da0fb6a132ea0953f64453210ceb),
  [`45e10950b`](https://github.com/graphile/crystal/commit/45e10950b533f97cdd986e5442e2e160a8e431a2),
  [`2fe56f9a6`](https://github.com/graphile/crystal/commit/2fe56f9a6dac03484ace45c29c2223a65f9ca1db),
  [`fed603d71`](https://github.com/graphile/crystal/commit/fed603d719c02f33e12190f925c9e3b06c581fac),
  [`ed6e0d278`](https://github.com/graphile/crystal/commit/ed6e0d2788217a1c419634837f4208013eaf2923),
  [`86168b740`](https://github.com/graphile/crystal/commit/86168b740510aef17bde7ae21f1d0eebb0c5c9b3),
  [`7ad35fe4d`](https://github.com/graphile/crystal/commit/7ad35fe4d9b20f6ec82dc95c362390a87e25b42c),
  [`e82e4911e`](https://github.com/graphile/crystal/commit/e82e4911e32138df1b90ec0fde555ea963018d21),
  [`94a05064e`](https://github.com/graphile/crystal/commit/94a05064ea05108685ff71174a9f871ab5b4c147),
  [`272608c13`](https://github.com/graphile/crystal/commit/272608c135e4ef0f76b8b5a9f764494a3f3ad779),
  [`42ece5aa6`](https://github.com/graphile/crystal/commit/42ece5aa6ca05345ebc17fb5c7d55df3b79b7612),
  [`e0d69e518`](https://github.com/graphile/crystal/commit/e0d69e518a98c70f9b90f59d243ce33978c1b5a1),
  [`e22cb4dfa`](https://github.com/graphile/crystal/commit/e22cb4dfa94b60d1b99c374e8c28943373bd8496),
  [`db8ceed0f`](https://github.com/graphile/crystal/commit/db8ceed0f17923eb78ff09c9f3f28800a5c7e3b6),
  [`a5a0816bd`](https://github.com/graphile/crystal/commit/a5a0816bddc85a841770202db57457ff13137852),
  [`6699388ec`](https://github.com/graphile/crystal/commit/6699388ec167d35c71220ce5d9113cac578da6cb),
  [`966203504`](https://github.com/graphile/crystal/commit/96620350467ab8c65b56adf2f055e19450f8e772),
  [`c1645b249`](https://github.com/graphile/crystal/commit/c1645b249aae949a548cd916e536ccfb63e5ab35),
  [`ed8bbaa3c`](https://github.com/graphile/crystal/commit/ed8bbaa3cd1563a7601ca8c6b0412633b0ea4ce9),
  [`a0e82b9c5`](https://github.com/graphile/crystal/commit/a0e82b9c5f4e585f1af1e147299cd07944ece6f8),
  [`14e2412ee`](https://github.com/graphile/crystal/commit/14e2412ee368e8d53abf6774c7f0069f32d4e8a3),
  [`c48d3da7f`](https://github.com/graphile/crystal/commit/c48d3da7fe4fac2562fab5f085d252a0bfb6f0b6),
  [`57ab0e1e7`](https://github.com/graphile/crystal/commit/57ab0e1e72c01213b21d3efc539cd655d83d993a),
  [`8442242e4`](https://github.com/graphile/crystal/commit/8442242e43cac7d89ca0c413cf42c9fabf6f247f),
  [`bee0a0a68`](https://github.com/graphile/crystal/commit/bee0a0a68d48816f84b1a7f5ec69bd6069211426),
  [`51a94417f`](https://github.com/graphile/crystal/commit/51a94417fb62b54d309be184f4be479bc267c2b7),
  [`64ce7b765`](https://github.com/graphile/crystal/commit/64ce7b7650530251aec38a51089da66f914c19b4),
  [`cba842357`](https://github.com/graphile/crystal/commit/cba84235786acbd77ade53bae7a3fba4a9be1eb7),
  [`2fa77d0f2`](https://github.com/graphile/crystal/commit/2fa77d0f237cdb98d3dafb6b5e4083a2c6c38673),
  [`81d17460c`](https://github.com/graphile/crystal/commit/81d17460ced08608814635779c5cf997c19c101d)]:
  - @dataplan/json@0.0.1-beta.16
  - @dataplan/pg@0.0.1-beta.18
  - grafast@0.1.1-beta.7
  - tamedevil@0.0.0-beta.7
  - graphile-build-pg@5.0.0-beta.21
  - pg-sql2@5.0.0-beta.6
  - graphile-build@5.0.0-beta.17
  - graphile-utils@5.0.0-beta.21
  - graphile-config@0.0.1-beta.8
  - grafserv@0.1.1-beta.9

## 5.0.0-beta.21

### Patch Changes

- [#1955](https://github.com/graphile/crystal/pull/1955)
  [`6c6be29f1`](https://github.com/graphile/crystal/commit/6c6be29f12b24782c926b2bc62ed2ede09ac05de)
  Thanks [@benjie](https://github.com/benjie)! - Steps are now prevented from
  calling other steps' lifecycle methods. GRAPHILE_ENV is actively encouraged,
  and falls back to NODE_ENV.

- [#1944](https://github.com/graphile/crystal/pull/1944)
  [`6c80c44b7`](https://github.com/graphile/crystal/commit/6c80c44b76a5eb30cc2b1555ba81a4b6236f4300)
  Thanks [@benjie](https://github.com/benjie)! - Fix accidental double-encoding
  of values on their way to postgres.

- [#1949](https://github.com/graphile/crystal/pull/1949)
  [`179d25b09`](https://github.com/graphile/crystal/commit/179d25b09bb3272eeef564067b8e512d8de0112f)
  Thanks [@benjie](https://github.com/benjie)! - Add support for registering
  PgCodecs via plugins, add support for ltree type, improve error messages, no
  longer need to set a gather namespace to use cache/state.

- [#1958](https://github.com/graphile/crystal/pull/1958)
  [`8315e8d01`](https://github.com/graphile/crystal/commit/8315e8d01c118cebc4ebbc53a2f264b958b252ad)
  Thanks [@benjie](https://github.com/benjie)! - EXPORTABLE now accepts a third
  argument, `nameHint`, which is used to hint what variable name to use for the
  given value. Used this in `graphile-export` along with some fixes and
  optimizations to improve the exports further.

- [#1946](https://github.com/graphile/crystal/pull/1946)
  [`9d53dde72`](https://github.com/graphile/crystal/commit/9d53dde726b7304962e921b88a159649e49156e5)
  Thanks [@benjie](https://github.com/benjie)! - Exporting a schema now performs
  ESLint 'no-use-before-define' check to catch even more invalid export
  conditions. Fix `registerNodeIdCodec` calls caught by this.
- Updated dependencies
  [[`9f85c614d`](https://github.com/graphile/crystal/commit/9f85c614d48dc745c5fed15333dbb75af7fddc88),
  [`6c6be29f1`](https://github.com/graphile/crystal/commit/6c6be29f12b24782c926b2bc62ed2ede09ac05de),
  [`6c80c44b7`](https://github.com/graphile/crystal/commit/6c80c44b76a5eb30cc2b1555ba81a4b6236f4300),
  [`179d25b09`](https://github.com/graphile/crystal/commit/179d25b09bb3272eeef564067b8e512d8de0112f),
  [`8315e8d01`](https://github.com/graphile/crystal/commit/8315e8d01c118cebc4ebbc53a2f264b958b252ad),
  [`9d53dde72`](https://github.com/graphile/crystal/commit/9d53dde726b7304962e921b88a159649e49156e5)]:
  - @dataplan/pg@0.0.1-beta.17
  - grafast@0.1.1-beta.6
  - graphile-build-pg@5.0.0-beta.20
  - graphile-build@5.0.0-beta.16
  - graphile-utils@5.0.0-beta.20
  - tamedevil@0.0.0-beta.6
  - @dataplan/json@0.0.1-beta.15
  - grafserv@0.1.1-beta.8

## 5.0.0-beta.20

### Patch Changes

- [#1927](https://github.com/graphile/crystal/pull/1927)
  [`00d32d887`](https://github.com/graphile/crystal/commit/00d32d887a6ae01374a4fda1babab7c8f14832c0)
  Thanks [@benjie](https://github.com/benjie)! - Excludes table constraints on
  tables from extensions if configured to not include extensions.

- [#1927](https://github.com/graphile/crystal/pull/1927)
  [`c62eee10b`](https://github.com/graphile/crystal/commit/c62eee10b445f9455bf2a0524ad2b828bdf4ffa6)
  Thanks [@benjie](https://github.com/benjie)! - Add pg_am to pg-introspection
  to enable determining index access method

- [#1934](https://github.com/graphile/crystal/pull/1934)
  [`9ac0ddc01`](https://github.com/graphile/crystal/commit/9ac0ddc014bfceb60b4b5641d6e8db605cc6a79b)
  Thanks [@benjie](https://github.com/benjie)! - Automatically detect when a
  `graphile-export` export is invalid, and throw an error indicating which
  method needs to have `EXPORTABLE` added around it.

- [#1931](https://github.com/graphile/crystal/pull/1931)
  [`941e28003`](https://github.com/graphile/crystal/commit/941e280038a735014a9fe4e24fc534a197fac0f2)
  Thanks [@benjie](https://github.com/benjie)! - Add support for deprecated
  arguments to Ruru.

- [#1935](https://github.com/graphile/crystal/pull/1935)
  [`8ea67f891`](https://github.com/graphile/crystal/commit/8ea67f8910693edaf70daa9952e35d8396166f38)
  Thanks [@benjie](https://github.com/benjie)! - Fix lots of things related to
  exporting a schema with `graphile-export`.

- [#1931](https://github.com/graphile/crystal/pull/1931)
  [`068be2f51`](https://github.com/graphile/crystal/commit/068be2f51d7a9c17311f26c6c9451985397c9e1f)
  Thanks [@benjie](https://github.com/benjie)! - Fix issue typing into Ruru
  explorer plugin - characters no longer overwritten.

- [#1929](https://github.com/graphile/crystal/pull/1929)
  [`7587ca9e0`](https://github.com/graphile/crystal/commit/7587ca9e0f2bb93d0b22d1e2979d7b7912363600)
  Thanks [@benjie](https://github.com/benjie)! - PgLazyJWTPreset: return 401
  error when validation of JWT fails.

- [#1935](https://github.com/graphile/crystal/pull/1935)
  [`e20e66ed7`](https://github.com/graphile/crystal/commit/e20e66ed71b499ee5bbf05105f981809fd302212)
  Thanks [@benjie](https://github.com/benjie)! - Make even more of the schema
  exportable, including handling scalars with no parseLiteral definition.

- [#1931](https://github.com/graphile/crystal/pull/1931)
  [`ec3112c7b`](https://github.com/graphile/crystal/commit/ec3112c7b58d142b4b1d86cbb7de4ca80bbfda00)
  Thanks [@benjie](https://github.com/benjie)! - Add support for deprecating
  arguments to makeExtendSchemaPlugin

- Updated dependencies
  [[`49fd8afed`](https://github.com/graphile/crystal/commit/49fd8afed1afe573ea76a2a7a821dfa5d6288e2d),
  [`63dd7ea99`](https://github.com/graphile/crystal/commit/63dd7ea992d30ad711dd85a73a127484a0e35479),
  [`d801c9778`](https://github.com/graphile/crystal/commit/d801c9778a86d61e060896460af9fe62a733534a),
  [`c21252541`](https://github.com/graphile/crystal/commit/c212525410cb2d97a808964ad727d0a68dd15f8b),
  [`3a2ea80ee`](https://github.com/graphile/crystal/commit/3a2ea80ee470b2aef91366727d7d60a0c65067f5),
  [`ef44c29b2`](https://github.com/graphile/crystal/commit/ef44c29b24a1ad5a042ae1536a4546dd64b17195),
  [`8ea67f891`](https://github.com/graphile/crystal/commit/8ea67f8910693edaf70daa9952e35d8396166f38),
  [`5de3e86eb`](https://github.com/graphile/crystal/commit/5de3e86eba1ddfe5e07732d0325c63e5d72d4b5b),
  [`e20e66ed7`](https://github.com/graphile/crystal/commit/e20e66ed71b499ee5bbf05105f981809fd302212),
  [`ec3112c7b`](https://github.com/graphile/crystal/commit/ec3112c7b58d142b4b1d86cbb7de4ca80bbfda00)]:
  - tamedevil@0.0.0-beta.5
  - grafast@0.1.1-beta.5
  - grafserv@0.1.1-beta.7
  - graphile-build-pg@5.0.0-beta.19
  - graphile-build@5.0.0-beta.15
  - graphile-utils@5.0.0-beta.19
  - @dataplan/json@0.0.1-beta.14
  - @dataplan/pg@0.0.1-beta.16
  - pg-sql2@5.0.0-beta.5
  - graphile-config@0.0.1-beta.7

## 5.0.0-beta.19

### Patch Changes

- [#1895](https://github.com/graphile/crystal/pull/1895)
  [`555a2be03`](https://github.com/graphile/crystal/commit/555a2be037f49bd599abbaafe6e5d5ab190c96d6)
  Thanks [@enisdenjo](https://github.com/enisdenjo)! - Fix issue with aggregates
  for polymorphic connections.

- [#1917](https://github.com/graphile/crystal/pull/1917)
  [`886833e2e`](https://github.com/graphile/crystal/commit/886833e2e319f23d905d7184ca88fca701b94044)
  Thanks [@benjie](https://github.com/benjie)! - Add `polymorphicBranch` step to
  core to help users deal with simple polymorphic use cases.

- [#1904](https://github.com/graphile/crystal/pull/1904)
  [`5b2db0c75`](https://github.com/graphile/crystal/commit/5b2db0c7586182523015f8f79fa4d43f98679c1e)
  Thanks [@benjie](https://github.com/benjie)! - Add pgRefDetails to scope for
  some ref-generated fields, to enable plugins to hook them.

- [#1920](https://github.com/graphile/crystal/pull/1920)
  [`635af159f`](https://github.com/graphile/crystal/commit/635af159fd412171030dbaee3a82b661c516a9f8)
  Thanks [@benjie](https://github.com/benjie)! - Add ability to set (and infer)
  scopes to makeExtendSchemaPlugin

- [#1905](https://github.com/graphile/crystal/pull/1905)
  [`184773382`](https://github.com/graphile/crystal/commit/184773382f074a3b5339e4cfabec55173cd4f1e1)
  Thanks [@benjie](https://github.com/benjie)! - Enable specifying the
  polymorphic subtype a function returns via `@returnType MyType` smart tag.

- [#1901](https://github.com/graphile/crystal/pull/1901)
  [`f97d7976a`](https://github.com/graphile/crystal/commit/f97d7976a683a1e2cb0fed1ce0e30aeff8cc1886)
  Thanks [@benjie](https://github.com/benjie)! - Loosens step assertion from
  Query type so it can be served from `constant(true)`.
- Updated dependencies
  [[`555a2be03`](https://github.com/graphile/crystal/commit/555a2be037f49bd599abbaafe6e5d5ab190c96d6),
  [`1b6c2f636`](https://github.com/graphile/crystal/commit/1b6c2f6360a316a8dc550c60e28c61deea538f19),
  [`de7add402`](https://github.com/graphile/crystal/commit/de7add402bd4a45c8782fce69bf210635360cbe8),
  [`a2176ea32`](https://github.com/graphile/crystal/commit/a2176ea324db0801249661b30e9c9d314c6fb159),
  [`886833e2e`](https://github.com/graphile/crystal/commit/886833e2e319f23d905d7184ca88fca701b94044),
  [`5b2db0c75`](https://github.com/graphile/crystal/commit/5b2db0c7586182523015f8f79fa4d43f98679c1e),
  [`635af159f`](https://github.com/graphile/crystal/commit/635af159fd412171030dbaee3a82b661c516a9f8),
  [`184773382`](https://github.com/graphile/crystal/commit/184773382f074a3b5339e4cfabec55173cd4f1e1),
  [`f97d7976a`](https://github.com/graphile/crystal/commit/f97d7976a683a1e2cb0fed1ce0e30aeff8cc1886)]:
  - @dataplan/pg@0.0.1-beta.15
  - tamedevil@0.0.0-beta.4
  - grafserv@0.1.1-beta.6
  - graphile-utils@5.0.0-beta.18
  - grafast@0.1.1-beta.4
  - graphile-build-pg@5.0.0-beta.18
  - graphile-build@5.0.0-beta.14
  - @dataplan/json@0.0.1-beta.13

## 5.0.0-beta.18

### Patch Changes

- [#1892](https://github.com/graphile/crystal/pull/1892)
  [`0df5511ac`](https://github.com/graphile/crystal/commit/0df5511ac8b79ea34f8d12ebf8feeb421f8fe971)
  Thanks [@benjie](https://github.com/benjie)! - Fix plugin ordering bug that
  ignored before/after when there was no provider; this now means
  PgSmartTagsPlugin is correctly loaded before PgFakeConstraintPlugin, fixing
  the `postgraphile.tags.json5` file.

- [#1894](https://github.com/graphile/crystal/pull/1894)
  [`7851d89ab`](https://github.com/graphile/crystal/commit/7851d89ab4216b0252583f0068a69900fa2ddc88)
  Thanks [@benjie](https://github.com/benjie)! - Fix logic around RBAC
  permissions for tables and sequences.

- Updated dependencies
  [[`0df5511ac`](https://github.com/graphile/crystal/commit/0df5511ac8b79ea34f8d12ebf8feeb421f8fe971)]:
  - graphile-config@0.0.1-beta.6
  - @dataplan/pg@0.0.1-beta.14
  - grafast@0.1.1-beta.3
  - grafserv@0.1.1-beta.5
  - graphile-build@5.0.0-beta.13
  - graphile-build-pg@5.0.0-beta.17
  - graphile-utils@5.0.0-beta.17
  - @dataplan/json@0.0.1-beta.12

## 5.0.0-beta.17

### Patch Changes

- [#1884](https://github.com/graphile/crystal/pull/1884)
  [`bce0636d4`](https://github.com/graphile/crystal/commit/bce0636d424476664672166193a181c83476423a)
  Thanks [@benjie](https://github.com/benjie)! - Fixes multiple pgServices codec
  name conflicts by prepending the service name if it's not 'main'.

- [#1867](https://github.com/graphile/crystal/pull/1867)
  [`004889258`](https://github.com/graphile/crystal/commit/004889258e22a19ffe9a641f57e4ddd5299db9bf)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug in CLI parser where
  omitting `--watch` would force `watch: false` even if config sets
  `watch: true`.

- [#1817](https://github.com/graphile/crystal/pull/1817)
  [`f305c3278`](https://github.com/graphile/crystal/commit/f305c327848eb7baef46c5384a7cc5af6f79db8d)
  Thanks [@benjie](https://github.com/benjie)! - Add support for limiting
  polymorphic plans (only some of them, specifically `pgUnionAll()` right now)
  to limit the types of their results; exposed via an experimental 'only'
  argument on fields, for example
  `allApplications(only: [GcpApplication, AwsApplication])` would limit the type
  of applications returned to only be the two specified.

- [#1885](https://github.com/graphile/crystal/pull/1885)
  [`9e1df08b7`](https://github.com/graphile/crystal/commit/9e1df08b702ae32870a8f1324bab37f447cba868)
  Thanks [@benjie](https://github.com/benjie)! - Fix `orderBy:null` regression

- [#1878](https://github.com/graphile/crystal/pull/1878)
  [`e04238c0a`](https://github.com/graphile/crystal/commit/e04238c0aee46cc86ba61d6461b6636c2f9d1183)
  Thanks [@benjie](https://github.com/benjie)! - Add emulation for
  `--simple-subscriptions` to V4 preset.

- [#1884](https://github.com/graphile/crystal/pull/1884)
  [`c66c3527c`](https://github.com/graphile/crystal/commit/c66c3527ce2bb38afa37242ecb5a22247efd6db9)
  Thanks [@benjie](https://github.com/benjie)! - List codecs can now have names.

- Updated dependencies
  [[`3fdc2bce4`](https://github.com/graphile/crystal/commit/3fdc2bce42418773f808c5b8309dfb361cd95ce9),
  [`aeef362b5`](https://github.com/graphile/crystal/commit/aeef362b5744816f01e4a6f714bbd77f92332bc5),
  [`8a76db07f`](https://github.com/graphile/crystal/commit/8a76db07f4c110cecc6225504f9a05ccbcbc7b92),
  [`bce0636d4`](https://github.com/graphile/crystal/commit/bce0636d424476664672166193a181c83476423a),
  [`f305c3278`](https://github.com/graphile/crystal/commit/f305c327848eb7baef46c5384a7cc5af6f79db8d),
  [`3b558e0c1`](https://github.com/graphile/crystal/commit/3b558e0c110dd49e5d51e49a5ad6463a9ed68ecb),
  [`2ae8d33aa`](https://github.com/graphile/crystal/commit/2ae8d33aa83955649dcd6e7489604b059ed2daf4),
  [`9e1df08b7`](https://github.com/graphile/crystal/commit/9e1df08b702ae32870a8f1324bab37f447cba868),
  [`8a0cdb95f`](https://github.com/graphile/crystal/commit/8a0cdb95f200b28b0ea1ab5caa12b23dce5f374f),
  [`dbd91fdd8`](https://github.com/graphile/crystal/commit/dbd91fdd836f041b6e2ff9d358c6a6f521f43914),
  [`995e25035`](https://github.com/graphile/crystal/commit/995e250352217fdf8f036b8ed6cad3fab520817f),
  [`f1d5ad18e`](https://github.com/graphile/crystal/commit/f1d5ad18e1cd0d59b9e74f619ec6b0de57f07b17),
  [`c66c3527c`](https://github.com/graphile/crystal/commit/c66c3527ce2bb38afa37242ecb5a22247efd6db9),
  [`f66cc40b3`](https://github.com/graphile/crystal/commit/f66cc40b3bc5bf2e7f92fe5a6bd5638e2a51ac2b),
  [`f18635a5c`](https://github.com/graphile/crystal/commit/f18635a5cf55845c9534d82bb483e5fbb9ed179e),
  [`1c9f1c0ed`](https://github.com/graphile/crystal/commit/1c9f1c0edf4e621a5b6345d3a41527a18143c6ae),
  [`9fb5cc06e`](https://github.com/graphile/crystal/commit/9fb5cc06ee52165378392969172e6ee8128833f6)]:
  - grafast@0.1.1-beta.2
  - graphile-utils@5.0.0-beta.16
  - graphile-build-pg@5.0.0-beta.16
  - @dataplan/pg@0.0.1-beta.13
  - graphile-build@5.0.0-beta.12
  - graphile-config@0.0.1-beta.5
  - grafserv@0.1.1-beta.4
  - @dataplan/json@0.0.1-beta.11

## 5.0.0-beta.16

### Patch Changes

- [#1834](https://github.com/graphile/crystal/pull/1834)
  [`2e7fc6449`](https://github.com/graphile/crystal/commit/2e7fc6449c2d08c44c32985811bb2e233a04056b)
  Thanks [@benjie](https://github.com/benjie)! - Fix issue with watch mode where
  schema omits database resources in some situations.
- Updated dependencies
  [[`9696a1b08`](https://github.com/graphile/crystal/commit/9696a1b0885442f44e3a6ca6a4909ec96a445884),
  [`49fcb0d58`](https://github.com/graphile/crystal/commit/49fcb0d585b31b291c9072c339d6f5b550eefc9f),
  [`2e7fc6449`](https://github.com/graphile/crystal/commit/2e7fc6449c2d08c44c32985811bb2e233a04056b),
  [`7aef73319`](https://github.com/graphile/crystal/commit/7aef73319a8a147c700727be62427e1eefdefbf8)]:
  - grafserv@0.1.1-beta.3
  - grafast@0.1.1-beta.1
  - graphile-build-pg@5.0.0-beta.15
  - graphile-config@0.0.1-beta.4
  - @dataplan/pg@0.0.1-beta.12
  - @dataplan/json@0.0.1-beta.10
  - graphile-build@5.0.0-beta.11
  - graphile-utils@5.0.0-beta.15

## 5.0.0-beta.15

### Patch Changes

- [#1799](https://github.com/graphile/crystal/pull/1799)
  [`3dd5d86d6`](https://github.com/graphile/crystal/commit/3dd5d86d6c1ea7ba106c08e8a315ec47ed6cfa2d)
  Thanks [@jvandermey](https://github.com/jvandermey)! - Can now pass onEdit
  callbacks through the Ruru config via the plugin system; e.g. to update the
  URL search params with the current editor state.

- [#1801](https://github.com/graphile/crystal/pull/1801)
  [`2d447a6b4`](https://github.com/graphile/crystal/commit/2d447a6b45d7db2813bd957f412cd959e2185759)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug where the owner of a
  database object wasn't seen as having any privileges.
- Updated dependencies
  [[`2d447a6b4`](https://github.com/graphile/crystal/commit/2d447a6b45d7db2813bd957f412cd959e2185759)]:
  - graphile-build-pg@5.0.0-beta.14
  - graphile-utils@5.0.0-beta.14
  - grafserv@0.1.1-beta.2
  - @dataplan/pg@0.0.1-beta.11

## 5.0.0-beta.14

### Patch Changes

- [#1796](https://github.com/graphile/crystal/pull/1796)
  [`ebb0b817e`](https://github.com/graphile/crystal/commit/ebb0b817e3efe210445d3f3396ff4bc53ebab3e7)
  Thanks [@benjie](https://github.com/benjie)! - Can now set initial query and
  variables in Ruru via the plugin system; e.g. to set query/variables based on
  query string.

- [#1797](https://github.com/graphile/crystal/pull/1797)
  [`26e0bc726`](https://github.com/graphile/crystal/commit/26e0bc72653cd8dcef4b6cfb3c76876a5e620a12)
  Thanks [@benjie](https://github.com/benjie)! - Fix that smart tags were not
  copied onto enum codecs.

- Updated dependencies
  [[`781a89758`](https://github.com/graphile/crystal/commit/781a89758fff2712f0080d8fafb4048da189b782),
  [`a38e650d6`](https://github.com/graphile/crystal/commit/a38e650d67d6c7ff0cf5b853377622090ede3a50),
  [`26e0bc726`](https://github.com/graphile/crystal/commit/26e0bc72653cd8dcef4b6cfb3c76876a5e620a12)]:
  - grafserv@0.1.1-beta.1
  - graphile-build-pg@5.0.0-beta.13
  - @dataplan/pg@0.0.1-beta.11
  - graphile-utils@5.0.0-beta.13

## 5.0.0-beta.13

### Patch Changes

- Updated dependencies
  [[`2805edc68`](https://github.com/graphile/crystal/commit/2805edc68b90546bf71ffd293af4d87a79345825)]:
  - pg-sql2@5.0.0-beta.4
  - @dataplan/pg@0.0.1-beta.10
  - grafast@0.1.1-beta.0
  - graphile-build-pg@5.0.0-beta.12
  - graphile-utils@5.0.0-beta.12

## 5.0.0-beta.12

### Patch Changes

- [#1779](https://github.com/graphile/crystal/pull/1779)
  [`4a4d26d87`](https://github.com/graphile/crystal/commit/4a4d26d87ce74589429b8ca5126a7bfdf30351b8)
  Thanks [@benjie](https://github.com/benjie)! - Fix a polymorphic planning
  issue.

- [#1778](https://github.com/graphile/crystal/pull/1778)
  [`b2bce88da`](https://github.com/graphile/crystal/commit/b2bce88da26c7a8965468be16fc2d935eadd3434)
  Thanks [@benjie](https://github.com/benjie)! - Enable source maps in modules
  where it was disabled.

- [#1780](https://github.com/graphile/crystal/pull/1780)
  [`861a8a306`](https://github.com/graphile/crystal/commit/861a8a306ef42a821da19e77903ddd7e8130bfb3)
  Thanks [@benjie](https://github.com/benjie)! - Fix an issue with side effect
  plans and polymorphism

- [#1770](https://github.com/graphile/crystal/pull/1770)
  [`9a84bc6dd`](https://github.com/graphile/crystal/commit/9a84bc6dd5b33c1919f75f867df1f61c78686695)
  Thanks [@benjie](https://github.com/benjie)! - Fix issues around enum tables:
  indicate when an enum table codec replaces a regular attribute codec, expose
  helpers for working with enum tables, and don't exclude enum table references
  when using the Relay preset.

- [#1774](https://github.com/graphile/crystal/pull/1774)
  [`7d55d2c34`](https://github.com/graphile/crystal/commit/7d55d2c343880d7e665f9743f6ae7e39343c22cc)
  Thanks [@benjie](https://github.com/benjie)! - Add
  `preset.gather.pgIdentifiers` setting (values: 'qualified' or 'unqualified');
  if set to 'unqualified' then we will not add the schema name to table or
  function identifiers - it's up to you to ensure they're present in the
  `search_path` (which you can set via `pgSettings` on a per-request basis).
- Updated dependencies
  [[`eeccfd675`](https://github.com/graphile/crystal/commit/eeccfd67585a79330197886fdc98335562e08c0a),
  [`4a4d26d87`](https://github.com/graphile/crystal/commit/4a4d26d87ce74589429b8ca5126a7bfdf30351b8),
  [`b2bce88da`](https://github.com/graphile/crystal/commit/b2bce88da26c7a8965468be16fc2d935eadd3434),
  [`861a8a306`](https://github.com/graphile/crystal/commit/861a8a306ef42a821da19e77903ddd7e8130bfb3),
  [`9a84bc6dd`](https://github.com/graphile/crystal/commit/9a84bc6dd5b33c1919f75f867df1f61c78686695),
  [`b728d7fb9`](https://github.com/graphile/crystal/commit/b728d7fb91eb29fbb21d955af5fd9cb4278f6222),
  [`264158f03`](https://github.com/graphile/crystal/commit/264158f034e7b6ebc1a9a94d92b7e4fb746c5fac),
  [`2d31f058b`](https://github.com/graphile/crystal/commit/2d31f058b34d3f5ef11699582b9a4960a4ebc471),
  [`7d55d2c34`](https://github.com/graphile/crystal/commit/7d55d2c343880d7e665f9743f6ae7e39343c22cc)]:
  - graphile-utils@5.0.0-beta.11
  - grafast@0.1.1-beta.0
  - @dataplan/json@0.0.1-beta.9
  - @dataplan/pg@0.0.1-beta.9
  - graphile-build-pg@5.0.0-beta.11
  - graphile-build@5.0.0-beta.10
  - grafserv@0.1.1-beta.0

## 5.0.0-beta.11

### Patch Changes

- [#514](https://github.com/graphile/crystal-pre-merge/pull/514)
  [`c9848f693`](https://github.com/graphile/crystal-pre-merge/commit/c9848f6936a5abd7740c0638bfb458fb5551f03b)
  Thanks [@benjie](https://github.com/benjie)! - Update package.json repository
  information

- Updated dependencies
  [[`c9848f693`](https://github.com/graphile/crystal-pre-merge/commit/c9848f6936a5abd7740c0638bfb458fb5551f03b),
  [`ede1092fe`](https://github.com/graphile/crystal-pre-merge/commit/ede1092fe197719b6fa786f4cfa75f6a1f4c56c1),
  [`566983fbd`](https://github.com/graphile/crystal-pre-merge/commit/566983fbd99c4b2df8c4ebd6260521670a2b7dfc),
  [`409bf6071`](https://github.com/graphile/crystal-pre-merge/commit/409bf607180d4d8faec658c803e5ec4d1a00c451)]:
  - graphile-build-pg@5.0.0-beta.10
  - graphile-build@5.0.0-beta.9
  - graphile-utils@5.0.0-beta.10
  - @dataplan/json@0.0.1-beta.8
  - graphile-config@0.0.1-beta.3
  - @dataplan/pg@0.0.1-beta.8
  - grafserv@0.0.1-beta.9
  - grafast@0.0.1-beta.8
  - tamedevil@0.0.0-beta.3
  - pg-sql2@5.0.0-beta.3
  - @graphile/lru@5.0.0-beta.3

## 5.0.0-beta.10

### Patch Changes

- Updated dependencies []:
  - grafserv@0.0.1-beta.8
  - graphile-build-pg@5.0.0-beta.9
  - @dataplan/pg@0.0.1-beta.7
  - graphile-utils@5.0.0-beta.9

## 5.0.0-beta.9

### Patch Changes

- Updated dependencies
  [[`3700e204f`](https://github.com/benjie/crystal/commit/3700e204f430db182c92ca7abc82017c81fa1f9b)]:
  - grafast@0.0.1-beta.7
  - @dataplan/json@0.0.1-beta.7
  - @dataplan/pg@0.0.1-beta.7
  - grafserv@0.0.1-beta.7
  - graphile-build@5.0.0-beta.8
  - graphile-build-pg@5.0.0-beta.9
  - graphile-utils@5.0.0-beta.9

## 5.0.0-beta.8

### Patch Changes

- [#496](https://github.com/benjie/crystal/pull/496)
  [`ac092e021`](https://github.com/benjie/crystal/commit/ac092e0217d1385967dcdf39c9c1a390ebf6add8)
  Thanks [@benjie](https://github.com/benjie)! - PostGraphile no longer exports
  `GraphileBuild` nor `GraphileConfig` - these are global namespaces.

- [#496](https://github.com/benjie/crystal/pull/496)
  [`c9bfd9892`](https://github.com/benjie/crystal/commit/c9bfd989247f9433fb5b18c5175c9d8d64cd21a1)
  Thanks [@benjie](https://github.com/benjie)! - Update dependencies (sometimes
  through major versions).

- Updated dependencies
  [[`c9bfd9892`](https://github.com/benjie/crystal/commit/c9bfd989247f9433fb5b18c5175c9d8d64cd21a1),
  [`e613b476d`](https://github.com/benjie/crystal/commit/e613b476d6ee867d1f7509c895dabee40e7f9a31)]:
  - graphile-build-pg@5.0.0-beta.8
  - graphile-build@5.0.0-beta.7
  - graphile-utils@5.0.0-beta.8
  - @dataplan/json@0.0.1-beta.6
  - graphile-config@0.0.1-beta.2
  - @dataplan/pg@0.0.1-beta.6
  - grafserv@0.0.1-beta.6
  - grafast@0.0.1-beta.6
  - tamedevil@0.0.0-beta.2
  - pg-sql2@5.0.0-beta.2
  - @graphile/lru@5.0.0-beta.2

## 5.0.0-beta.7

### Patch Changes

- [#488](https://github.com/benjie/crystal/pull/488)
  [`e916b7412`](https://github.com/benjie/crystal/commit/e916b7412fc1fbbcb1578dbe07684189c2a720ad)
  Thanks [@benjie](https://github.com/benjie)! - Fix issues with polymorphism
  when interacting with nodeIds, particularly in mutations and SQL functions.
- Updated dependencies
  [[`95e902f54`](https://github.com/benjie/crystal/commit/95e902f5403c16895e874692f7650293d77590dd),
  [`53186213a`](https://github.com/benjie/crystal/commit/53186213ade962f4b66cb0d5ea8b57b5ce7ea85f),
  [`e916b7412`](https://github.com/benjie/crystal/commit/e916b7412fc1fbbcb1578dbe07684189c2a720ad),
  [`73f1b5218`](https://github.com/benjie/crystal/commit/73f1b52187b2e009d502afa1db8a4e8f702e2958),
  [`109c8ec67`](https://github.com/benjie/crystal/commit/109c8ec6784dc74f4c4c4c43cc61516cc12401c8)]:
  - @dataplan/pg@0.0.1-beta.5
  - grafast@0.0.1-beta.5
  - graphile-build-pg@5.0.0-beta.7
  - graphile-build@5.0.0-beta.6
  - grafserv@0.0.1-beta.5
  - @dataplan/json@0.0.1-beta.5
  - graphile-utils@5.0.0-beta.7

## 5.0.0-beta.6

### Patch Changes

- [#462](https://github.com/benjie/crystal/pull/462)
  [`53f0488b1`](https://github.com/benjie/crystal/commit/53f0488b1c060fe9f5dfcd67ad5c0bd932a4b7aa)
  Thanks [@benjie](https://github.com/benjie)! - Allow 'null' to be passed to
  `withPgClient`/`withPgClientTransaction`

- [#460](https://github.com/benjie/crystal/pull/460)
  [`07883a1a5`](https://github.com/benjie/crystal/commit/07883a1a5eac63bdc0541d6a2b562fc97342c439)
  Thanks [@benjie](https://github.com/benjie)! - Fix makeExtendSchemaPlugin: now
  calls callback in 'init' phase, so `Build` type is used (rather than
  `Partial<Build>`) and other types/handlers/etc should already be registered.

- [#463](https://github.com/benjie/crystal/pull/463)
  [`22fa6230a`](https://github.com/benjie/crystal/commit/22fa6230aa7c7271e5360e619ec9e1f52c6ea49c)
  Thanks [@benjie](https://github.com/benjie)! - Add experimental support for h3
  server to grafserv.

- [#459](https://github.com/benjie/crystal/pull/459)
  [`d17dd1cd4`](https://github.com/benjie/crystal/commit/d17dd1cd47d6cb125fbc84c38a8c004857e1bdd2)
  Thanks [@benjie](https://github.com/benjie)! - Disable mutations for
  `@interface mode:relational` tables. (They shouldn't have been enabled, and
  they don't work yet.)

- [#464](https://github.com/benjie/crystal/pull/464)
  [`00d026409`](https://github.com/benjie/crystal/commit/00d0264090f90914eac881b34918fa3370782adc)
  Thanks [@benjie](https://github.com/benjie)! - `@dataplan/pg/adaptors/pg` now
  adds `rawClient` property which is the underlying Postgres client for use with
  `pgTyped`, `zapatos`, and other libraries that can use a raw postgres client.
  This is exposed via `NodePostgresPgClient` interface which is a subtype of
  `PgClient`.
- Updated dependencies
  [[`53f0488b1`](https://github.com/benjie/crystal/commit/53f0488b1c060fe9f5dfcd67ad5c0bd932a4b7aa),
  [`f9cc88dc4`](https://github.com/benjie/crystal/commit/f9cc88dc442d371aee154a28d4e63c6da39f6b2e),
  [`07883a1a5`](https://github.com/benjie/crystal/commit/07883a1a5eac63bdc0541d6a2b562fc97342c439),
  [`22fa6230a`](https://github.com/benjie/crystal/commit/22fa6230aa7c7271e5360e619ec9e1f52c6ea49c),
  [`d17dd1cd4`](https://github.com/benjie/crystal/commit/d17dd1cd47d6cb125fbc84c38a8c004857e1bdd2),
  [`fa8cfcf9b`](https://github.com/benjie/crystal/commit/fa8cfcf9b4ce0c3e12511f3f6392051924a719e5),
  [`00d026409`](https://github.com/benjie/crystal/commit/00d0264090f90914eac881b34918fa3370782adc)]:
  - @dataplan/pg@0.0.1-beta.4
  - grafast@0.0.1-beta.4
  - graphile-utils@5.0.0-beta.6
  - grafserv@0.0.1-beta.4
  - graphile-build-pg@5.0.0-beta.6
  - @dataplan/json@0.0.1-beta.4
  - graphile-build@5.0.0-beta.5

## 5.0.0-beta.5

### Patch Changes

- Updated dependencies
  [[`22ecd1e5d`](https://github.com/benjie/crystal/commit/22ecd1e5de1dcd094be3085cba56b705446413f9)]:
  - graphile-build-pg@5.0.0-beta.5
  - graphile-utils@5.0.0-beta.5

## 5.0.0-beta.4

### Patch Changes

- [#454](https://github.com/benjie/crystal/pull/454)
  [`196e5c1aa`](https://github.com/benjie/crystal/commit/196e5c1aab52dbe2a069d0a15b9e4931523fd2dd)
  Thanks [@benjie](https://github.com/benjie)! -
  `@interface mode=single/relational` now get `Node` interface if the table has
  a PK.

  🚨 `@interface mode=union` no longer gets `Node` interface unless you also add
  `@behavior node`.

- [#454](https://github.com/benjie/crystal/pull/454)
  [`e75bf57dd`](https://github.com/benjie/crystal/commit/e75bf57ddb20d20c86dba880cbb1970ec6a875af)
  Thanks [@benjie](https://github.com/benjie)! - Automatically register
  connection types for unionMember unions.

- Updated dependencies
  [[`196e5c1aa`](https://github.com/benjie/crystal/commit/196e5c1aab52dbe2a069d0a15b9e4931523fd2dd),
  [`e75bf57dd`](https://github.com/benjie/crystal/commit/e75bf57ddb20d20c86dba880cbb1970ec6a875af)]:
  - graphile-build-pg@5.0.0-beta.4
  - graphile-build@5.0.0-beta.4
  - graphile-utils@5.0.0-beta.4
  - @dataplan/pg@0.0.1-beta.3

## 5.0.0-beta.3

### Patch Changes

- Updated dependencies
  [[`46cd08aa1`](https://github.com/benjie/crystal/commit/46cd08aa13e3bac4d186c72c6ce24997f37658af),
  [`d3ab4e12d`](https://github.com/benjie/crystal/commit/d3ab4e12d5bf0dc1c0364c603585175fa4d94d34)]:
  - grafast@0.0.1-beta.3
  - graphile-build-pg@5.0.0-beta.3
  - graphile-build@5.0.0-beta.3
  - @dataplan/pg@0.0.1-beta.3
  - @dataplan/json@0.0.1-beta.3
  - grafserv@0.0.1-beta.3
  - graphile-utils@5.0.0-beta.3

## 5.0.0-beta.2

### Patch Changes

- Updated dependencies
  [[`23bd3c291`](https://github.com/benjie/crystal/commit/23bd3c291246aebf27cf2784f40fc948485f43c9)]:
  - grafast@0.0.1-beta.2
  - @dataplan/json@0.0.1-beta.2
  - @dataplan/pg@0.0.1-beta.2
  - grafserv@0.0.1-beta.2
  - graphile-build@5.0.0-beta.2
  - graphile-build-pg@5.0.0-beta.2
  - graphile-utils@5.0.0-beta.2

## 5.0.0-beta.1

### Patch Changes

- [`cbd987385`](https://github.com/benjie/crystal/commit/cbd987385f99bd1248bc093ac507cc2f641ba3e8)
  Thanks [@benjie](https://github.com/benjie)! - Bump all packages to beta

- Updated dependencies
  [[`cbd987385`](https://github.com/benjie/crystal/commit/cbd987385f99bd1248bc093ac507cc2f641ba3e8)]:
  - @dataplan/json@0.0.1-beta.1
  - @dataplan/pg@0.0.1-beta.1
  - grafast@0.0.1-beta.1
  - grafserv@0.0.1-beta.1
  - graphile-build@5.0.0-beta.1
  - graphile-build-pg@5.0.0-beta.1
  - graphile-utils@5.0.0-beta.1
  - graphile-config@0.0.1-beta.1
  - @graphile/lru@5.0.0-beta.1
  - pg-sql2@5.0.0-beta.1
  - tamedevil@0.0.0-beta.1

## 5.0.0-alpha.20

### Patch Changes

- [#441](https://github.com/benjie/crystal/pull/441)
  [`dfefdad3c`](https://github.com/benjie/crystal/commit/dfefdad3cd5a99c36d47eb0bddd914bab4ca9a1f)
  Thanks [@benjie](https://github.com/benjie)! - Change bundling techniques for
  grafast and @dataplan/pg

- [#441](https://github.com/benjie/crystal/pull/441)
  [`6c1c1a34f`](https://github.com/benjie/crystal/commit/6c1c1a34f674bf4ef3b13dadebb4e13c422c940e)
  Thanks [@benjie](https://github.com/benjie)! - Introduce \_allRows base
  inflector used by allRowsConnection and allRowsList

- Updated dependencies
  [[`dfefdad3c`](https://github.com/benjie/crystal/commit/dfefdad3cd5a99c36d47eb0bddd914bab4ca9a1f),
  [`6c1c1a34f`](https://github.com/benjie/crystal/commit/6c1c1a34f674bf4ef3b13dadebb4e13c422c940e)]:
  - graphile-build-pg@5.0.0-alpha.20
  - @dataplan/pg@0.0.1-alpha.17
  - grafast@0.0.1-alpha.16
  - graphile-utils@5.0.0-alpha.20
  - @dataplan/json@0.0.1-alpha.16
  - grafserv@0.0.1-alpha.16
  - graphile-build@5.0.0-alpha.18

## 5.0.0-alpha.19

### Patch Changes

- [#433](https://github.com/benjie/crystal/pull/433)
  [`5491e10b0`](https://github.com/benjie/crystal/commit/5491e10b0f1629e607e7385985315169e156071d)
  Thanks [@benjie](https://github.com/benjie)! - Improve error messages from
  custom string scalars when they cannot be parsed as a string.

- [#434](https://github.com/benjie/crystal/pull/434)
  [`a9561d62d`](https://github.com/benjie/crystal/commit/a9561d62d54a6a1331d64b32e4cf3d162ad67a55)
  Thanks [@benjie](https://github.com/benjie)! - Deprecate
  `preset.gather.pgJwtType` (tuple), instead use `preset.gather.pgJwtTypes`
  which expects a string and parses it similar to the PostgreSQL parser (and
  also allows multiple types to be specified).

- [#433](https://github.com/benjie/crystal/pull/433)
  [`232885703`](https://github.com/benjie/crystal/commit/232885703dd577f71488fd1fc5a02e852a96d446)
  Thanks [@benjie](https://github.com/benjie)! - Change type of pgJwtSecret and
  pgJwtSignOptions from `any` to the correct types.

- [#438](https://github.com/benjie/crystal/pull/438)
  [`db19ed9c3`](https://github.com/benjie/crystal/commit/db19ed9c39f08b537f3bf316d1cf9bb39cee2603)
  Thanks [@benjie](https://github.com/benjie)! - When using
  `@interface mode:relational`, don't add pointless relationships from concrete
  type back to abstract or from abstract to related concrete types.

- [#438](https://github.com/benjie/crystal/pull/438)
  [`31e776e03`](https://github.com/benjie/crystal/commit/31e776e03ad0829e0ded52e32be789578dcf8d4f)
  Thanks [@benjie](https://github.com/benjie)! - Fix spurious error relating to
  connection for `@interface type:relational`

- [#436](https://github.com/benjie/crystal/pull/436)
  [`055c4e438`](https://github.com/benjie/crystal/commit/055c4e43888c007706db7079edd89d6def9b318d)
  Thanks [@benjie](https://github.com/benjie)! - Fix inflection of computed
  column field names in secondary schemas when using the V5 preset. Also, use
  underscores instead of dashes for the serviceName/schemaName separator for the
  names of the function resources, so that they can be typed manually rather
  than having to use string properties like
  `const { ["myService-mySchema-my_function_name"]: myFunctionResource } = pgRegistry.pgResources`

- [#435](https://github.com/benjie/crystal/pull/435)
  [`cf32f0397`](https://github.com/benjie/crystal/commit/cf32f0397f7a47509df9876112275f1ad135e8f2)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug in listOfCodec causing
  wrong extensions to be used in non-deterministic manner (thanks to @jvandermey
  for finding the bug and helping to track it down).

- [#428](https://github.com/benjie/crystal/pull/428)
  [`57d88b5fa`](https://github.com/benjie/crystal/commit/57d88b5fa3ed296210c1fcb223452213fd57985b)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug exporting schema, and
  importing schema with \_\_assertStep.

- [#438](https://github.com/benjie/crystal/pull/438)
  [`a22830b2f`](https://github.com/benjie/crystal/commit/a22830b2f293b50a244ac18e1601d7579b450c7d)
  Thanks [@benjie](https://github.com/benjie)! - Plugin name now automatically
  used in `provides` for every hook, allowing ordering hooks before/after their
  equivalents in other plugins.

- [#422](https://github.com/benjie/crystal/pull/422)
  [`9f87a26b1`](https://github.com/benjie/crystal/commit/9f87a26b10e5539aa88cfd9909e265513e941fd5)
  Thanks [@benjie](https://github.com/benjie)! - Comments enabled in released
  packages

- [#428](https://github.com/benjie/crystal/pull/428)
  [`9695c65f8`](https://github.com/benjie/crystal/commit/9695c65f8dbad807de683a70f5f663af2d3b35f0)
  Thanks [@benjie](https://github.com/benjie)! - Optimize away some unnecessary
  content from graphile-exported schema

- [#428](https://github.com/benjie/crystal/pull/428)
  [`c00a21cb9`](https://github.com/benjie/crystal/commit/c00a21cb9e9dd80a8b69228746bd7973da21facc)
  Thanks [@benjie](https://github.com/benjie)! - Improve name and description of
  TagsFilePlugin

- [#433](https://github.com/benjie/crystal/pull/433)
  [`a5f224295`](https://github.com/benjie/crystal/commit/a5f22429501f9e13f0490d25500ca7a8403babc7)
  Thanks [@benjie](https://github.com/benjie)! - Add
  `postgraphile/presets/lazy-jwt` to handle boilerplate of JWT setup if the user
  doesn't want to do it themselves.
- Updated dependencies
  [[`ea003ca3a`](https://github.com/benjie/crystal/commit/ea003ca3a8f68fb87dca603582e47981ed033996),
  [`5491e10b0`](https://github.com/benjie/crystal/commit/5491e10b0f1629e607e7385985315169e156071d),
  [`a9561d62d`](https://github.com/benjie/crystal/commit/a9561d62d54a6a1331d64b32e4cf3d162ad67a55),
  [`232885703`](https://github.com/benjie/crystal/commit/232885703dd577f71488fd1fc5a02e852a96d446),
  [`db19ed9c3`](https://github.com/benjie/crystal/commit/db19ed9c39f08b537f3bf316d1cf9bb39cee2603),
  [`31e776e03`](https://github.com/benjie/crystal/commit/31e776e03ad0829e0ded52e32be789578dcf8d4f),
  [`055c4e438`](https://github.com/benjie/crystal/commit/055c4e43888c007706db7079edd89d6def9b318d),
  [`cf32f0397`](https://github.com/benjie/crystal/commit/cf32f0397f7a47509df9876112275f1ad135e8f2),
  [`57d88b5fa`](https://github.com/benjie/crystal/commit/57d88b5fa3ed296210c1fcb223452213fd57985b),
  [`a22830b2f`](https://github.com/benjie/crystal/commit/a22830b2f293b50a244ac18e1601d7579b450c7d),
  [`9f87a26b1`](https://github.com/benjie/crystal/commit/9f87a26b10e5539aa88cfd9909e265513e941fd5),
  [`9695c65f8`](https://github.com/benjie/crystal/commit/9695c65f8dbad807de683a70f5f663af2d3b35f0),
  [`c00a21cb9`](https://github.com/benjie/crystal/commit/c00a21cb9e9dd80a8b69228746bd7973da21facc)]:
  - grafast@0.0.1-alpha.15
  - graphile-build-pg@5.0.0-alpha.19
  - graphile-build@5.0.0-alpha.17
  - @dataplan/pg@0.0.1-alpha.16
  - graphile-config@0.0.1-alpha.7
  - @dataplan/json@0.0.1-alpha.15
  - grafserv@0.0.1-alpha.15
  - graphile-utils@5.0.0-alpha.19

## 5.0.0-alpha.18

### Patch Changes

- [#421](https://github.com/benjie/crystal/pull/421)
  [`415f436a0`](https://github.com/benjie/crystal/commit/415f436a04d42ba7d7a51457f99e8d8e6baee051)
  Thanks [@benjie](https://github.com/benjie)! - `@notNull` is now respected in
  PgAttributesPlugin for outputs as well as inputs.

- [#421](https://github.com/benjie/crystal/pull/421)
  [`5b8e46a8a`](https://github.com/benjie/crystal/commit/5b8e46a8a868d68290d0f274934593a23b5bb25e)
  Thanks [@benjie](https://github.com/benjie)! - Breaking for types: move
  `Pg*Tags` to `GraphileBuild.Pg*Tags` for easier declaration merging

- [#421](https://github.com/benjie/crystal/pull/421)
  [`bb64c090d`](https://github.com/benjie/crystal/commit/bb64c090d1094875ec51a8577a000cb4f796e197)
  Thanks [@benjie](https://github.com/benjie)! - New `build.pgResolveOutputType`
  helper exported to aid plugins determining GraphQL output type from a codec
  (taken from PgAttributesPlugin).
- Updated dependencies
  [[`415f436a0`](https://github.com/benjie/crystal/commit/415f436a04d42ba7d7a51457f99e8d8e6baee051),
  [`5b8e46a8a`](https://github.com/benjie/crystal/commit/5b8e46a8a868d68290d0f274934593a23b5bb25e),
  [`bb64c090d`](https://github.com/benjie/crystal/commit/bb64c090d1094875ec51a8577a000cb4f796e197)]:
  - graphile-build-pg@5.0.0-alpha.18
  - graphile-utils@5.0.0-alpha.18

## 5.0.0-alpha.17

### Patch Changes

- [#420](https://github.com/benjie/crystal/pull/420)
  [`c1518fad0`](https://github.com/benjie/crystal/commit/c1518fad093dc53c033866541f378878aab69b5c)
  Thanks [@benjie](https://github.com/benjie)! - Fix schema so it can run
  without NodePlugin

- Updated dependencies
  [[`c1518fad0`](https://github.com/benjie/crystal/commit/c1518fad093dc53c033866541f378878aab69b5c)]:
  - graphile-build-pg@5.0.0-alpha.17
  - graphile-build@5.0.0-alpha.16
  - graphile-utils@5.0.0-alpha.17

## 5.0.0-alpha.16

### Patch Changes

- Updated dependencies
  [[`d99d666fb`](https://github.com/benjie/crystal/commit/d99d666fb234eb02dd196610995fa480c596242a)]:
  - grafast@0.0.1-alpha.14
  - @dataplan/json@0.0.1-alpha.14
  - @dataplan/pg@0.0.1-alpha.15
  - grafserv@0.0.1-alpha.14
  - graphile-build@5.0.0-alpha.15
  - graphile-build-pg@5.0.0-alpha.16
  - graphile-utils@5.0.0-alpha.16

## 5.0.0-alpha.15

### Patch Changes

- [#417](https://github.com/benjie/crystal/pull/417)
  [`e7dd2e039`](https://github.com/benjie/crystal/commit/e7dd2e039769958d59a83ec3b164cad063c82500)
  Thanks [@benjie](https://github.com/benjie)! - `codec` is now baked into
  NodeId handlers (rather than using `codecName` and looking that up in
  `codecs`). All related APIs have thus simplified, e.g. the step
  `node(codecs, handler, $id)` is now `node(handler, $id)`, etc. TypeScript
  should point out any issues you have hopefully.

- [#417](https://github.com/benjie/crystal/pull/417)
  [`620f9e07e`](https://github.com/benjie/crystal/commit/620f9e07ec6f4d66a8dc01ed6bb054a75f7b1c8b)
  Thanks [@benjie](https://github.com/benjie)! - Grafast now supports
  `operationsCacheMaxLength` and `operationOperationPlansCacheMaxLength`
  configuration via `schema.extensions.grafast.*`. Currently undocumented.

- [#417](https://github.com/benjie/crystal/pull/417)
  [`881672305`](https://github.com/benjie/crystal/commit/88167230578393e3b24a364f0d673e36c5cb088d)
  Thanks [@benjie](https://github.com/benjie)! - `deepEval` has been renamed to
  `applyTransforms`

- [#418](https://github.com/benjie/crystal/pull/418)
  [`9ab2adba2`](https://github.com/benjie/crystal/commit/9ab2adba2c146b5d1bc91bbb2f25e4645ed381de)
  Thanks [@benjie](https://github.com/benjie)! - Overhaul peerDependencies and
  dependencies to try and eliminate duplicate modules error.

- [#417](https://github.com/benjie/crystal/pull/417)
  [`ff4395bfc`](https://github.com/benjie/crystal/commit/ff4395bfc6e6b2fb263f644dae1e984c52dd84b9)
  Thanks [@benjie](https://github.com/benjie)! - Grafast operation cache now
  tied to the schema, so multiple schemas will not cause degraded performance
  from clearing the cache.

- [#417](https://github.com/benjie/crystal/pull/417)
  [`502b23340`](https://github.com/benjie/crystal/commit/502b233401975637bc0d516af78721b37f6f9b7b)
  Thanks [@benjie](https://github.com/benjie)! - `preset.grafast.context` second
  parameter is no longer the existing GraphQL context, but instead the GraphQL
  request details (which contains the `contextValue`). If you were using this
  (unlikely), add `.contextValue` to usage of the second argument.

- [#417](https://github.com/benjie/crystal/pull/417)
  [`dc94b4a30`](https://github.com/benjie/crystal/commit/dc94b4a3003a2fbe1d76e17bb519092fa134243a)
  Thanks [@benjie](https://github.com/benjie)! - Rename
  'postgraphilePresetAmber' to 'PostGraphileAmberPreset'

- [#410](https://github.com/benjie/crystal/pull/410)
  [`4eda0cd57`](https://github.com/benjie/crystal/commit/4eda0cd572274febad696ebb5a89472a981f8212)
  Thanks [@benjie](https://github.com/benjie)! - Use a single behavior check per
  location.

  In the past two weeks I added a few behavior strings like
  `array:attribute:filterBy` (a scoped form of `attribute:filterBy` to only be
  used by attributes that were arrays); however I've realised that this will
  require plugin authors to implement all the same logic to figure out what type
  an attribute is in order to then see if it has the relevant behavior. This
  goes against the design of the behavior system, and makes plugin authors'
  lives harder. So I've reverted this, and instead used the `entityBehaviors`
  system to add or remove the base `attribute:filterBy` (etc) behavior depending
  on what the type of the attribute is.

- Updated dependencies
  [[`e7dd2e039`](https://github.com/benjie/crystal/commit/e7dd2e039769958d59a83ec3b164cad063c82500),
  [`620f9e07e`](https://github.com/benjie/crystal/commit/620f9e07ec6f4d66a8dc01ed6bb054a75f7b1c8b),
  [`f115b6fb2`](https://github.com/benjie/crystal/commit/f115b6fb2338212688ccdbc3aeef77416058a2f7),
  [`1882e0185`](https://github.com/benjie/crystal/commit/1882e018576adf69bcae8a999224cb4d5e62a3e1),
  [`881672305`](https://github.com/benjie/crystal/commit/88167230578393e3b24a364f0d673e36c5cb088d),
  [`e5012f9a1`](https://github.com/benjie/crystal/commit/e5012f9a1901af63e1703ea4d717e8a22544f5e7),
  [`9ab2adba2`](https://github.com/benjie/crystal/commit/9ab2adba2c146b5d1bc91bbb2f25e4645ed381de),
  [`47f6f018b`](https://github.com/benjie/crystal/commit/47f6f018b11761cbfaa63d709edc0e3f4f9a9924),
  [`ff4395bfc`](https://github.com/benjie/crystal/commit/ff4395bfc6e6b2fb263f644dae1e984c52dd84b9),
  [`502b23340`](https://github.com/benjie/crystal/commit/502b233401975637bc0d516af78721b37f6f9b7b),
  [`4eda0cd57`](https://github.com/benjie/crystal/commit/4eda0cd572274febad696ebb5a89472a981f8212)]:
  - graphile-build-pg@5.0.0-alpha.15
  - graphile-build@5.0.0-alpha.14
  - grafast@0.0.1-alpha.13
  - @dataplan/pg@0.0.1-alpha.14
  - graphile-utils@5.0.0-alpha.15
  - @dataplan/json@0.0.1-alpha.13
  - grafserv@0.0.1-alpha.13

## 5.0.0-alpha.14

### Patch Changes

- [#406](https://github.com/benjie/crystal/pull/406)
  [`bfe5997e3`](https://github.com/benjie/crystal/commit/bfe5997e365fae9561133f6cd8126e986860b8c2)
  Thanks [@benjie](https://github.com/benjie)! - Ability to control via
  behaviors whether the record type is selectable on CRUD mutation payloads.

- [#407](https://github.com/benjie/crystal/pull/407)
  [`9281a2d88`](https://github.com/benjie/crystal/commit/9281a2d889ab1e72a3f6f9777779f31a6588d478)
  Thanks [@benjie](https://github.com/benjie)! - Exported `version` no longer
  uses `require('../package.json')` hack, instead the version number is written
  to a source file at versioning time. Packages now export `version`.

- [#406](https://github.com/benjie/crystal/pull/406)
  [`903c04b3b`](https://github.com/benjie/crystal/commit/903c04b3b866b4b9136ba6f8ba22dfd7aae8b7b5)
  Thanks [@benjie](https://github.com/benjie)! - Add `filterBy` and `orderBy`
  behaviors for each codec type (array, range, composite, binary, scalar) to
  allow simpler global customization.

- [#406](https://github.com/benjie/crystal/pull/406)
  [`c5eceba07`](https://github.com/benjie/crystal/commit/c5eceba07d0ca2ec93c058e2fcaf9fdf1b7b32e0)
  Thanks [@benjie](https://github.com/benjie)! - Incorrect ordering of behaviors
  `orderBy:array`/`orderBy:range` fixed ->
  `array:attribute:orderBy`/`range:attribute:orderBy`.

- [#407](https://github.com/benjie/crystal/pull/407)
  [`9281a2d88`](https://github.com/benjie/crystal/commit/9281a2d889ab1e72a3f6f9777779f31a6588d478)
  Thanks [@benjie](https://github.com/benjie)! - More accurate database
  identifier parser used in a couple places.

- [#407](https://github.com/benjie/crystal/pull/407)
  [`808af8af3`](https://github.com/benjie/crystal/commit/808af8af3fcc0d20154845a6b9962a094153d899)
  Thanks [@benjie](https://github.com/benjie)! - Allow marking relations as
  `@notNull`

- [#406](https://github.com/benjie/crystal/pull/406)
  [`9f5a784c6`](https://github.com/benjie/crystal/commit/9f5a784c601b67dfb2cbf7bd836d7aa060fba63c)
  Thanks [@benjie](https://github.com/benjie)! - Introduce TypeScript CIF
  gatherConfig() to help typing the `gather` phase for plugins.

- [#408](https://github.com/benjie/crystal/pull/408)
  [`2849cc3fb`](https://github.com/benjie/crystal/commit/2849cc3fb8e4302b57cdf21f8c9a5fea33b797f8)
  Thanks [@benjie](https://github.com/benjie)! - Better handle the situation
  where a node fetcher could not be found.

- [#408](https://github.com/benjie/crystal/pull/408)
  [`8ca9425ed`](https://github.com/benjie/crystal/commit/8ca9425edec68fbac0e727bd3d2754bf4843cc74)
  Thanks [@benjie](https://github.com/benjie)! - Detect when your preset doesn't
  have any plugins, or omits the QueryPlugin, and raise an error or warning
  indicating to the user that there's likely an issue here.

- [#406](https://github.com/benjie/crystal/pull/406)
  [`51414d328`](https://github.com/benjie/crystal/commit/51414d3281f04c8fd450d6364960336b862a5795)
  Thanks [@benjie](https://github.com/benjie)! - Add support for `bytea`
  datatype using new `Base64EncodedBinary` scalar in GraphQL.

- [#407](https://github.com/benjie/crystal/pull/407)
  [`9281a2d88`](https://github.com/benjie/crystal/commit/9281a2d889ab1e72a3f6f9777779f31a6588d478)
  Thanks [@benjie](https://github.com/benjie)! - Possible to set the modifier of
  an argument type via `@arg0modifier` smart tag

- [#408](https://github.com/benjie/crystal/pull/408)
  [`bc14d488d`](https://github.com/benjie/crystal/commit/bc14d488d5385f350b6d377716e43c46a405dc57)
  Thanks [@benjie](https://github.com/benjie)! - When sorting, specify a
  concrete locale to localeCompare to ensure stable ordering across machines.

- [#408](https://github.com/benjie/crystal/pull/408)
  [`dda361d11`](https://github.com/benjie/crystal/commit/dda361d11c4d2625c5770df32843f3ec1407c922)
  Thanks [@benjie](https://github.com/benjie)! - Improve error messages for
  getInputTypeByName and getOutputTypeByName.

- Updated dependencies
  [[`f5dd38aa3`](https://github.com/benjie/crystal/commit/f5dd38aa34c10f5ef0e0fa8fa48b70534ac3c294),
  [`bfe5997e3`](https://github.com/benjie/crystal/commit/bfe5997e365fae9561133f6cd8126e986860b8c2),
  [`9281a2d88`](https://github.com/benjie/crystal/commit/9281a2d889ab1e72a3f6f9777779f31a6588d478),
  [`903c04b3b`](https://github.com/benjie/crystal/commit/903c04b3b866b4b9136ba6f8ba22dfd7aae8b7b5),
  [`c5eceba07`](https://github.com/benjie/crystal/commit/c5eceba07d0ca2ec93c058e2fcaf9fdf1b7b32e0),
  [`675b7abb9`](https://github.com/benjie/crystal/commit/675b7abb93e11d955930b9026fb0b65a56ecc999),
  [`c5050dd28`](https://github.com/benjie/crystal/commit/c5050dd286bd6d9fa4a5d9cfbf87ba609cb148dd),
  [`9281a2d88`](https://github.com/benjie/crystal/commit/9281a2d889ab1e72a3f6f9777779f31a6588d478),
  [`808af8af3`](https://github.com/benjie/crystal/commit/808af8af3fcc0d20154845a6b9962a094153d899),
  [`9f5a784c6`](https://github.com/benjie/crystal/commit/9f5a784c601b67dfb2cbf7bd836d7aa060fba63c),
  [`2849cc3fb`](https://github.com/benjie/crystal/commit/2849cc3fb8e4302b57cdf21f8c9a5fea33b797f8),
  [`8ca9425ed`](https://github.com/benjie/crystal/commit/8ca9425edec68fbac0e727bd3d2754bf4843cc74),
  [`51414d328`](https://github.com/benjie/crystal/commit/51414d3281f04c8fd450d6364960336b862a5795),
  [`a298fc893`](https://github.com/benjie/crystal/commit/a298fc8931f3a0579fb6846d63b52fa3fcc6e65e),
  [`1300a9753`](https://github.com/benjie/crystal/commit/1300a975394f4e22540019bb0d40ba0bb9bec550),
  [`088d83b1d`](https://github.com/benjie/crystal/commit/088d83b1de2782a1a37a5998747b202a6c2b27a2),
  [`0d1782869`](https://github.com/benjie/crystal/commit/0d1782869adc76f5bbcecfdcbb85a258c468ca37),
  [`9281a2d88`](https://github.com/benjie/crystal/commit/9281a2d889ab1e72a3f6f9777779f31a6588d478),
  [`bc14d488d`](https://github.com/benjie/crystal/commit/bc14d488d5385f350b6d377716e43c46a405dc57),
  [`dda361d11`](https://github.com/benjie/crystal/commit/dda361d11c4d2625c5770df32843f3ec1407c922)]:
  - tamedevil@0.0.0-alpha.4
  - graphile-build-pg@5.0.0-alpha.14
  - grafast@0.0.1-alpha.12
  - graphile-build@5.0.0-alpha.13
  - @dataplan/pg@0.0.1-alpha.13
  - graphile-config@0.0.1-alpha.6
  - pg-introspection@0.0.1-alpha.4
  - @dataplan/json@0.0.1-alpha.12
  - grafserv@0.0.1-alpha.12
  - ruru@2.0.0-alpha.9

## 5.0.0-alpha.13

### Patch Changes

- [#402](https://github.com/benjie/crystal/pull/402)
  [`70b2c3900`](https://github.com/benjie/crystal/commit/70b2c3900cd29d241e968fc81d6279848fafb9ae)
  Thanks [@benjie](https://github.com/benjie)! - pgCodecAttribute behavior now
  uses attributeName rather than attribute spec in the callback (BREAKING)

- [#402](https://github.com/benjie/crystal/pull/402)
  [`37d829b89`](https://github.com/benjie/crystal/commit/37d829b8912fb3d2b7e1aa99d2314444d136971d)
  Thanks [@benjie](https://github.com/benjie)! - Ability to control whether the
  nodeId or regular column CRUD mutations are used

- [#402](https://github.com/benjie/crystal/pull/402)
  [`ff91a5660`](https://github.com/benjie/crystal/commit/ff91a5660c5a33ab32555ab3da12f880179d9892)
  Thanks [@benjie](https://github.com/benjie)! - Added
  `postgraphile/presets/relay` preset:
  - Hides primary key columns from output schema, and includes `id: ID` instead
  - Hides foreign key columns from output schema, expecting you to use the
    relation instead
  - Hides columns that are part of the primary key from update/delete mutations
    (but still present for create if the column is writeable - it shouldn't be)
  - Hides columns that are part of a foreign key from CRUD mutations/filters,
    instead exposes the `ID` for the remote side of the relation
  - Does not allow ordering by individual primary key columns (though you can
    still order by `PRIMARY_KEY_ASC`/`DESC`)
  - Does not allow ordering by individual foreign key columns
  - Turns off the row fetchers that don't use the node `ID`
  - Turns off the CRUD mutations that don't use the node `ID`
  - Functions can now use `@arg0variant nodeId` to indicate the first argument
    (increase the `0` for other arguments) should accept a node `ID` (this
    currently only works where the argument type is a table type)
  - Removes relations from mutation payloads, these should be traversed via the
    record instead (they're redundant)

  Most of these changes are reversible, so for example if you really want to
  turn back on `Query.userByUsername` you can do so by adding the `+connection`
  behavior to the "unique username" constraint on the `users` table.

- [#402](https://github.com/benjie/crystal/pull/402)
  [`644938276`](https://github.com/benjie/crystal/commit/644938276ebd48c5486ba9736a525fcc66d7d714)
  Thanks [@benjie](https://github.com/benjie)! - Use `file://` URLs in import()
  to fix compatibility with Windows (e.g. when loading `graphile.config.mjs`)

- [#402](https://github.com/benjie/crystal/pull/402)
  [`47365f0df`](https://github.com/benjie/crystal/commit/47365f0df2644fd91839a6698998e1463df8de79)
  Thanks [@benjie](https://github.com/benjie)! - Add helper for more easily
  handling NodeIDs for known typeName.

- [#402](https://github.com/benjie/crystal/pull/402)
  [`339cb005e`](https://github.com/benjie/crystal/commit/339cb005ed91aa8d421cdacd934877aee32e3f23)
  Thanks [@benjie](https://github.com/benjie)! - Remove relations from mutation
  payloads (unless using V4 preset) - they're redundant.
- Updated dependencies
  [[`70b2c3900`](https://github.com/benjie/crystal/commit/70b2c3900cd29d241e968fc81d6279848fafb9ae),
  [`37d829b89`](https://github.com/benjie/crystal/commit/37d829b8912fb3d2b7e1aa99d2314444d136971d),
  [`ff91a5660`](https://github.com/benjie/crystal/commit/ff91a5660c5a33ab32555ab3da12f880179d9892),
  [`644938276`](https://github.com/benjie/crystal/commit/644938276ebd48c5486ba9736a525fcc66d7d714),
  [`47365f0df`](https://github.com/benjie/crystal/commit/47365f0df2644fd91839a6698998e1463df8de79),
  [`339cb005e`](https://github.com/benjie/crystal/commit/339cb005ed91aa8d421cdacd934877aee32e3f23)]:
  - graphile-build-pg@5.0.0-alpha.13
  - graphile-build@5.0.0-alpha.12
  - graphile-config@0.0.1-alpha.5
  - @dataplan/pg@0.0.1-alpha.12
  - grafast@0.0.1-alpha.11
  - grafserv@0.0.1-alpha.11
  - ruru@2.0.0-alpha.8
  - @dataplan/json@0.0.1-alpha.11

## 5.0.0-alpha.12

### Patch Changes

- [#396](https://github.com/benjie/crystal/pull/396)
  [`17fe531d7`](https://github.com/benjie/crystal/commit/17fe531d729e88a7126b0e2e06fc1ee9ab3ac5b8)
  Thanks [@benjie](https://github.com/benjie)! - pgUnionAll uses a slightly more
  optimal SQL (where JSON isn't cast to `::text` and then back to `::json`)

- [#398](https://github.com/benjie/crystal/pull/398)
  [`b7533bd4d`](https://github.com/benjie/crystal/commit/b7533bd4dfc210cb8b113b8fa06f163a212aa5e4)
  Thanks [@benjie](https://github.com/benjie)! - Incremental delivery will no
  longer deliver payloads for paths that don't exist when an error is thrown in
  an output plan.

- [#376](https://github.com/benjie/crystal/pull/376)
  [`326aa99cd`](https://github.com/benjie/crystal/commit/326aa99cd5e6b5cc8f30e4500382738eb63b792d)
  Thanks [@benjie](https://github.com/benjie)! - Can now give constraints
  separate forward/backward behaviors

- [#385](https://github.com/benjie/crystal/pull/385)
  [`7c5a0fe3a`](https://github.com/benjie/crystal/commit/7c5a0fe3a8c28aeac0dd9ab90d7a29170c542e5b)
  Thanks [@benjie](https://github.com/benjie)! - makeV4Preset is now typed to
  support arbitrary schema options (it already supported this, but the types
  didn't allow it).

- [#396](https://github.com/benjie/crystal/pull/396)
  [`b5eb7c490`](https://github.com/benjie/crystal/commit/b5eb7c490305b869e1bfc176a5a417e28f1411cd)
  Thanks [@benjie](https://github.com/benjie)! - Cursor pagination over nullable
  columns _should_ now work, although it is untested.

- [#399](https://github.com/benjie/crystal/pull/399)
  [`976958e80`](https://github.com/benjie/crystal/commit/976958e80c791819cd80e96df8209dcff1918585)
  Thanks [@benjie](https://github.com/benjie)! - Plugins can now use
  build.grafast rather than adding grafast as a peerDependency.

- [#399](https://github.com/benjie/crystal/pull/399)
  [`e0f322b79`](https://github.com/benjie/crystal/commit/e0f322b795abc7242490542d35d3467bde3141d7)
  Thanks [@benjie](https://github.com/benjie)! - Re-export dependencies at
  `postgraphile/{depName}` e.g. `postgraphile/@dataplan/pg` so exports can be
  used without peerDependency/hoisting issues.

- [#396](https://github.com/benjie/crystal/pull/396)
  [`7573bf374`](https://github.com/benjie/crystal/commit/7573bf374897228b613b19f37b4e076737db3279)
  Thanks [@benjie](https://github.com/benjie)! - Address a decent number of
  TODO/FIXME/etc comments in the codebase.

- [#378](https://github.com/benjie/crystal/pull/378)
  [`95b2ab41e`](https://github.com/benjie/crystal/commit/95b2ab41e41976de852276b83f7fb5924555e7c5)
  Thanks [@benjie](https://github.com/benjie)! - Support for nested arrays via
  PostgreSQL domains.

- [#386](https://github.com/benjie/crystal/pull/386)
  [`8230fcaeb`](https://github.com/benjie/crystal/commit/8230fcaeb0286c905fc0dad4b7af2d94bac88a44)
  Thanks [@benjie](https://github.com/benjie)! - If an issue occurs whilst
  retrieving attributes for a constraint, we now log an error and return an
  empty array.

- [#398](https://github.com/benjie/crystal/pull/398)
  [`c43802d74`](https://github.com/benjie/crystal/commit/c43802d7419f93d18964c654f16d0937a2e23ca0)
  Thanks [@benjie](https://github.com/benjie)! - Fix a number of issues relating
  to incremental delivery and iterators

- [#398](https://github.com/benjie/crystal/pull/398)
  [`b118b8f6d`](https://github.com/benjie/crystal/commit/b118b8f6dc18196212cfb0a05486e1dd8d77ccf8)
  Thanks [@benjie](https://github.com/benjie)! - Incremental delivery `@stream`
  now works for regular steps as well as streamable steps.

- [#396](https://github.com/benjie/crystal/pull/396)
  [`b66d2503b`](https://github.com/benjie/crystal/commit/b66d2503b90eb458af709bb593e5a00d869df03f)
  Thanks [@benjie](https://github.com/benjie)! - hasNextPage (via hasMore) now
  uses an access plan rather than a lambda plan.

- [#401](https://github.com/benjie/crystal/pull/401)
  [`b868aa63f`](https://github.com/benjie/crystal/commit/b868aa63f7759396b71fdd1e8eda1012352ad595)
  Thanks [@benjie](https://github.com/benjie)! - Added `Build.dataplanPg` so
  plugins don't need to import this module.

- [#396](https://github.com/benjie/crystal/pull/396)
  [`3caaced6c`](https://github.com/benjie/crystal/commit/3caaced6cfbac4a187a245a61eb103edcb8cd4c9)
  Thanks [@benjie](https://github.com/benjie)! - When fetching a single row, an
  `ORDER BY` clause will no longer be added.

- Updated dependencies
  [[`659508371`](https://github.com/benjie/crystal/commit/659508371e79e76b581532978fe26d50a54e6248),
  [`409581534`](https://github.com/benjie/crystal/commit/409581534f41ac2cf0ff21c77c2bcd8eaa8218fd),
  [`4d64ac127`](https://github.com/benjie/crystal/commit/4d64ac12799be55680448aab6906312bcbc525ab),
  [`17fe531d7`](https://github.com/benjie/crystal/commit/17fe531d729e88a7126b0e2e06fc1ee9ab3ac5b8),
  [`b7533bd4d`](https://github.com/benjie/crystal/commit/b7533bd4dfc210cb8b113b8fa06f163a212aa5e4),
  [`326aa99cd`](https://github.com/benjie/crystal/commit/326aa99cd5e6b5cc8f30e4500382738eb63b792d),
  [`56b52295c`](https://github.com/benjie/crystal/commit/56b52295c77d1748c01754d5e71702e05c8a2dd3),
  [`9238d3ce4`](https://github.com/benjie/crystal/commit/9238d3ce4f6f59295ba849d6325286e4847c1bac),
  [`9feb769c2`](https://github.com/benjie/crystal/commit/9feb769c2df0c57971ed26a937be4a1bee7a7524),
  [`b5eb7c490`](https://github.com/benjie/crystal/commit/b5eb7c490305b869e1bfc176a5a417e28f1411cd),
  [`976958e80`](https://github.com/benjie/crystal/commit/976958e80c791819cd80e96df8209dcff1918585),
  [`7573bf374`](https://github.com/benjie/crystal/commit/7573bf374897228b613b19f37b4e076737db3279),
  [`95b2ab41e`](https://github.com/benjie/crystal/commit/95b2ab41e41976de852276b83f7fb5924555e7c5),
  [`2c8586b36`](https://github.com/benjie/crystal/commit/2c8586b367b76af91d1785cc90455c70911fdec7),
  [`8230fcaeb`](https://github.com/benjie/crystal/commit/8230fcaeb0286c905fc0dad4b7af2d94bac88a44),
  [`6f545683c`](https://github.com/benjie/crystal/commit/6f545683c981af4ee40d51b272a053b01d535491),
  [`c43802d74`](https://github.com/benjie/crystal/commit/c43802d7419f93d18964c654f16d0937a2e23ca0),
  [`b118b8f6d`](https://github.com/benjie/crystal/commit/b118b8f6dc18196212cfb0a05486e1dd8d77ccf8),
  [`b66d2503b`](https://github.com/benjie/crystal/commit/b66d2503b90eb458af709bb593e5a00d869df03f),
  [`9008c4f87`](https://github.com/benjie/crystal/commit/9008c4f87df53be4051c49f9836358dc2baa59df),
  [`47ff7e824`](https://github.com/benjie/crystal/commit/47ff7e824b2fc96c11f601c3814d0200208711ce),
  [`b868aa63f`](https://github.com/benjie/crystal/commit/b868aa63f7759396b71fdd1e8eda1012352ad595),
  [`e8c81cd20`](https://github.com/benjie/crystal/commit/e8c81cd2046390ed5b6799aa7ff3d90b28a1861a),
  [`3caaced6c`](https://github.com/benjie/crystal/commit/3caaced6cfbac4a187a245a61eb103edcb8cd4c9),
  [`9f2507ed9`](https://github.com/benjie/crystal/commit/9f2507ed9fe8a6abe93c9c8a1cff410446587fd6)]:
  - @dataplan/pg@0.0.1-alpha.11
  - graphile-build-pg@5.0.0-alpha.12
  - graphile-build@5.0.0-alpha.11
  - grafserv@0.0.1-alpha.10
  - grafast@0.0.1-alpha.10
  - ruru@2.0.0-alpha.7
  - pg-introspection@0.0.1-alpha.3
  - @dataplan/json@0.0.1-alpha.10

## 5.0.0-alpha.11

### Patch Changes

- [#349](https://github.com/benjie/crystal/pull/349)
  [`a94f11091`](https://github.com/benjie/crystal/commit/a94f11091520b52d90fd007986760848ed20017b)
  Thanks [@benjie](https://github.com/benjie)! - **Overhaul behavior system**

  Previously the behavior system worked during the schema building process,
  inside the various schema hooks. So looking at the behavior of a `relation`
  might have looked like:

  ```ts
  GraphQLObjectType_fields_field(field, build, context) {
    const relation = context.scope.pgRelationOrWhatever;

    // Establish a default behavior, e.g. you might give it different default behavior
    // depending on if the remote table is in the same schema or not
    const defaultBehavior = someCondition(relation) ? "behavior_if_true" : "behavior_if_false";

    // Now establish the user-specified behavior for the entity, inheriting from all the
    // relevant places.
    const behavior = getBehavior([
      relation.remoteResource.codec.extensions,
      relation.remoteResource.extensions,
      relation.extensions
    ]);

    // Finally check this behavior string against `behavior_to_test`, being sure to apply
    // the "schema-time smart defaulting" that we established in `defaultBehavior` above.
    if (build.behavior.matches(behavior, "behavior_to_test", defaultBehavior)) {
      doTheThing();
    }
  ```

  This meant that each plugin might treat the behavior of the entity different -
  for example `postgraphile-plugin-connection-filter` might have a different
  `someCondition()` under which the "filter" behavior would apply by default,
  whereas the built in `condition` plugin might have a different one.

  Moreover, each place needs to know to call `getBehavior` with the same list of
  extension sources in the same order, otherwise subtle (or not so subtle)
  differences in the schema would occur.

  And finally, because each entity doesn't have an established behavior, you
  can't ask "what's the final behavior for this entity" because it's dynamic,
  depending on which plugin is viewing it.

  This update fixes all of this; now each entity has a single behavior that's
  established once. Each plugin can register `entityBehaviors` for the various
  behavior entity types (or global behaviors which apply to all entity types if
  that makes more sense). So the hook code equivalent to the above would now be
  more like:

  ```ts
  GraphQLObjectType_fields_field(field, build, context) {
    const relation = context.scope.pgRelationOrWhatever;
    // Do the thing if the relation has the given behavior. Simples.
    if (build.behavior.pgCodecRelationMatches(relation, "behavior_to_test")) {
      doTheThing();
    }
  ```

  This code is much more to the point, much easier for plugin authors to
  implement, and also a lot easier to debug since everything has a single
  established behavior now (except `refs`, which aren't really an entity in
  their own right, but a combination of entities...).

  These changes haven't changed any of the schemas in the test suite, but they
  may impact you. This could be a breaking change - so be sure to do a schema
  diff before/after this.

- [#355](https://github.com/benjie/crystal/pull/355)
  [`1fe47a2b0`](https://github.com/benjie/crystal/commit/1fe47a2b08d6e7153a22dde3a99b7a9bf50c4f84)
  Thanks [@benjie](https://github.com/benjie)! - **MAJOR BREAKING CHANGE**:
  implicit application of args/input fields has been removed.

  Previously we would track the fieldArgs that you accessed (via `.get()`,
  `.getRaw()` or `.apply()`) and those that you _did not access_ would
  automatically have their `applyPlan` called, if they had one. This isn't
  likely to be particularly useful for pure Gra*fast* users (unless they want to
  adopt this pattern) but it's extremely useful for plugin-based schemas as it
  allows plugins to add arguments that can influence their field's plan _without
  having to wrap the field's plan resolver function_. This is fairly critical,
  otherwise each behavior added (`first:`, `condition:`, `orderBy:`, `filter:`,
  `ignoreArchived:`, etc etc) would wrap the plan resolver with another function
  layer, and they would get _messy_.

  However, implicit is rarely good. And it turns out that it severely limited
  what I wanted to do for improving the `fieldArgs` APIs.

  I decided to remove this implicit functionality by making it more explicit, so
  now args/input fields can specify the relevant
  `autoApplyAfterParent{Plan,SubscribePlan,InputPlan,ApplyPlan}: true` property
  and we'll only apply them at a single level.

  From a user perspective, little has changed. From a plugin author perspective,
  if you were relying on the implicit `applyPlan` then you should now add the
  relevant `autoApply*` property next to your `applyPlan` method.

- [#363](https://github.com/benjie/crystal/pull/363)
  [`bcfffd5fe`](https://github.com/benjie/crystal/commit/bcfffd5fe14d5bbc3517c62041da585a3bf1bab1)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug causing `@foreignKey`
  relation to not show up under rare circumstances (by updating
  PgRelationsPlugin to use codec, not resource, as the primary entity).

- [#362](https://github.com/benjie/crystal/pull/362)
  [`e443db39b`](https://github.com/benjie/crystal/commit/e443db39b07f9d71f7a1ce402475004e072a2d1d)
  Thanks [@benjie](https://github.com/benjie)! - Use original case for table
  resource names.

- Updated dependencies
  [[`56237691b`](https://github.com/benjie/crystal/commit/56237691bf3eed321b7159e17f36e3651356946f),
  [`ed1982f31`](https://github.com/benjie/crystal/commit/ed1982f31a845ceb3aafd4b48d667649f06778f5),
  [`a94f11091`](https://github.com/benjie/crystal/commit/a94f11091520b52d90fd007986760848ed20017b),
  [`1fe47a2b0`](https://github.com/benjie/crystal/commit/1fe47a2b08d6e7153a22dde3a99b7a9bf50c4f84),
  [`198ac74d5`](https://github.com/benjie/crystal/commit/198ac74d52fe1e47d602fe2b7c52f216d5216b25),
  [`6878c589c`](https://github.com/benjie/crystal/commit/6878c589cc9fc8f05a6efd377e1272ae24fbf256),
  [`2ac706f18`](https://github.com/benjie/crystal/commit/2ac706f18660c855fe20f460b50694fdd04a7768),
  [`77e011294`](https://github.com/benjie/crystal/commit/77e01129450ab78d55d3868661e37b0c99db3da5),
  [`bcfffd5fe`](https://github.com/benjie/crystal/commit/bcfffd5fe14d5bbc3517c62041da585a3bf1bab1),
  [`dad4d4aae`](https://github.com/benjie/crystal/commit/dad4d4aaee499098104841740c9049b1deb6ac5f),
  [`e443db39b`](https://github.com/benjie/crystal/commit/e443db39b07f9d71f7a1ce402475004e072a2d1d)]:
  - grafast@0.0.1-alpha.9
  - graphile-build-pg@5.0.0-alpha.11
  - graphile-build@5.0.0-alpha.10
  - graphile-config@0.0.1-alpha.4
  - @dataplan/pg@0.0.1-alpha.10
  - grafserv@0.0.1-alpha.9
  - ruru@2.0.0-alpha.6

## 5.0.0-alpha.10

### Patch Changes

- Updated dependencies
  [[`dd3ef599c`](https://github.com/benjie/crystal/commit/dd3ef599c7f2530fd1a19a852d334b7349e49e70)]:
  - grafast@0.0.1-alpha.8
  - @dataplan/pg@0.0.1-alpha.9
  - grafserv@0.0.1-alpha.8
  - graphile-build@5.0.0-alpha.9
  - graphile-build-pg@5.0.0-alpha.10

## 5.0.0-alpha.9

### Patch Changes

- [#346](https://github.com/benjie/crystal/pull/346)
  [`9ddaaaa96`](https://github.com/benjie/crystal/commit/9ddaaaa9617874cb44946acfcd252517ae427446)
  Thanks [@benjie](https://github.com/benjie)! - Fix a bug in subscriptions
  where variables were not recognized

- [#345](https://github.com/benjie/crystal/pull/345)
  [`3a984718a`](https://github.com/benjie/crystal/commit/3a984718a322685304777dec7cd48a1efa15539d)
  Thanks [@benjie](https://github.com/benjie)! - Cursor validation errors are
  now raised by the connection directly, rather than the subfields.

- [#340](https://github.com/benjie/crystal/pull/340)
  [`fe9154b23`](https://github.com/benjie/crystal/commit/fe9154b23f6e45c56ff5827dfe758bdf4974e215)
  Thanks [@benjie](https://github.com/benjie)! - Make Datetime RFC3339
  compatible when a timezone is present

- Updated dependencies
  [[`5c9d32264`](https://github.com/benjie/crystal/commit/5c9d322644028e33f5273fb9bcaaf6a80f1f7360),
  [`9ddaaaa96`](https://github.com/benjie/crystal/commit/9ddaaaa9617874cb44946acfcd252517ae427446),
  [`2fcbe688c`](https://github.com/benjie/crystal/commit/2fcbe688c11b355f0688b96e99012a829cf8b7cb),
  [`3a984718a`](https://github.com/benjie/crystal/commit/3a984718a322685304777dec7cd48a1efa15539d),
  [`fe9154b23`](https://github.com/benjie/crystal/commit/fe9154b23f6e45c56ff5827dfe758bdf4974e215),
  [`adc7ae5e0`](https://github.com/benjie/crystal/commit/adc7ae5e002961c8b8286500527752f21139ab9e)]:
  - grafast@0.0.1-alpha.7
  - grafserv@0.0.1-alpha.7
  - graphile-build-pg@5.0.0-alpha.9
  - @dataplan/pg@0.0.1-alpha.8
  - graphile-build@5.0.0-alpha.8
  - graphile-config@0.0.1-alpha.3
  - ruru@2.0.0-alpha.5

## 5.0.0-alpha.8

### Patch Changes

- [#338](https://github.com/benjie/crystal/pull/338)
  [`dcc3d0355`](https://github.com/benjie/crystal/commit/dcc3d03558d28506260dcfc79e1a797b60ec1773)
  Thanks [@benjie](https://github.com/benjie)! - `@interface mode:union`
  interfaces now also gain root fields.

- [#339](https://github.com/benjie/crystal/pull/339)
  [`f75926f4b`](https://github.com/benjie/crystal/commit/f75926f4b9aee33adff8bdf6b1a4137582cb47ba)
  Thanks [@benjie](https://github.com/benjie)! - CRITICAL BUGFIX: mistake in
  optimization of list() can lead to arrays being truncated

- [#338](https://github.com/benjie/crystal/pull/338)
  [`ca1526b70`](https://github.com/benjie/crystal/commit/ca1526b7028b0b9d506b6ccda7da046b64af1ab6)
  Thanks [@benjie](https://github.com/benjie)! - Fix startCursor/endCursor for
  connections using pgUnionAll steps.

- [#338](https://github.com/benjie/crystal/pull/338)
  [`3426b0f4a`](https://github.com/benjie/crystal/commit/3426b0f4adb0c5d80c66e51c203214f06f364d3a)
  Thanks [@benjie](https://github.com/benjie)! - Fix bugs in pgUnionAll
  connections relating to PageInfo

- Updated dependencies
  [[`dcc3d0355`](https://github.com/benjie/crystal/commit/dcc3d03558d28506260dcfc79e1a797b60ec1773),
  [`f75926f4b`](https://github.com/benjie/crystal/commit/f75926f4b9aee33adff8bdf6b1a4137582cb47ba),
  [`ca1526b70`](https://github.com/benjie/crystal/commit/ca1526b7028b0b9d506b6ccda7da046b64af1ab6),
  [`3426b0f4a`](https://github.com/benjie/crystal/commit/3426b0f4adb0c5d80c66e51c203214f06f364d3a)]:
  - graphile-build-pg@5.0.0-alpha.8
  - grafast@0.0.1-alpha.6
  - @dataplan/pg@0.0.1-alpha.7
  - grafserv@0.0.1-alpha.6
  - graphile-build@5.0.0-alpha.7

## 5.0.0-alpha.7

### Patch Changes

- [#335](https://github.com/benjie/crystal/pull/335)
  [`ef8432511`](https://github.com/benjie/crystal/commit/ef84325111416a9663417bb58ec664998040cf7c)
  Thanks [@benjie](https://github.com/benjie)! - Have ref fields support
  ordering and filtering.

- [#336](https://github.com/benjie/crystal/pull/336)
  [`24822d0dc`](https://github.com/benjie/crystal/commit/24822d0dc87d41f0b0737d6e00cf4022de4bab5e)
  Thanks [@benjie](https://github.com/benjie)! - Fix over-cautious throw when
  dealing with recursive inputs.

- Updated dependencies
  [[`ef8432511`](https://github.com/benjie/crystal/commit/ef84325111416a9663417bb58ec664998040cf7c),
  [`86e503d78`](https://github.com/benjie/crystal/commit/86e503d785626ad9a2e91ec2e70b272dd632d425),
  [`2850e4732`](https://github.com/benjie/crystal/commit/2850e4732ff173347357dba048eaf3c1ef775497),
  [`24822d0dc`](https://github.com/benjie/crystal/commit/24822d0dc87d41f0b0737d6e00cf4022de4bab5e)]:
  - graphile-build-pg@5.0.0-alpha.7
  - grafast@0.0.1-alpha.5
  - graphile-build@5.0.0-alpha.6
  - @dataplan/pg@0.0.1-alpha.6
  - grafserv@0.0.1-alpha.5

## 5.0.0-alpha.6

### Patch Changes

- [#334](https://github.com/benjie/crystal/pull/334)
  [`1ea7acdf5`](https://github.com/benjie/crystal/commit/1ea7acdf5cbf39c876d5a7990ff456eb0803ac0b)
  Thanks [@benjie](https://github.com/benjie)! - Tweak peerDependencies

- Updated dependencies
  [[`1ea7acdf5`](https://github.com/benjie/crystal/commit/1ea7acdf5cbf39c876d5a7990ff456eb0803ac0b)]:
  - graphile-build-pg@5.0.0-alpha.6
  - @dataplan/pg@0.0.1-alpha.5

## 5.0.0-alpha.5

### Patch Changes

- Updated dependencies
  [[`45dcf3a8f`](https://github.com/benjie/crystal/commit/45dcf3a8fd8bad5c8b82a7cbff2db4dacb916950),
  [`f34bd5a3c`](https://github.com/benjie/crystal/commit/f34bd5a3c353693b86a0307357a3620110700e1c)]:
  - grafast@0.0.1-alpha.4
  - @dataplan/pg@0.0.1-alpha.4
  - ruru@2.0.0-alpha.4
  - grafserv@0.0.1-alpha.4
  - graphile-build@5.0.0-alpha.5
  - graphile-build-pg@5.0.0-alpha.5

## 5.0.0-alpha.4

### Patch Changes

- [#332](https://github.com/benjie/crystal/pull/332)
  [`faa1c9eaa`](https://github.com/benjie/crystal/commit/faa1c9eaa25cbd6f0e25635f6a100d0dc9be6106)
  Thanks [@benjie](https://github.com/benjie)! - Adjust dependencies and
  peerDependencies and peerDependenciesMeta.

- Updated dependencies
  [[`faa1c9eaa`](https://github.com/benjie/crystal/commit/faa1c9eaa25cbd6f0e25635f6a100d0dc9be6106)]:
  - graphile-build-pg@5.0.0-alpha.4
  - graphile-build@5.0.0-alpha.4
  - @dataplan/pg@0.0.1-alpha.3

## 5.0.0-alpha.3

### Patch Changes

- [`7f857950a`](https://github.com/benjie/crystal/commit/7f857950a7e4ec763c936eb6bd1fb77824041d71)
  Thanks [@benjie](https://github.com/benjie)! - Upgrade to the latest
  TypeScript/tslib

- [`9605165d5`](https://github.com/benjie/crystal/commit/9605165d5857c97053778275836b95bf19c0b1c9)
  Thanks [@benjie](https://github.com/benjie)! - Fix naming conflict that occurs
  with `@enum` smart tag when not using `@enumName`. New `enumTableEnum`
  inflector.
- Updated dependencies
  [[`21e95326d`](https://github.com/benjie/crystal/commit/21e95326d72eaad7a8860c4c21a11736191f169b),
  [`98ae00f59`](https://github.com/benjie/crystal/commit/98ae00f59a8ab3edc5718ad8437a0dab734a7d69),
  [`2389f47ec`](https://github.com/benjie/crystal/commit/2389f47ecf3b708f1085fdeb818eacaaeb257a2d),
  [`2fe247f75`](https://github.com/benjie/crystal/commit/2fe247f751377e18b3d6809cba39a01aa1602dbc),
  [`e91ee201d`](https://github.com/benjie/crystal/commit/e91ee201d80d3b32e4e632b101f4c25362a1a05b),
  [`865bec590`](https://github.com/benjie/crystal/commit/865bec5901f666e147f5d4088152d1f0d2584827),
  [`7f857950a`](https://github.com/benjie/crystal/commit/7f857950a7e4ec763c936eb6bd1fb77824041d71),
  [`9605165d5`](https://github.com/benjie/crystal/commit/9605165d5857c97053778275836b95bf19c0b1c9),
  [`d39a5d409`](https://github.com/benjie/crystal/commit/d39a5d409ffe1a5855740ecbff1ad11ec0bf6660)]:
  - graphile-export@0.0.2-alpha.2
  - @graphile/lru@5.0.0-alpha.2
  - grafast@0.0.1-alpha.3
  - ruru@2.0.0-alpha.3
  - @dataplan/pg@0.0.1-alpha.3
  - grafserv@0.0.1-alpha.3
  - graphile-build@5.0.0-alpha.3
  - graphile-build-pg@5.0.0-alpha.3
  - graphile-config@0.0.1-alpha.2
  - pg-introspection@0.0.1-alpha.2

## 5.0.0-alpha.2

### Patch Changes

- [#305](https://github.com/benjie/crystal/pull/305)
  [`3cf35fdb4`](https://github.com/benjie/crystal/commit/3cf35fdb41d08762e9ff838a55dd7fc6004941f8)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 Ruru is now a CommonJS
  module, no longer an ESM module.

  Ruru CLI now reads options from a `graphile.config.ts` file if present.

  It's now possible to customize the HTML that Ruru is served with (specifically
  the meta, title, stylesheets, header JS, body content, body JS, and init
  script), either via configuration:

  ```ts
  import { defaultHTMLParts } from "ruru/server";

  const preset: GraphileConfig.Preset = {
    //...
    ruru: {
      htmlParts: {
        titleTag: "<title>GraphiQL with Grafast support - Ruru!</title>",
        metaTags:
          defaultHTMLParts.metaTags +
          `<meta name="viewport" content="width=device-width, initial-scale=1" />`,
      },
    },
  };
  ```

  or via a plugin, which allows you to change it on a per-request (per-user)
  basis:

  ```ts
  const RuruMetaPlugin: GraphileConfig.Plugin = {
    name: "RuruMetaPlugin",
    version: "0.0.0",
    grafserv: {
      hooks: {
        ruruHTMLParts(_info, parts, extra) {
          // extra.request gives you access to request details, so you can customize `parts` for the user

          parts.metaTags += `<meta name="viewport" content="width=device-width, initial-scale=1" />`;
        },
      },
    },
  };
  ```

- [#307](https://github.com/benjie/crystal/pull/307)
  [`7c45eaf4e`](https://github.com/benjie/crystal/commit/7c45eaf4ed6edf3b9e7bb17846d553f5504e0fb4)
  Thanks [@benjie](https://github.com/benjie)! - 🚨
  'application/x-www-form-urlencoded' is now opt-in (unless you're using the V4
  preset).

  CSRF and CORS are tricky topics. When you use PostGraphile as part of a larger
  system, it's your responsibility to ensure that you don't open yourself up to
  CSRF/etc issues (e.g. by using CSRF/XSRF tokens, by using `SameSite` cookie
  policies, by checking the `Origin` of requests, or by using a combination of
  these or other techniques).

  Out of the box, PostGraphile does not use cookies, so any cross-origin
  requests are harmless because an attacker without the actual user token in
  hand can only execute unauthenticated requests.

  However, once cookies (and sessions) enter the equation, suddenly CSRF becomes
  a risk. Normally you cannot submit an `Content-Type: application/json` request
  cross origins (unless you've enabled CORS), so this content type doesn't open
  CSRF issues on its own, but `Content-Type: application/x-www-form-urlencoded`
  can be submitted cross origins without CORS policies. The attacker won't be
  able to view the response, but that doesn't mean they can't cause havoc by
  triggering dangerous mutations using the user's credentials.

  We've decided to take the stance of making `application/x-www-form-urlencoded`
  opt-in; you can opt-in via your graphile.config.ts (or equivalent) like so:

  ```ts
  import { DEFAULT_ALLOWED_REQUEST_CONTENT_TYPES } from "grafserv";

  const preset: GraphileConfig.Preset = {
    //...

    grafserv: {
      //...

      allowedRequestContentTypes: [
        ...DEFAULT_ALLOWED_REQUEST_CONTENT_TYPES,
        "application/x-www-form-urlencoded",
      ],
    },
  };
  ```

  If you're using the V4 preset then we pull in the V4 behavior of enabling this
  content type by default (since you presumably already have protections in
  place); however we recommend disabling this media type if you're not using it:

  ```ts
  import { DEFAULT_ALLOWED_REQUEST_CONTENT_TYPES } from "grafserv";

  const preset: GraphileConfig.Preset = {
    //... extends V4 preset ...

    grafserv: {
      //...

      allowedRequestContentTypes: DEFAULT_ALLOWED_REQUEST_CONTENT_TYPES,
    },
  };
  ```

  Note that this media type is not currently part of the
  [GraphQL-over-HTTP specification](https://graphql.github.io/graphql-over-http/draft/#sec-Media-Types)
  so disabling it does not make your server non-compliant.

- Updated dependencies
  [[`3cf35fdb4`](https://github.com/benjie/crystal/commit/3cf35fdb41d08762e9ff838a55dd7fc6004941f8),
  [`7c45eaf4e`](https://github.com/benjie/crystal/commit/7c45eaf4ed6edf3b9e7bb17846d553f5504e0fb4),
  [`3df3f1726`](https://github.com/benjie/crystal/commit/3df3f17269bb896cdee90ed8c4ab46fb821a1509)]:
  - grafserv@0.0.1-alpha.2
  - ruru@2.0.0-alpha.2
  - grafast@0.0.1-alpha.2
  - @dataplan/pg@0.0.1-alpha.2
  - graphile-build-pg@5.0.0-alpha.2
  - graphile-build@5.0.0-alpha.2

## 5.0.0-alpha.1

### Patch Changes

- [`759ad403d`](https://github.com/benjie/crystal/commit/759ad403d71363312c5225c165873ae84b8a098c)
  Thanks [@benjie](https://github.com/benjie)! - Alpha release - see
  https://postgraphile.org/news/2023-04-26-version-5-alpha

- Updated dependencies
  [[`759ad403d`](https://github.com/benjie/crystal/commit/759ad403d71363312c5225c165873ae84b8a098c)]:
  - @dataplan/pg@0.0.1-alpha.1
  - grafast@0.0.1-alpha.1
  - grafserv@0.0.1-alpha.1
  - ruru@2.0.0-alpha.1
  - graphile-build@5.0.0-alpha.1
  - graphile-build-pg@5.0.0-alpha.1
  - graphile-config@0.0.1-alpha.1
  - graphile-export@0.0.2-alpha.1
  - @graphile/lru@5.0.0-alpha.1
  - pg-introspection@0.0.1-alpha.1

## 5.0.0-1.3

### Patch Changes

- [#297](https://github.com/benjie/crystal/pull/297)
  [`90ed0cb7a`](https://github.com/benjie/crystal/commit/90ed0cb7a78479b85115cd1ce045ac253107b3eb)
  Thanks [@benjie](https://github.com/benjie)! - Overhaul websocket handling in
  Grafserv providing cleaner integration with Grafast.

- [#297](https://github.com/benjie/crystal/pull/297)
  [`56be761c2`](https://github.com/benjie/crystal/commit/56be761c29343e28ba4980c62c955b5adaef25c0)
  Thanks [@benjie](https://github.com/benjie)! - Grafserv now has a plugin
  system (via graphile-config), first plugin hook enables manipulating the
  incoming request body which is useful for persisted operations.
- Updated dependencies
  [[`90ed0cb7a`](https://github.com/benjie/crystal/commit/90ed0cb7a78479b85115cd1ce045ac253107b3eb),
  [`56be761c2`](https://github.com/benjie/crystal/commit/56be761c29343e28ba4980c62c955b5adaef25c0),
  [`8d270ead3`](https://github.com/benjie/crystal/commit/8d270ead3fa8331e28974aae052bd48ad537d1bf),
  [`1a012bdd7`](https://github.com/benjie/crystal/commit/1a012bdd7d3748ac9a4ca9b1f771876654988f25),
  [`b4eaf89f4`](https://github.com/benjie/crystal/commit/b4eaf89f401ca207de08770361d07903f6bb9cb0)]:
  - grafserv@0.0.1-1.3
  - grafast@0.0.1-1.3
  - graphile-config@0.0.1-1.2
  - graphile-build-pg@5.0.0-1.3
  - @dataplan/pg@0.0.1-1.3
  - graphile-build@5.0.0-1.3
  - ruru@2.0.0-1.2

## 5.0.0-1.2

### Patch Changes

- Updated dependencies
  [[`7dcb0e008`](https://github.com/benjie/crystal/commit/7dcb0e008bc3a60c9ef325a856d16e0baab0b9f0)]:
  - grafast@0.0.1-1.2
  - @dataplan/pg@0.0.1-1.2
  - grafserv@0.0.1-1.2
  - graphile-build@5.0.0-1.2
  - graphile-build-pg@5.0.0-1.2

## 5.0.0-1.1

### Patch Changes

- [#279](https://github.com/benjie/crystal/pull/279)
  [`2df36c5a1`](https://github.com/benjie/crystal/commit/2df36c5a1b228be50ed325962b334290e7e3e8a7)
  Thanks [@benjie](https://github.com/benjie)! - `description` moved out of
  `extensions` to live directly on all the relevant entities.

- [#279](https://github.com/benjie/crystal/pull/279)
  [`a73f9c709`](https://github.com/benjie/crystal/commit/a73f9c709959b9d6ddef18d714783f864a3d8e26)
  Thanks [@benjie](https://github.com/benjie)! -
  `PgConnectionArgFirstLastBeforeAfterPlugin` is now
  `PgFirstLastBeforeAfterArgsPlugin` (because it applies to lists as well as
  connections).
  `PgInsertStep`/`pgInsert()`/`PgUpdateStep`/`pgUpdate()`/`PgDeleteStep`/`pgDelete()`
  are now
  `PgInsertSingleStep`/`pgInsertSingle()`/`PgUpdateSingleStep`/`pgUpdateSingle()`/`PgDeleteSingleStep`/`pgDeleteSingle()`
  (to make space to add a future bulk API if we want to).
  `config.schema.orderByNullsLast` is now `config.schema.pgOrderByNullsLast` for
  consistency (V4 preset users are unaffected). Lots of field scopes in
  `graphile-build-pg` have been updated to incorporate `field` into their names.

- [#267](https://github.com/benjie/crystal/pull/267)
  [`159735204`](https://github.com/benjie/crystal/commit/15973520462d4a95e3cdf04fdacfc71ca851122f)
  Thanks [@benjie](https://github.com/benjie)! - Add formatting for SQL aliases

- [#270](https://github.com/benjie/crystal/pull/270)
  [`ef42d717c`](https://github.com/benjie/crystal/commit/ef42d717c38df7fddc1cd3a5b97dc8d68419417a)
  Thanks [@benjie](https://github.com/benjie)! - SQL is now generated in a
  slightly different way, helping PostgreSQL to optimize queries that have a
  batch size of 1. Also removes internal mapping code as we now simply append
  placeholder values rather than search and replacing a symbol (eradicates
  `queryValuesSymbol` and related hacks). If you manually issue queries through
  `PgExecutor` (_extremely_ unlikely!) then you'll want to check out PR #270 to
  see the differences.

- [#260](https://github.com/benjie/crystal/pull/260)
  [`d5312e6b9`](https://github.com/benjie/crystal/commit/d5312e6b968fbeb46d074b82a41b4bdbc166598c)
  Thanks [@benjie](https://github.com/benjie)! - TypeScript v5 is now required

- [#285](https://github.com/benjie/crystal/pull/285)
  [`bd37be707`](https://github.com/benjie/crystal/commit/bd37be7075804b1299e10dd2dcb4473159bb26f1)
  Thanks [@benjie](https://github.com/benjie)! - Single table inheritance no
  longer exposes non-shared columns via condition/order, and also only exposes
  the relationships on the types where they are appropriate.

- [#270](https://github.com/benjie/crystal/pull/270)
  [`f8954fb17`](https://github.com/benjie/crystal/commit/f8954fb17bbcb0f6633475d09924cdd9f94aaf23)
  Thanks [@benjie](https://github.com/benjie)! - `EXPLAIN ANALYZE` (for
  `SELECT`) and `EXPLAIN` (for other operations) support added. Currently
  requires `DEBUG="datasource:pg:PgExecutor:explain"` to be set. Publish this
  through all the way to Ruru.

- [#260](https://github.com/benjie/crystal/pull/260)
  [`96b0bd14e`](https://github.com/benjie/crystal/commit/96b0bd14ed9039d60612e75b3aeb63dcaef271d4)
  Thanks [@benjie](https://github.com/benjie)! - `PgSource` has been renamed to
  `PgResource`, `PgTypeCodec` to `PgCodec`, `PgEnumTypeCodec` to `PgEnumCodec`,
  `PgTypeColumn` to `PgCodecAttribute` (and similar for related
  types/interfaces). `source` has been replaced by `resource` in various of the
  APIs where it relates to a `PgResource`.

  `PgSourceBuilder` is no more, instead being replaced with `PgResourceOptions`
  and being built into the final `PgResource` via the new
  `makeRegistryBuilder`/`makeRegistry` functions.

  `build.input` no longer contains the `pgSources` directly, instead
  `build.input.pgRegistry.pgResources` should be used.

  The new registry system also means that various of the hooks in the gather
  phase have been renamed/replaced, there's a new `PgRegistryPlugin` plugin in
  the default preset. The only plugin that uses the `main` method in the
  `gather` phase is now `PgRegistryPlugin` - if you are using the `main`
  function for Postgres-related behaviors you should consider moving your logic
  to hooks instead.

  Plugin ordering has changed and thus the shape of the final schema is likely
  to change (please use `lexicographicSortSchema` on your before/after schemas
  when comparing).

  Relationships are now from a codec to a resource, rather than from resource to
  resource, so all the relationship inflectors (`singleRelation`,
  `singleRelationBackwards`, `_manyRelation`, `manyRelationConnection`,
  `manyRelationList`) now accept different parameters
  (`{registry, codec, relationName}` instead of `{source, relationaName}`).

  Significant type overhaul, most generic types no longer require generics to be
  explicitly passed in many circumstances. `PgSelectStep`, `PgSelectSingleStep`,
  `PgInsertStep`, `PgUpdateStep` and `PgDeleteStep` now all accept the resource
  as their single type parameter rather than accepting the 4 generics they did
  previously. `PgClassExpressionStep` now accepts just a codec and a resource as
  generics. `PgResource` and `PgCodec` have gained a new `TName extends string`
  generic at the very front that is used by the registry system to massively
  improve continuity of the types through all the various APIs.

  Fixed various issues in schema exporting, and detect more potential
  issues/oversights automatically.

  Fixes an RBAC bug when using superuser role for introspection.

- [#271](https://github.com/benjie/crystal/pull/271)
  [`d951897ee`](https://github.com/benjie/crystal/commit/d951897eea824acabdb17baab4bf900b4b3b842f)
  Thanks [@benjie](https://github.com/benjie)! - Add extensions.pg to Postgres
  function resources (makes it easier for plugins to hook them).

- [#270](https://github.com/benjie/crystal/pull/270)
  [`c564825f3`](https://github.com/benjie/crystal/commit/c564825f3fda0083e536154c4c34ce0b2948eba4)
  Thanks [@benjie](https://github.com/benjie)! - `set jit = 'off'` replaced with
  `set jit_optimize_above_cost = -1` so that JIT can still be used but heavy
  optimization costs are not incurred.

- [#286](https://github.com/benjie/crystal/pull/286)
  [`366b166dc`](https://github.com/benjie/crystal/commit/366b166dc88a340de7f092f92840b0fba1f03d60)
  Thanks [@benjie](https://github.com/benjie)! - Add detection for `@ref` that
  is missing `singular`, fix docs and test schema and add tests for same.

- [#271](https://github.com/benjie/crystal/pull/271)
  [`261eb520b`](https://github.com/benjie/crystal/commit/261eb520b33fe3673fe3a7712085e50291aed1e5)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 **RENAME ALL THE THINGS**

  The term 'source' was overloaded, and 'configs' was too vague, and
  'databaseName' was misleading, and 'source' behaviours actually applied to
  resources, and more. So, we've renamed lots of things as part of the API
  stabilization work. You're probably only affected by the first 2 bullet
  points.
  - `pgConfigs` -> `pgServices` (also applies to related `pgConfig` terms such
    as `makePgConfig` -> `makePgService`, `MakePgConfigOptions` ->
    `MakePgServiceOptions`, etc) - see your `graphile.config.ts` or equivalent
    file
  - All `*:source:*` behaviors are now `*:resource:*` behaviors (use regexp
    `/:source\b|\bsource:[a-z$]/` to find the places that need updating)
  - `PgDatabaseConfiguration` -> `PgServiceConfiguration`
  - `databaseName` -> `serviceName` (because it's not the name of the database,
    it's the name of the `pgServices` (which was `pgConfigs`) entry)
  - `PgResourceConfig::source` -> `PgResourceConfig.from` ('source' is
    overloaded, so use a more direct term)
  - `PgResource::source` -> `PgResource.from`
  - `PgSelectPlanJoin::source` -> `PgSelectPlanJoin.from`
  - `helpers.pgIntrospection.getDatabase` ->
    `helpers.pgIntrospection.getService`
  - `helpers.pgIntrospection.getExecutorForDatabase` ->
    `helpers.pgIntrospection.getExecutorForService`

- [#266](https://github.com/benjie/crystal/pull/266)
  [`395b4a2dd`](https://github.com/benjie/crystal/commit/395b4a2dd24044bad25f5e411a7a7cfa43883eef)
  Thanks [@benjie](https://github.com/benjie)! - The Grafast step class
  'execute' and 'stream' methods now have a new additional first argument
  `count` which indicates how many results they must return. This means we don't
  need to rely on the `values[0].length` trick to determine how many results to
  return, and thus we can pass through an empty tuple to steps that have no
  dependencies.

- [#268](https://github.com/benjie/crystal/pull/268)
  [`a14cf5f4c`](https://github.com/benjie/crystal/commit/a14cf5f4c233cd794eb4d3c6f2281e747d234a71)
  Thanks [@benjie](https://github.com/benjie)! - PgV4NoIgnoreIndexesPlugin is
  now PgIndexBehaviorsPlugin, moved to graphile-build-pg, and is enabled by
  default
- Updated dependencies
  [[`2df36c5a1`](https://github.com/benjie/crystal/commit/2df36c5a1b228be50ed325962b334290e7e3e8a7),
  [`c5d89d705`](https://github.com/benjie/crystal/commit/c5d89d7052dfaaf4c597c8c36858795fa7227b07),
  [`a73f9c709`](https://github.com/benjie/crystal/commit/a73f9c709959b9d6ddef18d714783f864a3d8e26),
  [`ae304b33c`](https://github.com/benjie/crystal/commit/ae304b33c7c5a04d36b552177ae24a7b7b522645),
  [`159735204`](https://github.com/benjie/crystal/commit/15973520462d4a95e3cdf04fdacfc71ca851122f),
  [`ef42d717c`](https://github.com/benjie/crystal/commit/ef42d717c38df7fddc1cd3a5b97dc8d68419417a),
  [`d5312e6b9`](https://github.com/benjie/crystal/commit/d5312e6b968fbeb46d074b82a41b4bdbc166598c),
  [`22ec50e36`](https://github.com/benjie/crystal/commit/22ec50e360d90de41c586c5c220438f780c10ee8),
  [`0f4709356`](https://github.com/benjie/crystal/commit/0f47093560cf4f8b1f215853bc91d7f6531278cc),
  [`c22dcde7b`](https://github.com/benjie/crystal/commit/c22dcde7b53af323d907b22a0a69924841072aa9),
  [`bd37be707`](https://github.com/benjie/crystal/commit/bd37be7075804b1299e10dd2dcb4473159bb26f1),
  [`f8954fb17`](https://github.com/benjie/crystal/commit/f8954fb17bbcb0f6633475d09924cdd9f94aaf23),
  [`96b0bd14e`](https://github.com/benjie/crystal/commit/96b0bd14ed9039d60612e75b3aeb63dcaef271d4),
  [`d951897ee`](https://github.com/benjie/crystal/commit/d951897eea824acabdb17baab4bf900b4b3b842f),
  [`fbf1da26a`](https://github.com/benjie/crystal/commit/fbf1da26a9208519ee58f7ac34dd7e569bf1f9e5),
  [`c564825f3`](https://github.com/benjie/crystal/commit/c564825f3fda0083e536154c4c34ce0b2948eba4),
  [`366b166dc`](https://github.com/benjie/crystal/commit/366b166dc88a340de7f092f92840b0fba1f03d60),
  [`261eb520b`](https://github.com/benjie/crystal/commit/261eb520b33fe3673fe3a7712085e50291aed1e5),
  [`395b4a2dd`](https://github.com/benjie/crystal/commit/395b4a2dd24044bad25f5e411a7a7cfa43883eef),
  [`a14cf5f4c`](https://github.com/benjie/crystal/commit/a14cf5f4c233cd794eb4d3c6f2281e747d234a71),
  [`f6e644bd3`](https://github.com/benjie/crystal/commit/f6e644bd35be1ee2b63c8636785a241d863b8b5d)]:
  - graphile-build-pg@5.0.0-1.1
  - @dataplan/pg@0.0.1-1.1
  - graphile-build@5.0.0-1.1
  - grafast@0.0.1-1.1
  - ruru@2.0.0-1.1
  - pg-introspection@0.0.1-1.1
  - graphile-config@0.0.1-1.1
  - graphile-export@0.0.2-1.1
  - grafserv@0.0.1-1.1
  - @graphile/lru@5.0.0-1.1

## 5.0.0-0.37

### Patch Changes

- [#257](https://github.com/benjie/crystal/pull/257)
  [`89d16c972`](https://github.com/benjie/crystal/commit/89d16c972f12659de091b0b866768cacfccc8f6b)
  Thanks [@benjie](https://github.com/benjie)! - PgClassSinglePlan is now
  enforced, users will be informed if plans return a step incompatible with the
  given GraphQL object type.

- [#257](https://github.com/benjie/crystal/pull/257)
  [`8f323bdc8`](https://github.com/benjie/crystal/commit/8f323bdc88e39924de50775891bd40f1acb9b7cf)
  Thanks [@benjie](https://github.com/benjie)! - When multiple versions of
  grafast or pg-sql2 are detected, a warning will be raised.

- [#257](https://github.com/benjie/crystal/pull/257)
  [`dd5464e39`](https://github.com/benjie/crystal/commit/dd5464e3986fcc917c8e2dadcec6bfe6bc451e56)
  Thanks [@benjie](https://github.com/benjie)! - `@omit read` on a column now
  omits constraints using that column, as it did in V4.
- Updated dependencies
  [[`89d16c972`](https://github.com/benjie/crystal/commit/89d16c972f12659de091b0b866768cacfccc8f6b),
  [`8f323bdc8`](https://github.com/benjie/crystal/commit/8f323bdc88e39924de50775891bd40f1acb9b7cf),
  [`9e7183c02`](https://github.com/benjie/crystal/commit/9e7183c02cb82d5f5c684c4f73962035e0267c83),
  [`fce77f40e`](https://github.com/benjie/crystal/commit/fce77f40efb194a3dfa7f38bfe20eb99e09efa70),
  [`612092359`](undefined)]:
  - grafast@0.0.1-0.23
  - graphile-build-pg@5.0.0-0.34
  - @dataplan/pg@0.0.1-0.28
  - ruru@2.0.0-0.13
  - grafserv@0.0.1-0.25
  - graphile-build@5.0.0-0.29

## 5.0.0-0.36

### Patch Changes

- [#233](https://github.com/benjie/crystal/pull/233)
  [`a50bc5be4`](https://github.com/benjie/crystal/commit/a50bc5be4b4be344203f4acd0ffd5ad8b90d89b8)
  Thanks [@benjie](https://github.com/benjie)! - Introduce new
  GraphQLObjectType_fields_field_args_arg and
  GraphQLInterfaceType_fields_field_args_arg hooks to resolve some plugin
  ordering issues.

- [#233](https://github.com/benjie/crystal/pull/233)
  [`11e7c12c5`](https://github.com/benjie/crystal/commit/11e7c12c5a3545ee24b5e39392fbec190aa1cf85)
  Thanks [@benjie](https://github.com/benjie)! - Solve mutation issue in plugin
  ordering code which lead to heisenbugs.

- [#233](https://github.com/benjie/crystal/pull/233)
  [`2f50a633a`](https://github.com/benjie/crystal/commit/2f50a633acab7c112413ec4576beeec2efef24df)
  Thanks [@benjie](https://github.com/benjie)! - Fix a bug where plugin ordering
  could result in update mutations not being created.

- [#233](https://github.com/benjie/crystal/pull/233)
  [`005e5cea0`](https://github.com/benjie/crystal/commit/005e5cea01224533282bc4d0f3516368fb8db81a)
  Thanks [@benjie](https://github.com/benjie)! - Eradicate
  PgSmartCommentsPlugin, it is no longer needed. Solves some plugin ordering
  issues.
- Updated dependencies
  [[`a50bc5be4`](https://github.com/benjie/crystal/commit/a50bc5be4b4be344203f4acd0ffd5ad8b90d89b8),
  [`6fb7ef449`](https://github.com/benjie/crystal/commit/6fb7ef4494b4f61b3b1aa36642e51eb9ec99a941),
  [`11e7c12c5`](https://github.com/benjie/crystal/commit/11e7c12c5a3545ee24b5e39392fbec190aa1cf85),
  [`2f50a633a`](https://github.com/benjie/crystal/commit/2f50a633acab7c112413ec4576beeec2efef24df),
  [`005e5cea0`](https://github.com/benjie/crystal/commit/005e5cea01224533282bc4d0f3516368fb8db81a)]:
  - graphile-build@5.0.0-0.28
  - graphile-build-pg@5.0.0-0.33
  - graphile-config@0.0.1-0.6
  - grafast@0.0.1-0.22
  - grafserv@0.0.1-0.24
  - ruru@2.0.0-0.12
  - @dataplan/pg@0.0.1-0.27

## 5.0.0-0.35

### Patch Changes

- [#229](https://github.com/benjie/crystal/pull/229)
  [`f5a04cf66`](https://github.com/benjie/crystal/commit/f5a04cf66f220c11a6a82db8c1a78b1d91606faa)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 **BREAKING CHANGE**
  `hookArgs()` now accepts arguments in the same order as `grafast()`:
  `hookArgs(args, resolvedPreset, ctx)`. Please update all your `hookArgs`
  calls.

- [#229](https://github.com/benjie/crystal/pull/229)
  [`a06b8933f`](https://github.com/benjie/crystal/commit/a06b8933f9365627c2eab019af0c12393e29e509)
  Thanks [@benjie](https://github.com/benjie)! - Rename 'eventStreamRoute' to
  'eventStreamPath' for consistency with 'graphqlPath' and 'graphiqlPath'. V4
  preset unaffected.

- [#229](https://github.com/benjie/crystal/pull/229)
  [`ac6137bb6`](https://github.com/benjie/crystal/commit/ac6137bb60a34a3ebf5fad3c6ac153c95acb6158)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 PgRBACPlugin is now included
  in the default `graphile-build-pg` (and thus PostGraphile amber) preset. Users
  of the V4 preset are unaffected.

- [#229](https://github.com/benjie/crystal/pull/229)
  [`9edf7511a`](https://github.com/benjie/crystal/commit/9edf7511ae71928390213ff9c807b7cc7e3174fa)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 pgl.getServerParams() has
  been renamed to pgl.getSchemaResult()

- Updated dependencies
  [[`f5a04cf66`](https://github.com/benjie/crystal/commit/f5a04cf66f220c11a6a82db8c1a78b1d91606faa),
  [`13cfc7501`](https://github.com/benjie/crystal/commit/13cfc75019d42353c1e6be394c28c6ba61ab32d0),
  [`b795b3da5`](https://github.com/benjie/crystal/commit/b795b3da5f8e8f13c495be3a8cf71667f3d149f8),
  [`a06b8933f`](https://github.com/benjie/crystal/commit/a06b8933f9365627c2eab019af0c12393e29e509),
  [`b9a2236d4`](https://github.com/benjie/crystal/commit/b9a2236d43cc92e06085298e379de71f7fdedcb7),
  [`ac6137bb6`](https://github.com/benjie/crystal/commit/ac6137bb60a34a3ebf5fad3c6ac153c95acb6158)]:
  - grafast@0.0.1-0.21
  - @dataplan/pg@0.0.1-0.26
  - graphile-build-pg@5.0.0-0.32
  - ruru@2.0.0-0.11
  - grafserv@0.0.1-0.23
  - graphile-build@5.0.0-0.27

## 5.0.0-0.34

### Patch Changes

- [#226](https://github.com/benjie/crystal/pull/226)
  [`2a7c682f4`](https://github.com/benjie/crystal/commit/2a7c682f46ff916c040732d91510fb19f639955e)
  Thanks [@benjie](https://github.com/benjie)! - Enable websockets and add
  better compatibility with V4's pgSettings/additionalGraphQLContextFromRequest
  for websockets when using `makeV4Preset({subscriptions: true})`.

- [#226](https://github.com/benjie/crystal/pull/226)
  [`6a846e009`](https://github.com/benjie/crystal/commit/6a846e00945ba2dcea0cd89f5e6a8ecc5a32775d)
  Thanks [@benjie](https://github.com/benjie)! - Enable users to use Grafserv
  alongside other websocket-enabled entities in their final server.
- Updated dependencies [[`aac8732f9`](undefined),
  [`6a846e009`](https://github.com/benjie/crystal/commit/6a846e00945ba2dcea0cd89f5e6a8ecc5a32775d)]:
  - grafast@0.0.1-0.20
  - grafserv@0.0.1-0.22
  - @dataplan/pg@0.0.1-0.25
  - graphile-build@5.0.0-0.26
  - graphile-build-pg@5.0.0-0.31

## 5.0.0-0.33

### Patch Changes

- Updated dependencies
  [[`397e8bb40`](https://github.com/benjie/crystal/commit/397e8bb40fe3783995172356a39ab7cb33e3bd36)]:
  - grafast@0.0.1-0.19
  - @dataplan/pg@0.0.1-0.24
  - grafserv@0.0.1-0.21
  - graphile-build@5.0.0-0.25
  - graphile-build-pg@5.0.0-0.30

## 5.0.0-0.32

### Patch Changes

- [#220](https://github.com/benjie/crystal/pull/220)
  [`2abc58cf6`](https://github.com/benjie/crystal/commit/2abc58cf61e78e77b2ba44a875f0ef5b3f98b245)
  Thanks [@benjie](https://github.com/benjie)! - Convert a few more more options
  from V4 to V5.

  Explicitly remove query batching functionality, instead use HTTP2+ or
  websockets or similar.

  Add schema exporting.

- Updated dependencies
  [[`4c2b7d1ca`](https://github.com/benjie/crystal/commit/4c2b7d1ca1afbda1e47da22c346cc3b03d01b7f0),
  [`2abc58cf6`](https://github.com/benjie/crystal/commit/2abc58cf61e78e77b2ba44a875f0ef5b3f98b245),
  [`c8a56cdc8`](https://github.com/benjie/crystal/commit/c8a56cdc83390e5735beb9b90f004e7975cab28c),
  [`df8c06657`](https://github.com/benjie/crystal/commit/df8c06657e6f5a7d1444d86dc32fd750d1433223)]:
  - grafast@0.0.1-0.18
  - graphile-build@5.0.0-0.24
  - @dataplan/pg@0.0.1-0.23
  - grafserv@0.0.1-0.20
  - graphile-build-pg@5.0.0-0.29

## 5.0.0-0.31

### Patch Changes

- [#218](https://github.com/benjie/crystal/pull/218)
  [`f2c1423fb`](https://github.com/benjie/crystal/commit/f2c1423fbd6c354146a70a9a2ebabd97370b9b05)
  Thanks [@benjie](https://github.com/benjie)! - Option for `@foreignKey` smart
  tag to have unique auto-created for it to ease transition from V4:
  `{ gather: { pgFakeConstraintsAutofixForeignKeyUniqueness: true } }`

- [#219](https://github.com/benjie/crystal/pull/219)
  [`b58f5dfac`](https://github.com/benjie/crystal/commit/b58f5dfac6ead1efb8bb56b5cfdfd6a0040a60b5)
  Thanks [@benjie](https://github.com/benjie)! - Rename
  `GraphileBuild.GraphileBuildGatherOptions` to `GraphileBuild.GatherOptions`.
  Rename `GraphileBuild.GraphileBuildInflectionOptions` to
  `GraphileBuild.InflectionOptions`.
- Updated dependencies
  [[`f2c1423fb`](https://github.com/benjie/crystal/commit/f2c1423fbd6c354146a70a9a2ebabd97370b9b05),
  [`b58f5dfac`](https://github.com/benjie/crystal/commit/b58f5dfac6ead1efb8bb56b5cfdfd6a0040a60b5)]:
  - graphile-build-pg@5.0.0-0.28
  - graphile-build@5.0.0-0.23

## 5.0.0-0.30

### Patch Changes

- Updated dependencies [[`f48860d4f`](undefined)]:
  - grafast@0.0.1-0.17
  - graphile-build@5.0.0-0.22
  - @dataplan/pg@0.0.1-0.22
  - grafserv@0.0.1-0.19
  - graphile-build-pg@5.0.0-0.27

## 5.0.0-0.29

### Patch Changes

- [#214](https://github.com/benjie/crystal/pull/214)
  [`3ed7d3349`](https://github.com/benjie/crystal/commit/3ed7d334939e5e0ab2f63b2fde202884cc2daa74)
  Thanks [@benjie](https://github.com/benjie)! - @uniqueKey smart tag now
  converted via V4 preset to @unique.

- Updated dependencies
  [[`7e3bfef04`](https://github.com/benjie/crystal/commit/7e3bfef04ebb76fbde8273341ec92073b9e9f04d),
  [`df89aba52`](https://github.com/benjie/crystal/commit/df89aba524270e52f82987fcc4ab5d78ce180fc5),
  [`3ed7d3349`](https://github.com/benjie/crystal/commit/3ed7d334939e5e0ab2f63b2fde202884cc2daa74)]:
  - @dataplan/pg@0.0.1-0.21
  - grafast@0.0.1-0.16
  - graphile-build-pg@5.0.0-0.26
  - grafserv@0.0.1-0.18
  - graphile-build@5.0.0-0.21

## 5.0.0-0.28

### Patch Changes

- [`a8d26b30a`](undefined) - `ignoreReplaceIfNotExists` now truly ignores
  replacement inflectors. Better handle disabled NodePlugin.
- Updated dependencies [[`a8d26b30a`](undefined)]:
  - graphile-build-pg@5.0.0-0.25

## 5.0.0-0.27

### Patch Changes

- [`5812ad277`](undefined) - Deal better with NodePlugin being disabled.

- Updated dependencies [[`5812ad277`](undefined)]:
  - graphile-build-pg@5.0.0-0.24

## 5.0.0-0.26

### Patch Changes

- [#210](https://github.com/benjie/crystal/pull/210)
  [`2fb5001b4`](https://github.com/benjie/crystal/commit/2fb5001b4aaac07942b2e9b0398a996f9aa8b15d)
  Thanks [@benjie](https://github.com/benjie)! - retryOnInitFail implemented,
  and bug in introspection cache on error resolved.

- [#210](https://github.com/benjie/crystal/pull/210)
  [`2bd4b619e`](https://github.com/benjie/crystal/commit/2bd4b619ee0f6054e14da3ac4885ec55d944cd99)
  Thanks [@benjie](https://github.com/benjie)! - Add
  `extensions.pg = { databaseName, schemaName, name }` to various DB-derived
  resources (codecs, sources, etc); this replaces the `originalName` temporary
  solution that we had previously.

- [#210](https://github.com/benjie/crystal/pull/210)
  [`b523118fe`](https://github.com/benjie/crystal/commit/b523118fe6217c027363fea91252a3a1764e17df)
  Thanks [@benjie](https://github.com/benjie)! - Replace BaseGraphQLContext with
  Grafast.Context throughout.

- Updated dependencies
  [[`2fb5001b4`](https://github.com/benjie/crystal/commit/2fb5001b4aaac07942b2e9b0398a996f9aa8b15d),
  [`2bd4b619e`](https://github.com/benjie/crystal/commit/2bd4b619ee0f6054e14da3ac4885ec55d944cd99),
  [`b523118fe`](https://github.com/benjie/crystal/commit/b523118fe6217c027363fea91252a3a1764e17df),
  [`461c03b72`](https://github.com/benjie/crystal/commit/461c03b72477821ec26cbf703011542e453d083c)]:
  - graphile-build@5.0.0-0.20
  - graphile-build-pg@5.0.0-0.23
  - @dataplan/pg@0.0.1-0.20
  - grafast@0.0.1-0.15
  - grafserv@0.0.1-0.17

## 5.0.0-0.25

### Patch Changes

- [`9a6b18fd9`](undefined) - Give postgraphile() a named return type and export
  the V4 plugins from the V4 preset.

## 5.0.0-0.24

### Patch Changes

- [#207](https://github.com/benjie/crystal/pull/207)
  [`c850dd4ec`](https://github.com/benjie/crystal/commit/c850dd4ec0e42e37122f5bca55a079b53bfd895e)
  Thanks [@benjie](https://github.com/benjie)! - Rename 'preset.server' to
  'preset.grafserv'.

- [#207](https://github.com/benjie/crystal/pull/207)
  [`afa0ea5f6`](https://github.com/benjie/crystal/commit/afa0ea5f6c508d9a0ba5946ab153b13ddbd274a0)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug in subscriptions where
  termination of underlying stream wouldn't terminate the subscription.

- [#206](https://github.com/benjie/crystal/pull/206)
  [`851b78ef2`](https://github.com/benjie/crystal/commit/851b78ef20d430164507ec9b3f41a5a0b8a18ed7)
  Thanks [@benjie](https://github.com/benjie)! - Grafserv now masks untrusted
  errors by default; trusted errors are constructed via GraphQL's GraphQLError
  or Grafast's SafeError.
- Updated dependencies
  [[`d76043453`](https://github.com/benjie/crystal/commit/d7604345362c58bf7eb43ef1ac1795a2ac22ae79),
  [`c850dd4ec`](https://github.com/benjie/crystal/commit/c850dd4ec0e42e37122f5bca55a079b53bfd895e),
  [`afa0ea5f6`](https://github.com/benjie/crystal/commit/afa0ea5f6c508d9a0ba5946ab153b13ddbd274a0),
  [`92c2378f2`](https://github.com/benjie/crystal/commit/92c2378f297cc917f542b126e1cdddf58e1f0fc3),
  [`851b78ef2`](https://github.com/benjie/crystal/commit/851b78ef20d430164507ec9b3f41a5a0b8a18ed7),
  [`384b3594f`](https://github.com/benjie/crystal/commit/384b3594f543d113650c1b6b02b276360dd2d15f)]:
  - grafast@0.0.1-0.14
  - grafserv@0.0.1-0.16
  - @dataplan/pg@0.0.1-0.19
  - graphile-build@5.0.0-0.19
  - graphile-build-pg@5.0.0-0.22

## 5.0.0-0.23

### Patch Changes

- [#201](https://github.com/benjie/crystal/pull/201)
  [`dca706ad9`](https://github.com/benjie/crystal/commit/dca706ad99b1cd2b98872581b86bd4b22c7fd5f4)
  Thanks [@benjie](https://github.com/benjie)! - JSON now works how most users
  would expect it to.

- Updated dependencies
  [[`a14bd2288`](https://github.com/benjie/crystal/commit/a14bd2288532b0977945d1c0508e51baef6dba2b),
  [`dca706ad9`](https://github.com/benjie/crystal/commit/dca706ad99b1cd2b98872581b86bd4b22c7fd5f4)]:
  - @dataplan/pg@0.0.1-0.18
  - graphile-build@5.0.0-0.18
  - graphile-build-pg@5.0.0-0.21

## 5.0.0-0.22

### Patch Changes

- Updated dependencies [[`e5b664b6f`](undefined)]:
  - @dataplan/pg@0.0.1-0.17
  - grafast@0.0.1-0.13
  - graphile-build-pg@5.0.0-0.20
  - grafserv@0.0.1-0.15
  - graphile-build@5.0.0-0.17

## 5.0.0-0.21

### Patch Changes

- [#200](https://github.com/benjie/crystal/pull/200)
  [`1e5671cdb`](https://github.com/benjie/crystal/commit/1e5671cdbbf9f4600b74c43eaa7e33b7bfd75fb9)
  Thanks [@benjie](https://github.com/benjie)! - Add support for websocket
  GraphQL subscriptions (via graphql-ws) to grafserv and PostGraphile (currently
  supporting Node, Express, Koa and Fastify)

- [#200](https://github.com/benjie/crystal/pull/200)
  [`5b634a78e`](https://github.com/benjie/crystal/commit/5b634a78e51816071447aceb1edfb813d77d563b)
  Thanks [@benjie](https://github.com/benjie)! - Standardize on `serv.addTo`
  interface, even for Node

- Updated dependencies
  [[`4f5d5bec7`](https://github.com/benjie/crystal/commit/4f5d5bec72f949b17b39cd07acc848ce7a8bfa36),
  [`e11698473`](https://github.com/benjie/crystal/commit/e1169847303790570bfafa07eb25d8fce53a0391),
  [`1e5671cdb`](https://github.com/benjie/crystal/commit/1e5671cdbbf9f4600b74c43eaa7e33b7bfd75fb9),
  [`fb40bd97b`](https://github.com/benjie/crystal/commit/fb40bd97b8a36da91c6b08e0ce67f1a9419ad91f),
  [`a1158d83e`](https://github.com/benjie/crystal/commit/a1158d83e2d26f7da0182ec2b651f7f1ec202f14),
  [`5b634a78e`](https://github.com/benjie/crystal/commit/5b634a78e51816071447aceb1edfb813d77d563b),
  [`25f5a6cbf`](https://github.com/benjie/crystal/commit/25f5a6cbff6cd5a94ebc4f411f7fa89c209fc383)]:
  - @dataplan/pg@0.0.1-0.16
  - grafast@0.0.1-0.12
  - ruru@2.0.0-0.10
  - grafserv@0.0.1-0.14
  - graphile-build@5.0.0-0.16
  - graphile-build-pg@5.0.0-0.19

## 5.0.0-0.20

### Patch Changes

- [`0ab95d0b1`](undefined) - Update sponsors.

- [#196](https://github.com/benjie/crystal/pull/196)
  [`af9bc38c8`](https://github.com/benjie/crystal/commit/af9bc38c86dddfa776e5d8db117b5cb35dbe2cd7)
  Thanks [@benjie](https://github.com/benjie)! - Allow passing `pool` directly
  to `makePgConfig`.

- [#190](https://github.com/benjie/crystal/pull/190)
  [`652cf1073`](https://github.com/benjie/crystal/commit/652cf107316ea5832f69c6a55574632187f5c876)
  Thanks [@benjie](https://github.com/benjie)! - 🚨 Breaking changes around
  types and postgres configuration:
  - `GraphileBuild.GraphileResolverContext` renamed to `Grafast.Context`
  - `GraphileConfig.GraphQLRequestContext` renamed to `Grafast.RequestContext`
  - `Grafast.PgDatabaseAdaptorOptions` renaed to
    `GraphileConfig.PgDatabaseAdaptorOptions`
  - `@dataplan/pg/adaptors/node-postgres` is now `@dataplan/pg/adaptors/pg` due
    to the bizarre naming of PostgreSQL clients on npm - we've decided to use
    the module name as the unique identifier
  - `makePgConfigs`:
    - is now `makePgConfig` (singular) - so you'll need to wrap it in an array
      where you use it
    - no longer exported by `@dataplan/pg` (because it depended on `pg`) -
      instead each adaptor exposes this helper - so import from
      `@dataplan/pg/adaptors/node-postgres`
    - accepts an object parameter containing
      `{connectionString, schemas, superuserConnectionString}`, rather than
      multiple string parameters
  - `makeNodePostgresWithPgClient` -> `makePgAdaptorWithPgClient`
  - `postgraphile` CLI will now try and respect the adaptor stated in your
    preset when overriding connection arguments
  - Removed `Grafast.RequestContext.httpRequest` and instead use
    `Grafast.RequestContext.node.req/res`; all server adaptors should implement
    this if appropriate

- [#192](https://github.com/benjie/crystal/pull/192)
  [`80091a8e0`](https://github.com/benjie/crystal/commit/80091a8e0343a162bf2b60cf619267a874a67e60)
  Thanks [@benjie](https://github.com/benjie)! - - Conflicts in `pgConfigs`
  (e.g. multiple sources using the same 'name') now detected and output
  - Fix defaults for `pgSettingsKey` and `withPgClientKey` based on config name
  - `makePgConfig` now allows passing `pgSettings` callback and
    `pgSettingsForIntrospection` config object
  - Multiple postgres sources now works nicely with multiple `makePgConfig`
    calls
- Updated dependencies [[`0ab95d0b1`](undefined),
  [`af9bc38c8`](https://github.com/benjie/crystal/commit/af9bc38c86dddfa776e5d8db117b5cb35dbe2cd7),
  [`4783bdd7c`](https://github.com/benjie/crystal/commit/4783bdd7cc28ac8b497fdd4d6f1024d80cb432ef),
  [`652cf1073`](https://github.com/benjie/crystal/commit/652cf107316ea5832f69c6a55574632187f5c876),
  [`752ec9c51`](https://github.com/benjie/crystal/commit/752ec9c516add7c4617b426e97eccd1d4e5b7833),
  [`80091a8e0`](https://github.com/benjie/crystal/commit/80091a8e0343a162bf2b60cf619267a874a67e60)]:
  - @dataplan/pg@0.0.1-0.15
  - grafast@0.0.1-0.11
  - grafserv@0.0.1-0.13
  - graphile-build@5.0.0-0.15
  - graphile-build-pg@5.0.0-0.18
  - graphile-config@0.0.1-0.5
  - pg-introspection@0.0.1-0.3
  - ruru@2.0.0-0.9

## 5.0.0-0.19

### Patch Changes

- [`72bf5f535`](undefined) - Overhaul the behavior system (see
  https://postgraphile.org/postgraphile/next/behavior).
  - Adds `schema.defaultBehavior` configuration option to save having to write a
    plugin for such a simple task
  - Changes a bunch of behavior strings:
    - `(query|singularRelation|manyRelation|queryField|typeField):(list|connection|single)`
      -> `$1:source:$2` (e.g. `query:list` -> `query:source:list`)
  - Checks for more specific behaviors, e.g. `source:update` or
    `constraint:source:update` or `attribute:update` rather than just `update`
  - Updates every change to `getBehavior` so that it follows the relevant chain
    (e.g. codec -> source -> relation for relations, similar for other types)
  - More helpful error message when `-insert` prevents functions with input
    arguments working
  - Throw an error if you try and use "create" scope (because we use
    insert/update/delete not create/update/delete)

- Updated dependencies [[`72bf5f535`](undefined)]:
  - graphile-build@5.0.0-0.14
  - graphile-build-pg@5.0.0-0.17

## 5.0.0-0.18

### Patch Changes

- [#184](https://github.com/benjie/crystal/pull/184)
  [`842f6ccbb`](https://github.com/benjie/crystal/commit/842f6ccbb3c9bd0c101c4f4df31c5ed1aea9b2ab)
  Thanks [@benjie](https://github.com/benjie)! - Handle array-to-object issue in
  graphile-config when multiple presets set an array key.
- Updated dependencies
  [[`842f6ccbb`](https://github.com/benjie/crystal/commit/842f6ccbb3c9bd0c101c4f4df31c5ed1aea9b2ab)]:
  - graphile-config@0.0.1-0.4
  - grafast@0.0.1-0.10
  - grafserv@0.0.1-0.12
  - ruru@2.0.0-0.8
  - graphile-build@5.0.0-0.13
  - graphile-build-pg@5.0.0-0.16
  - @dataplan/pg@0.0.1-0.14

## 5.0.0-0.17

### Patch Changes

- [#183](https://github.com/benjie/crystal/pull/183)
  [`ebb24895c`](https://github.com/benjie/crystal/commit/ebb24895c3ee05c670ffb6c9b4fa4bd1328d9005)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug when handling stable
  void functions

- [#181](https://github.com/benjie/crystal/pull/181)
  [`d3cba220c`](https://github.com/benjie/crystal/commit/d3cba220c5acb52bb45f1f82f599dd13e0340e65)
  Thanks [@benjie](https://github.com/benjie)! - `*FieldName` smart tags are now
  used verbatim rather than being piped through `inflection.camelCase(...)` -
  you've explicitly stated a 'field name' so we should use that. This may be a
  breaking change for you if your field names are currently different
  before/after they are camelCase'd.

- [#183](https://github.com/benjie/crystal/pull/183)
  [`3eb9da95e`](https://github.com/benjie/crystal/commit/3eb9da95e6834d687972b112ee0c12b01c7d11c2)
  Thanks [@benjie](https://github.com/benjie)! - Fix potential construction loop
  on failure to construct a type

- Updated dependencies
  [[`ebb24895c`](https://github.com/benjie/crystal/commit/ebb24895c3ee05c670ffb6c9b4fa4bd1328d9005),
  [`d3cba220c`](https://github.com/benjie/crystal/commit/d3cba220c5acb52bb45f1f82f599dd13e0340e65),
  [`3eb9da95e`](https://github.com/benjie/crystal/commit/3eb9da95e6834d687972b112ee0c12b01c7d11c2)]:
  - graphile-build-pg@5.0.0-0.15
  - graphile-build@5.0.0-0.12

## 5.0.0-0.16

### Patch Changes

- [#178](https://github.com/benjie/crystal/pull/178)
  [`1b040b3ba`](https://github.com/benjie/crystal/commit/1b040b3bad10ea42b01134e6bddaefaf604936c0)
  Thanks [@benjie](https://github.com/benjie)! - `@omit` and similar smart tags
  are now processed on `@foreignKey` and other fake constraints.

- [#176](https://github.com/benjie/crystal/pull/176)
  [`19e2961de`](https://github.com/benjie/crystal/commit/19e2961de67dc0b9601799bba256e4c4a23cc0cb)
  Thanks [@benjie](https://github.com/benjie)! - Better graphile.config.\*
  compatibility with ESM-emulation, so 'export default preset;' should work in
  TypeScript even if outputting to CommonJS.

- [#177](https://github.com/benjie/crystal/pull/177)
  [`6be68a53e`](https://github.com/benjie/crystal/commit/6be68a53e21940406a9fd629ee15cb1673497a6e)
  Thanks [@benjie](https://github.com/benjie)! - `@foreignFieldName` smart tag
  is now fed into the `inflection.connectionField(...)` or
  `inflection.listField(...)` inflector as appropriate. If you are using
  `@foreignSimpleFieldName` you may be able to delete that now; alternatively
  you should consider renaming `@foreignFieldName` to
  `@foreignConnectionFieldName` for consistency.
- Updated dependencies
  [[`1b040b3ba`](https://github.com/benjie/crystal/commit/1b040b3bad10ea42b01134e6bddaefaf604936c0),
  [`19e2961de`](https://github.com/benjie/crystal/commit/19e2961de67dc0b9601799bba256e4c4a23cc0cb),
  [`6be68a53e`](https://github.com/benjie/crystal/commit/6be68a53e21940406a9fd629ee15cb1673497a6e),
  [`11d6be65e`](https://github.com/benjie/crystal/commit/11d6be65e0da489f8ab3e3a8b8db145f8b2147ad)]:
  - graphile-build-pg@5.0.0-0.14
  - graphile-config@0.0.1-0.3
  - grafast@0.0.1-0.9
  - grafserv@0.0.1-0.11
  - graphile-build@5.0.0-0.11
  - ruru@2.0.0-0.7
  - @dataplan/pg@0.0.1-0.13

## 5.0.0-0.15

### Patch Changes

- Updated dependencies
  [[`208166269`](https://github.com/benjie/crystal/commit/208166269177d6e278b056e1c77d26a2d8f59f49)]:
  - grafast@0.0.1-0.8
  - @dataplan/pg@0.0.1-0.12
  - grafserv@0.0.1-0.10
  - graphile-build@5.0.0-0.10
  - graphile-build-pg@5.0.0-0.13

## 5.0.0-0.14

### Patch Changes

- [`af9f11f28`](https://github.com/benjie/crystal/commit/af9f11f289b0029442c6cf4ededf86ee823a26c3)
  Thanks [@benjie](https://github.com/benjie)! - 'preset.pgSources' renamed to
  'preset.pgConfigs' to avoid confusion with PgSource class and
  'input.pgSources' used for build.

- [`6ebe3a13e`](https://github.com/benjie/crystal/commit/6ebe3a13e563f2bd665b24a5c84bbfc5eba1cc0a)
  Thanks [@benjie](https://github.com/benjie)! - Enable omitting update/delete
  mutations using behaviors on unique constraints.

- [`0e440a862`](https://github.com/benjie/crystal/commit/0e440a862d29e8db40fd72413223a10de885ef46)
  Thanks [@benjie](https://github.com/benjie)! - Add new
  `--superuser-connection` option to allow installing watch fixtures as
  superuser.

- [`f7d885527`](https://github.com/benjie/crystal/commit/f7d8855276c3ab0bbcaf8505a1f2f6e872d53128)
  Thanks [@benjie](https://github.com/benjie)! - Fix bug in server startup
  message where preset.server.graphqlPath was not respected.
- Updated dependencies
  [[`af9f11f28`](https://github.com/benjie/crystal/commit/af9f11f289b0029442c6cf4ededf86ee823a26c3),
  [`6ebe3a13e`](https://github.com/benjie/crystal/commit/6ebe3a13e563f2bd665b24a5c84bbfc5eba1cc0a),
  [`0e440a862`](https://github.com/benjie/crystal/commit/0e440a862d29e8db40fd72413223a10de885ef46)]:
  - graphile-build-pg@5.0.0-0.12
  - graphile-build@5.0.0-0.9
  - @dataplan/pg@0.0.1-0.11

## 5.0.0-0.13

### Patch Changes

- Updated dependencies [[`a40fa6966`](undefined), [`677c8f5fc`](undefined),
  [`8f04af08d`](https://github.com/benjie/crystal/commit/8f04af08da68baf7b2b4d508eac0d2a57064da7b)]:
  - ruru@2.0.0-0.6
  - graphile-build@5.0.0-0.8
  - graphile-build-pg@5.0.0-0.11
  - pg-introspection@0.0.1-0.2
  - grafserv@0.0.1-0.9
  - grafast@0.0.1-0.7
  - @dataplan/pg@0.0.1-0.10

## 5.0.0-0.12

### Patch Changes

- [`c4213e91d`](undefined) - Add pgl.getResolvedPreset() API; fix Ruru
  respecting graphqlPath setting; replace 'instance' with 'pgl'/'serv' as
  appropriate; forbid subscriptions on GET
- Updated dependencies [[`c4213e91d`](undefined)]:
  - @dataplan/pg@0.0.1-0.9
  - grafserv@0.0.1-0.8
  - graphile-build-pg@5.0.0-0.10

## 5.0.0-0.11

### Patch Changes

- [`9b296ba54`](undefined) - More secure, more compatible, and lots of fixes
  across the monorepo

- Updated dependencies [[`9b296ba54`](undefined)]:
  - @dataplan/pg@0.0.1-0.8
  - grafast@0.0.1-0.6
  - grafserv@0.0.1-0.7
  - ruru@2.0.0-0.5
  - graphile-build@5.0.0-0.7
  - graphile-build-pg@5.0.0-0.9
  - graphile-config@0.0.1-0.2
  - pg-introspection@0.0.1-0.1

## 5.0.0-0.10

### Patch Changes

- Updated dependencies [[`cd37fd02a`](undefined)]:
  - grafast@0.0.1-0.5
  - graphile-build-pg@5.0.0-0.8
  - @dataplan/pg@0.0.1-0.7
  - grafserv@0.0.1-0.6
  - graphile-build@5.0.0-0.6

## 5.0.0-0.9

### Patch Changes

- Updated dependencies [[`768f32681`](undefined)]:
  - @dataplan/pg@0.0.1-0.6
  - grafast@0.0.1-0.4
  - grafserv@0.0.1-0.5
  - ruru@2.0.0-0.4
  - graphile-build@5.0.0-0.5
  - graphile-export@0.0.2-0.4
  - graphile-build-pg@5.0.0-0.7

## 5.0.0-0.8

### Patch Changes

- Updated dependencies [[`0983df3f6`](undefined)]:
  - ruru@2.0.0-0.3
  - grafserv@0.0.1-0.4
  - graphile-build-pg@5.0.0-0.6
  - @dataplan/pg@0.0.1-0.5

## 5.0.0-0.7

### Patch Changes

- [`d7b87b325`](undefined) - Fix importing presets

## 5.0.0-0.6

### Patch Changes

- Updated dependencies [[`9ebe3d860`](undefined)]:
  - @dataplan/pg@0.0.1-0.5
  - graphile-build-pg@5.0.0-0.6

## 5.0.0-0.5

### Patch Changes

- Updated dependencies [[`bf83f591d`](undefined)]:
  - @dataplan/pg@0.0.1-0.4
  - graphile-build-pg@5.0.0-0.5

## 5.0.0-0.4

### Patch Changes

- [`d11c1911c`](undefined) - Fix dependencies

- Updated dependencies [[`d11c1911c`](undefined)]:
  - @dataplan/pg@0.0.1-0.3
  - grafast@0.0.1-0.3
  - grafserv@0.0.1-0.3
  - ruru@2.0.0-0.2
  - graphile-build@5.0.0-0.4
  - graphile-build-pg@5.0.0-0.4
  - graphile-config@0.0.1-0.1
  - graphile-export@0.0.2-0.3

## 5.0.0-0.3

### Patch Changes

- Updated dependencies [[`6576bd37b`](undefined), [`25037fc15`](undefined)]:
  - ruru@2.0.0-0.1
  - @dataplan/pg@0.0.1-0.2
  - grafast@0.0.1-0.2
  - grafserv@0.0.1-0.2
  - graphile-build-pg@5.0.0-0.3
  - graphile-build@5.0.0-0.3
  - graphile-export@0.0.2-0.2

## 5.0.0-0.2

### Patch Changes

- Updated dependencies [[`55f15cf35`](undefined)]:
  - @dataplan/pg@0.0.1-0.1
  - grafast@0.0.1-0.1
  - graphile-build-pg@5.0.0-0.2
  - grafserv@0.0.1-0.1
  - graphile-build@5.0.0-0.2
  - graphile-export@0.0.2-0.1

## 5.0.0-0.1

### Patch Changes

- [#125](https://github.com/benjie/crystal/pull/125)
  [`91f2256b3`](https://github.com/benjie/crystal/commit/91f2256b3fd699bec19fc86f1ca79df057e58639)
  Thanks [@benjie](https://github.com/benjie)! - Initial changesets release

- Updated dependencies
  [[`91f2256b3`](https://github.com/benjie/crystal/commit/91f2256b3fd699bec19fc86f1ca79df057e58639)]:
  - ruru@2.0.0-0.0
  - @dataplan/pg@0.0.1-0.0
  - @graphile/lru@5.0.0-0.1
  - grafast@0.0.1-0.0
  - grafserv@0.0.1-0.0
  - graphile-build@5.0.0-0.1
  - graphile-build-pg@5.0.0-0.1
  - graphile-config@0.0.1-0.0
  - graphile-export@0.0.2-0.0
