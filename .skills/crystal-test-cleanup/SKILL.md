---
name: crystal-test-cleanup
description: >-
  Prepare a Crystal PR for review by pruning development tests, consolidating
  coverage and keeping assertions that protect user contracts.
---

# Clean up tests before review

Once the implementation settles, review the cumulative diff against the
requested base. Remove development tests that have served their purpose. Prune
individual assertions and unused helpers where appropriate. In a review-only
task, recommend changes without editing.

## What would break for a caller?

Identify a realistic supported use and the failure each test would catch.
**Would the assertion survive a complete rewrite within this major version?**
Infer contracts from documentation, examples and ordinary programming
conventions. Changesets describe changes without establishing guarantees. Treat
library-provided values as read-only unless told otherwise, regardless of
whether the library freezes them. Gra*fast* step IDs are unique, but their type
and ordering can change.

- Cover representative uses of new APIs, including public types and experimental
  features. Evolve those tests with the intended contract. For fixes, prefer a
  reproduction that fails without the fix.
- For a pure optimisation, keep a new correctness test only if the final design
  increases a specific risk of breaking a contract, including during future
  maintenance. A bug encountered while iterating counts if the pattern that
  caused it remains. The test should pass before and after the optimisation. Try
  both when practical, especially if uncertain.
- Check existing coverage across packages, especially PostGraphile integration
  fixtures. Would the same failure already show up? If so, omit the duplicate.
  Extend a nearby case where a small change closes the gap.

## Reduce review and maintenance costs

- Generally trust application code to follow ordinary programming conventions.
  Cover realistic edge cases such as a rejected promise. Omit contrived cases
  such as a promise-like object whose `then` getter throws.
- Prefer integration or acceptance tests through public interfaces, even when
  that requires extra setup. For mutation ordering, let the second field report
  whether the first field's side effect completed. Leave the execution trace
  free to change.
- Assert the results and side effects callers can rely on. Check details such as
  cache keys, object identity or freezing only when the contract requires them.
- A real resolver or collection producer with controlled promises can exercise
  cancellation. Reserve mocks and isolated unit tests for unusual complexity.
- A test that calls an internal helper can keep passing after the public API
  stops using it. If testing through the public API is impractical, use a
  package-local internal import and assert observable behaviour. Avoid adding
  public API just to enable a test.
- In PostGraphile and `@dataplan/pg` fixtures, snapshots of data, errors, SQL
  and plans let reviewers spot changes to details that can legitimately vary
  between releases. Keep handwritten `##` assertions light and generally expect
  them to hold throughout the major version. Leave SQL text, parameter order and
  values free to change. Preserve deliberate query-count checks. Limit new ones
  to specific regressions or optimisations such as inlining, where a lower count
  can be the goal.
- Keep resource assertions rare. For example, check for fewer than 1,000
  promises for 1,000 items if per-item allocation is the risk. Allow small
  variations in overhead.
- Follow the package's runner and fixtures, preferring `node:test` where it
  fits. A compact comparison against ordinary execution can cover many
  combinations cheaply. If a sweep would substantially slow local runs, consider
  reproducible sampling, an opt-in sweep or CI limited to relevant changes.

## Finish the cleanup

Prefer rewriting an affected existing test in place so the contract change is
clear. Delete it if its purpose is obsolete. Leave unrelated tests alone. If
still uncertain, ask the maintainer before pruning. Explain the likely purpose
and the case for keeping or dropping the test.

Run the affected checks and review the resulting diff. Commit cleanup
separately, e.g. `Cleanup: remove tests of batch index internals`. Summarise
decisions briefly, grouping related removals and using at most one sentence per
deleted test.
