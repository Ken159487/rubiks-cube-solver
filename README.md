# Rubik's Cube Solver — Phase 3 (inverse-split two-phase search)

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

Phase 3 change: each cube's budget is split equally between the cube and its
**inverse**. Solving the inverse cube and inverting the solution gives a
second, independent search of the same cube; the shorter of the two wins.
This gains ~0.5 moves over Phase 2. The other restructured-search levers
tried (d1-skip, greedy move ordering by dist1, greedy ordering by projected
phase-2 distance) all measured worse-or-neutral and are NOT used. See
`PHASE3-REPORT.md` for the full measurements.

## Budget

Total node budget 500M, split equally across the 10 cubes (50M each), and
each cube's share split 25M + 25M between the cube and its inverse. Table
init costs ~1.4 s; at ~22M nodes/s the whole set takes ~24 s on this
machine, inside the 60 s wall with headroom. The budget is deliberately
conservative: it stays inside the wall even if the grading container's CPU
is about half as fast (~43 s).

## Measured results (Phase 3, kit scorer)

| set | score / 1,000,000 | mean moves | wall |
|-----|------------------:|----------:|-----:|
| fresh-001 | 719,886 | 18.70 | 22.3 s |
| fresh-002 | 723,630 | 18.70 | 22.4 s |
| fresh-003 | 690,590 | 19.10 | 22.3 s |
| practice | 686,184 | 19.00 | 22.2 s |

Fresh mean 18.83. Determinism: two full runs produce byte-identical
outputs. All 10 instances answered on every set.

## Status

Not submitted. The ≤17.0 gate and the ≤16.5 kill-switch bar were not
reached (best fresh mean 18.83), so this build is held. The live
leaderboard showed zero entries as of 2026-11-29 — see PHASE3-REPORT.md.
