# Backlog

## Open

- [ ] `omp plugin link` of this repo loads the extension twice: once from `package.json` `omp.extensions`, once from `hooks/pre/usage-limit-tracker.ts` (the marketplace entry point). Worked around on Daniel's Mac with `disabledExtensions: ["hook:pre:usage-limit-tracker:usage-limit-tracker.ts"]`; the README still recommends linking without mentioning it. Check whether current omp marketplace installs load `omp.extensions` themselves, in which case the hook file can go. (added 2026-12-31)

- [ ] Watch upstream PR https://github.com/mattstrayer/usage-limit-tracker/pull/2 (Reyar-Comb, open since 2026-10-08): same usage API fix as ours. Once it merges, sync the fork from upstream and resolve the overlap in `src/extension.ts`, `test/extension.test.ts` and `README.md`. (added 2026-12-31)

## Done

- [x] ChatGPT usage only showed after using a ChatGPT model: omp moved `authStorage.fetchUsageReports()` to `authStorage.usage.reports()`, so polling silently stopped and only response headers were left. (2026-12-31)
- [x] Point omp's plugin dependency at this local clone. (2026-12-31)
