---
name: crystal-performance-review
description: >-
  Assess speed and memory trade-offs in Crystal changes to schema building,
  planning, execution, batching or PostgreSQL fetching.
---

# Review performance and memory together

Identify the work the change saves, who pays for it, and how often. For example,
moving a list-item check to plan-time saves work per item, but creating executor
functions per output plan retains those functions for the life of every cached
operation plan. Compare with shared functions reading compact plan-specific
data.

- Pick a workload that benefits and a common workload that pays the cost.
  Examples include nullable object lists and flat scalar lists, or repeated and
  distinct composite keys. Verify that the fixture exercises the intended path.
  Loader function identity, for example, can determine whether loads batch.
- Locate the multiplier. Count catalogue scans per table, lookups per batch key
  or allocations per output item as appropriate. For a cache or index, identify
  its owner, expected reuse, cardinality and release point.
- Measure the affected phase on the requested base and branch with the same
  fixture, runtime and settings. Separate schema build, cold planning and warm
  execution when costs move between them. For close results, repeat with the run
  order reversed. The repository has a benchmark runner in `grafast/bench`.
- Distinguish temporary allocation pressure from retained memory. For a change
  to cached plans, prepare a representative mix of distinct operations, keep
  their plans live, and compare heap after GC at the same checkpoint. A tight
  loop executing a single prepared plan measures a different workload.
- For streaming, compare time to first payload and completion alongside SQL
  round trips, rows per fetch and buffering per request. Record row width,
  parent batch size and pagination settings where they affect the comparison.

Report the base and branch results per workload, including regressions. Give
enough fixture and command detail to repeat the comparison. Label estimates and
explain which speed or memory costs remain unmeasured.
