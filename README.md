# Fast Exact Line Diff

[![make.fun competition](https://make.fun/badge/diff-speed-01-run-20261126.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![make.fun rank](https://make.fun/badge/diff-speed-01-run-20261126/RenaldiRenaldi/diff-speed-01/rank.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)
[![make.fun reward](https://make.fun/badge/diff-speed-01-run-20261126/RenaldiRenaldi/diff-speed-01/reward.svg)](https://make.fun/bounty/diff-speed-01-run-20261126)

A faster, dependency-free drop-in for makefun-diff 1.0.0. `solve.js` exports
`run({ old, new })`, returning the exact makefun-diff/1 patch string.

Lines are interned into integer IDs, with bare final lines kept distinct from
newline-terminated lines. Myers search stores integer frontiers for backtracking,
preserving deletion on ties, ascending diagonal order, and all edge diagonals.
Patches retain three lines of context and the reference's missing-newline markers.
Each call uses fresh state.

The unchanged house driver runs with Node 22.18 or later:

```sh
MAKEFUN_INPUT_DIR=/path/to/input MAKEFUN_OUTPUT_DIR=/path/to/output node main.ts
```

The input directory contains `cases.json`; the existing output directory receives
`answers.json`. No dependencies, network access, or setup step are needed.
