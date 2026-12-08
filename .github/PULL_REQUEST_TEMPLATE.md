## Summary

What this pull request changes, and why.

Closes #

## Kind of change

- [ ] Bug fix that changes no message, manifest or feed shape
- [ ] Documentation, tests or tooling only
- [ ] Protocol change, implementing the accepted proposal: docs/proposals/

## Checklist

- [ ] Every commit carries a `Signed-off-by` line (see CONTRIBUTING.md).
- [ ] `pnpm build`, `pnpm typecheck`, `pnpm lint`, `pnpm format:check` and `pnpm test` pass.
- [ ] Tests cover the change.
- [ ] `CHANGELOG.md` has an entry under `Unreleased`, if the change is visible to users.
- [ ] No frozen copy under `packages/protocol/test/frozen/` was regenerated, unless this pull
      request implements an accepted proposal, and the diff of the copy matches it.
- [ ] The JSON Schema files were regenerated (`pnpm --filter @synaplug/protocol schemas`) if a
      schema changed.
- [ ] The examples use neutral values, and no secret, personal data or local path.
