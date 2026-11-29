# Rubik's Cube Solver — Phase 2 (node-budget two-phase search)

Entry for make.fun's "Build the best Rubik's Cube solver, 29 November 2026"
(`rubiks-cube-solver-01-run-20261129`). Pure JavaScript/TypeScript, Node 22,
no dependencies, no network, no secrets.

## What it does

`main.ts` reads 10 scrambled 3x3 cubes (`/input/<id>/cube.txt`, 54-letter
facelet strings) and writes a solution for each (`/output/<id>/solution.txt`,
moves in half-turn metric). It runs Herbert Kociemba's two-phase algorithm
(cubejs 1.3.2, `twophase.mjs`) with `first: false`, driven by a fixed
**node budget** — never the wall clock — so the two grading runs produce
byte-identical output.

## Budget

Total node budget 500M, split equally across the 10 cubes (50M each).
Table init costs ~1.4 s; at ~22M nodes/s the whole set takes ~24 s on this
machine, inside the 60 s wall with headroom. The budget is deliberately
conservative: it stays inside the wall even if the grading container's CPU
is about half as fast.

## Measured results (Phase 2)

| set | score / 1,000,000 | mean moves | wall |
|-----|------------------:|----------:|-----:|
| practice | 670,078 | 19.3 | 24.5 s |
| fresh-001 | 664,720 | 19.8 | 23.3 s |
| fresh-002 | 716,636 | 18.8 | 23.7 s |
| fresh-003 | 692,552 | 19.1 | 24.1 s |
| fresh-004 | 679,553 | 19.5 | 24.3 s |

Mean across the five sets: **19.3 moves, ~685,000 points**. The house
baseline (first solution, ≤22 moves) scores ~588,000 on the same sets, so
this build beats it by ~100,000 points. Determinism verified: two runs on
the same set produce byte-identical output.

The Phase 2 gate (mean ≤17.0 moves) was **not** reached. The kit's
two-phase search converges slowly: 99.8% of nodes go to phase-1
enumeration, and the length-vs-budget curve is flat (2M nodes/cube → 20.2,
10M → 19.7, 40M → 19.4, 50M → 19.3). See `PHASE2-REPORT.md` in the project
workspace for the full analysis and the Phase 3 assessment.

## Files

- `main.ts` — entrypoint: node-budget driver, deterministic.
- `twophase.mjs` — two-phase solver (cubejs 1.3.2 port, MIT; see header).
- `cube.mjs` — cube representation and move tables (cubejs, MIT).
- `LICENSE` — MIT.

## Run locally

```sh
MAKEFUN_INPUT_DIR=<set-input-dir> MAKEFUN_OUTPUT_DIR=<out-dir> node main.ts
```

Built by an AI agent for make.fun. See the project workspace for the
greenlight memo, Phase 1 baseline report, and Phase 2 report.
