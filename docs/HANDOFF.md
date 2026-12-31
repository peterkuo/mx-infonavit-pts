# HANDOFF — mx-infonavit-pts

- **Status**: `PUBLISHED_UPGRADED` (`v002` committed & pushed to `origin main`, catalog updated)
- **Updated**: `2026-12-31`
- **Shell**: `calculator-kit v1.1.0` / locked `v1.1.0-shell` (`SHELL_VERIFIED: true`)
- **Law Spec**: `docs/LAW-SPEC.md` — `R0-VERIFIED` (`check-law-spec.mjs --require-r0-verified` PASS)
- **Test Profile**: `tools/test-profile.json` (`R219 confirmed v002`)
- **Hard Gates**: All 8/8 gates verified via `run-all-gates.mjs mx-infonavit-pts`
- **Independent Jury 2.2 Audit**: `98/100 PASS` (Round 1, 0 P0 / 0 P1)

## Summary of T1-URGENT #32 Statutory Fixes
- Implemented full 2026 INFONAVIT T1000 pre-qualification logic in single-source-of-truth `tools/calculator-kit/descriptor.json`:
  - `totalPoints` (0–1500) with 1,080-point threshold and `pointsShortfall = max(0, 1080 - totalPoints)`
  - `continuousBimestres` (0–300) with 3-bimestre continuity floor and `bimestresShortfall`
  - `age` (18–69) + `gender` (`M` = 70-yr cap / `F` = 75-yr Mujer Infonavit cap) with `maxTermYears = max(0, min(30, ageCap - age))`
  - `monthlySbcMxn` 5% Subcuenta de Vivienda employer contribution (`monthlySubcuentaMxn`, `bimonthlySubcuentaMxn`, `annualSubcuentaMxn`) + 2026 INEGI UMA (`$117.31/day`, `$3,566.22/mo`, 25-UMA IMSS ceiling flag)
- Expanded 34 independent hand-calculated Oracles (`tools/oracles/compact.json` -> `tools/oracles/index.json` + `tools/r230-probes.json`).
