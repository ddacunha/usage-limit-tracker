# Backlog

## Open

- [ ] Watch upstream PR https://github.com/mattstrayer/usage-limit-tracker/pull/2 (Reyar-Comb, open since 2026-10-08): same usage API fix as ours. Once it merges, sync the fork from upstream and resolve the overlap in `src/extension.ts`, `test/extension.test.ts` and `README.md`. (added 2026-12-31)

- [ ] Watch our upstream PR https://github.com/mattstrayer/usage-limit-tracker/pull/3 (removes the hook file). Once it merges or closes, sync the fork and delete the `fix/load-extension-once` branch. If the maintainer wants older omp versions supported, switch to a guard against loading twice. (added 2026-12-31)

- [ ] Watch our upstream PR https://github.com/mattstrayer/usage-limit-tracker/pull/4 (one-line layout and aligned columns). Not run on pi, only checked against its 1.12.0 types. Once it merges or closes, sync the fork and delete the `feat/fit-and-align` branch. (added 2026-12-31)

## Done

- [x] Align the bars of all subscriptions in shared columns, at every terminal width. (2026-12-31)
- [x] Keep each subscription on one line in narrow terminals: bars shrink, then countdowns and bars are dropped. (2026-12-31)
- [x] Linked and marketplace installs loaded the extension twice, from `package.json` `omp.extensions` and from `hooks/pre/usage-limit-tracker.ts`. Removed the hook file: omp 19.9.1 loads `omp.extensions` for marketplace installs too. (2026-12-31)
- [x] ChatGPT usage only showed after using a ChatGPT model: omp moved `authStorage.fetchUsageReports()` to `authStorage.usage.reports()`, so polling silently stopped and only response headers were left. (2026-12-31)
- [x] Point omp's plugin dependency at this local clone. (2026-12-31)
