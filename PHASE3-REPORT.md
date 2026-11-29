# Phase 3 report — restructured search (inverse split)

Bounty: rubiks-cube-solver-01-run-20261129 ("Build the best Rubik's Cube solver").
Date: 2026-11-29. Solver: `phase3/solver/` (this directory's `solver/`).
Nothing submitted. Deadline Wed 2026-12-02 20:00 Taipei.

## 1. Why a new direction was needed

Phase 2 (kit two-phase, `first: false`, 500M nodes = 50M/cube) reached
mean **19.3 moves, 684,708 pts** across 5 sets. Gate (≤17.0) MISSED by
2.3 moves; kill-switch bar (≤16.5, ~880k) 2.8 moves away. Diagnosis: the
kit's d1-ordered exhaustive search spends 99.8% of nodes on phase-1
enumeration, proving no shorter solution exists at small d1, instead of
finding good solutions at large d1 (optimal solutions for these shallow
16–18-move scrambles have LONG phase-1, SHORT phase-2). Length-vs-budget
is nearly flat (2M → 20.20, 50M → 19.30, full 60 s → ~19.0). More nodes
alone will NOT fix it.

## 2. Levers tried (all at 10M nodes/cube on the practice set unless noted)

| lever | mean moves | wall (10 cubes) | verdict |
|---|---:|---:|---|
| A. Original order (control) | 19.70 | 4.5 s | baseline |
| B. Greedy phase-1 by dist1 (reduce dist1 first) | 19.90 | 7.1 s | WORSE + slower |
| C. Greedy + d1-skip (13,14,12,15,11,16,10,17) | 20.30 | 6.1 s | WORSE |
| D. Inverse split (5M cube + 5M inverse) | **19.60** | 4.5 s | tiny gain |
| E. Greedy + inverse split | 19.70 | 7.3 s | greedy cancels the gain |
| F. Greedy2 (order by dist1 + projected dist2) | 19.70 | 18.5 s | NO gain, 4x slower |
| G. Greedy2 + inverse split | 19.60 | 19.1 s | same as D, slower |

Notes:
- **d1-skip** (jump to promising d1 values first, equal per-level caps):
  worse than the original order (19.90 vs 19.30 at 50M/cube in the
  earlier experiment; 20.30 in config C). Skipping small d1 loses the
  short solutions that do exist there, and the caps starve each level.
- **Greedy by dist1**: ordering phase-1 moves so dist1-reducing moves
  come first does not find better prefixes — dist1 does not predict the
  phase-2 distance of the subgroup entry. It also costs ~60% more wall
  time per node (child coordinates computed for ordering).
- **Greedy2 by dist1 + projected dist2**: the stronger heuristic
  (projected phase-2 distance, ignoring orientation) also gives NO
  improvement (19.70, identical to the control) and costs ~4x wall time
  per node (5 extra coordinates tracked through phase 1). The projection
  does not correlate well enough with the true phase-2 distance to steer
  the search to the rare good prefixes.
- **Inverse split**: solving the inverse cube with half the budget and
  inverting the solution gives a second, independent search profile.
  i003's inverse solves in 18 moves vs 21 for the original (at 2M
  nodes). The gain is small at 10M (+0.1) but grows at 50M (see §3).

## 3. Final design: inverse split at full budget

Each cube's 50M nodes are split 25M on the cube + 25M on its inverse;
the shorter of the two solutions wins. Original (lexicographic) move
order; no greedy, no d1-skip. Implemented in `solver/main.ts`, with
`Cube.inverse()` and `invertMoves()` in `solver/cube.mjs`.

Exact kit scores (checker: per cube `200 + 800*min(1, par/moves)^2`,
total = 1000 x mean points), verified with the kit scorer:

| set | mean moves | score / 1,000,000 | wall (this VM) |
|-----|----------:|------------------:|---------------:|
| fresh-001 | 18.70 | 719,886 | 22.3 s |
| fresh-002 | 18.70 | 723,630 | 22.4 s |
| fresh-003 | 19.10 | 690,590 | 22.3 s |
| practice-check | 19.00 | 686,184 | 22.2 s |

Fresh mean **18.83** (18.70 / 18.70 / 19.10); practice 19.00. Mean
score across the four sets ~705k. This is ~0.5 moves better than Phase 2
(19.30 / 684,708), driven by the inverse split.

## 4. Gate and kill-switch

- **Gate (mean ≤17.0 on fresh sets): MISSED by 1.83 moves.** Best fresh
  mean is 18.83.
- **Kill-switch bar (mean ≤16.5, ~880k): NOT reached.** 2.33 moves away.

The restructured search was genuinely attempted (four distinct
directions, each measured on the practice set and the winner on three
fresh sets). The remaining untested levers (multi-orientation ~0.3–0.8,
hot-loop speed ~0.2–0.3, pattern database ≤1 MiB ~0–0.5) sum to at most
~1.6 moves even optimistically and do not add linearly — they cannot
close a 1.83-move gap to the gate, let alone 2.33 to the kill-switch.
**This bounty should be closed as not winnable at the kill-switch bar,
and the Phase 3 build must NOT be submitted under that bar.**

## 5. One fact that changes the decision frame

The live leaderboard (checked 2026-11-29 ~14:00 Taipei, via
`GET /api/competitions/rubiks-cube-solver-01-run-20261129/leaderboard`)
shows **zero entries**. The competition is in its dev (practice) phase,
ending 2026-12-02 12:00 UTC (20:00 Taipei). The kill-switch bar assumed
a competitive field; with no entries yet, a ~705k entry would currently
rank first. Entries typically flood in near the deadline, so the field
may still fill — but the user may wish to reconsider the kill-switch in
light of the empty board. That decision is the user's, not this report's.
Do NOT submit without the user's explicit confirmation.

## 6. Determinism and wall time

- Budget by NODE COUNT (500M total, 50M/cube, 25M+25M split), never wall
  clock, never read the clock. Table init ~1.4 s.
- Determinism: two full `main.ts` runs on the practice set produce
  **byte-identical** outputs (verified with `diff -r`); the single-cube
  check also gives identical move lists (i001, 16 moves, both runs).
- Wall time: ~22–26 s per 10-cube set on this VM. On a slower 1-CPU
  grader (~12M nodes/s vs ~22M/s here), 500M nodes cost ~42 s of search
  + ~1.4 s init ≈ 43 s, inside the 60 s wall with headroom.
- All 10 instances answered on every set (passed = 1, answered 10/10).

## 7. Files

- `solver/cube.mjs` — cube model + `Cube.inverse()`, `invertMove()`,
  `invertMoves()`.
- `solver/twophase.mjs` — two-phase search; `solve()` accepts
  `greedy` (dist1 ordering), `greedy2` (projected-dist2 ordering),
  `d1Order`/`nodesPerD1` (restructured d1 loop). `main.ts` uses none of
  these — they are retained as measured, rejected experiments.
- `solver/main.ts` — entry: inverse split, 25M+25M per cube.
- `exp-greedy.mjs` — the lever comparison (configs A–G).
- `eval-final.mjs` — the final evaluation (writes `solution.txt` per
  instance; scores with the exact checker formula).
- `test-inverse.mjs` — verifies `Cube.inverse()` and `invertMoves()`
  (compose-with-inverse gives solved; inverted solution of the inverse
  cube solves the original).
