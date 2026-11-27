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

Local verification on Node 22.23.5:

- Practice: 4/4 patch strings byte-identical to the supplied reference outputs.
- All 13 specified edge cases and invalid-input error checks passed.
- 12,000 seeded random cases and 16,129 exhaustive short-text pairs matched the reference.
- A fresh source directory, unrelated working directory, and absolute driver path
  produced the same `answers.json` bytes.
- The supplied kit's process-driver local grade returned `passed=1`,
  `cases_passed=4`, and `cases_total=4`, with deterministic output reproduced.

Seven measured repetitions after warm-up, alternating implementations in one
process over all four practice cases, gave these median totals:

| Measurement | This entry | House baseline | Speedup |
| --- | ---: | ---: | ---: |
| CPU time | 485.297 ms | 1,295.865 ms | 2.67× |
| Elapsed time | 419.909 ms | 1,218.900 ms | 2.90× |

Both implementations used V8's incremental marking disabled. These are local
measurements; the competition determines qualification and ranking in its final heat.
