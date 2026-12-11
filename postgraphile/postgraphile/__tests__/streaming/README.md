# Testing incremental connection execution

The [connection query](./connection.graphql) selects up to 25 people and their
posts from the PostGraphile v4 kitchen-sink schema. Seven fragments can each be
skipped or deferred. Nodes and edges have independent stream conditions and
initial counts. The test applies patches in arrival order and compares the
assembled data with ordinary execution of the same selection.

From a built checkout with the PostgreSQL test template, run the suite with
`PGHOST` set for your installation.

```sh
yarn workspace postgraphile test:jest --runInBand streaming/connection
```

- The default suite exercises all 128 skip patterns. The seed determines which
  defer pattern accompanies each. CI and local runs use the first 8 hex digits
  of the tested commit SHA as the seed. To replay a CI sample on a different
  checkout, prefix the test command with `TEST_SEED=<printed number>` using the
  decimal value from the CI log.
- CI also runs the 100,001-row export with the default configuration. To run
  just that test locally, use the command in its name.

  ```sh
  POSTGRAPHILE_STREAM_LARGE=1 yarn workspace postgraphile test:jest --runInBand streaming/connection -t 100,001
  ```

- Set `POSTGRAPHILE_STREAM_SWEEP=all` when running the suite to exercise all
  16,384 combinations at `first: 2`. Failures report the variables and mask.

## Ordinary query benchmark

Build both checkouts, prepare the PostgreSQL test template, and run this from
the root of the checkout being measured. The script creates a temporary
database, seeds it from the v4 kitchen-sink fixture and uses it for both
checkouts.

```sh
node postgraphile/postgraphile/scripts/benchmark-ordinary.mjs /path/to/built/main
```

Each checkout runs in 3 fresh Node processes, alternating between checkouts. The
default run uses 25 warm-up requests and 400 timed cached requests per query.
Set `BENCH_STEADY=1` for 400 warm-ups and 3,000 timed cached requests. Both runs
measure cold planning with 60 fresh documents, sample allocations over a
separate 200 requests and measure retained heap over another 400 with GC before
and after. `coldPrepareMs` times the public `prepare()` call, including
execution context setup and variable coercion. Parsing and argument hooks run
before the timer starts. Cached latency and throughput include SQL.
