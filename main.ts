// main.ts — Phase 2 node-budget two-phase solver for rubiks-cube-solver-01.
//
// Design: the kit's two-phase solver (Kociemba, cubejs 1.3.2) with
// `first: false`, driven by a NODE budget, never the wall clock.
// The entry is executed twice and outputs must match byte for byte, so the
// budget is a fixed node count: deterministic by construction.
//
// Budget (see PHASE2-REPORT.md for the measurement behind it):
//   TOTAL_NODES = 500M. Table init costs ~1.4 s. Node rate is ~22M/s on
//   this VM; assuming a slower 1-CPU grader (~12M/s), 500M nodes cost
//   ~42 s of search + ~1.4 s init = ~43 s wall, inside the 60 s wall
//   with headroom. On this VM the same budget costs ~24 s.
//   The budget is split equally across the 10 cubes (50M each). Phase 1
//   showed no cube is proven optimal at these budgets and node counts
//   vary 84x, so a fixed per-cube share with no rollover is the robust
//   choice; a two-pass scheme would re-spend the first pass on every
//   re-solved cube and gain nothing measurable.
//   maxLength 22 matches the baseline (a solution of <=22 always exists
//   for these scrambles, whose optimal is <=18).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const TOTAL_NODES = 500_000_000;
const MAX_LENGTH = 22;

initTables();
const ids = readdirSync(I).sort();
const perCube = Math.floor(TOTAL_NODES / ids.length);
for (const id of ids) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const { moves } = solve(cube, { maxLength: MAX_LENGTH, nodes: perCube, first: false });
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
