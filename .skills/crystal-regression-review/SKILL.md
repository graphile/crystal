---
name: crystal-regression-review
description: >-
  Review a Crystal branch against its requested base or verify reported
  regressions in a follow-up review using supported calls and repository
  fixtures.
---

# Review a branch or verify a finding

Read the cumulative diff against the requested base and the relevant changeset
to establish the intended behaviour. On a follow-up, start with what changed
since the previous review and reopen an accepted trade-off when new evidence
affects it.

- Reduce each suspected regression to a supported call, plan resolver or
  GraphQL operation. Check the API contract first. For example, custom steps
  track other steps through dependencies or refs. Saving a raw step ID across
  optimisation can invalidate the reproduction.
- Compare the same input, schema configuration and assertion on the base and
  branch. State the observed result on each. When execution is unavailable,
  identify the unverified assumption. For a fix, check that the regression
  assertion actually fails with the fix removed.
- For a Gra*fast* planner change, trace the step after hoisting or
  deduplication. Identify its layer plan and how the consuming bucket receives
  its value. Check a sibling path when it relies on the same assumption, such
  as a nullable boundary inside a polymorphic list.
- For PostgreSQL changes, read the result, SQL and plan snapshots for the
  affected fixture. Explain extra queries, redundant ordering or a stream
  becoming materialised even when the GraphQL data matches. Check deoptimised
  execution or `pgUnionAll` when the same change applies there.

Lead each finding with its trigger and observable impact. Point to the changed
code and the smallest test that distinguishes the behaviours. Identify
pre-existing issues separately so the reviewer can decide their scope.
