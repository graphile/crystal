---
name: crystal-diff-cleanup
description: >-
  Minimize the cumulative Crystal diff before opening a PR or requesting review.
  Trace moved code, restore names and comments, remove incidental edits and
  separate independently useful work.
---

# Clean up the diff before opening a PR

Run after [test cleanup](../crystal-test-cleanup/SKILL.md). In a review-only
task, recommend changes without editing, committing or creating branches.

Establish the PR's goal. Read every changed line against the requested target
branch (`git diff BASE...HEAD`), including tests, docs, metadata and config.
Include pending changes intended for the PR. Undo incidental edits within that
diff. Leave unrelated work alone. Respect maintainer edits and review requests.
Ask before undoing a change that looks deliberate but whose purpose is unclear.

## Make moved code easy to compare

For each deletion, ask **where did this go, or why is it no longer needed?**
Trace extractions, splits and moves across files. Compare the original and new
blocks side by side, allowing for indentation. For each remaining difference,
identify a reason beyond aesthetics.

- Restore the original identifiers, even for locals that became parameters. Keep
  intermediate variables, expressions, statement order and control flow where
  practical. Change what the new context requires. For example, replacing
  `.forEach()` with a `for` loop can turn a callback's `return` into `continue`
  while leaving the rest of the body intact.
- Keep names that still describe their role, even if the type or data structure
  changes. Avoid reusing an old name for a different role. Rename when the old
  name would mislead or collide. Apply current conventions to genuinely new
  code.
- Performance takes priority. Treat most Gra*fast* paths as hot. Preserve
  worthwhile optimisations and restore the old shape where the cost is
  negligible. Consider allocations and function calls. Use the
  [performance review skill](../crystal-performance-review/SKILL.md) to
  investigate uncertain trade-offs.

## Preserve context and personality

Move comments with their code. Keep the maintainer's wording, humour and
emphasis, including in error messages. A comment that seems obvious to you can
be a deliberate reminder. Correct inaccuracies or add useful detail with minimal
edits. Remove comments made obsolete by the change, including TODO or PERF notes
whose concern the change addresses.

Keep new comments that explain intent, constraints or why a tempting approach
failed. Remove narration of the implementation process. Put guidance for
reviewers in the PR description.

## Finish the cleanup

- Undo incidental formatting and import changes. Keep `import type` separate
  from value imports when adding imports. Leave unrelated mixed declarations
  alone. Retain required lint and formatting changes.
- Check that snapshot changes are intended. Leave expected churn alone. Don't
  tune the implementation just to shrink a snapshot diff unless specifically
  instructed to do so.
- Keep small, justified refactors in the PR when splitting them would add review
  overhead. If a substantial prerequisite can land independently and is
  straightforward to separate, prepare and verify it on a local branch from the
  target. Propose it for review first. Preserve the original work and published
  history. Offer to split uncertain cases. Suggest a separate PR for unrelated
  fixes and ask before dropping them. Cleanup alone doesn't authorize pushing or
  opening PRs.
- Run affected checks and reread the cumulative diff. Commit cleanup separately,
  e.g. `Cleanup: restore names and comments in moved code`. Summarize briefly.
