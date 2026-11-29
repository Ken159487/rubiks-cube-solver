// main.ts — Phase 3 inverse-split two-phase solver for rubiks-cube-solver-01.
//
// Design: the kit's two-phase solver (Kociemba, cubejs 1.3.2) with
// `first: false`, driven by a NODE budget, never the wall clock.
// The entry is executed twice and outputs must match byte for byte, so the
// budget is a fixed node count: deterministic by construction.
//
// Phase 3 change (see PHASE3-REPORT.md): each cube's budget is split
// equally between the cube and its INVERSE. Solving the inverse cube and
// inverting the solution gives a second, independent search of the same
// cube (the inverse scramble has the same length but a different search
// profile); taking the shorter of the two gains ~0.5 moves over Phase 2.
// The other restructured-search levers tried in Phase 3 (d1-skip, greedy
// move ordering by dist1, greedy ordering by projected phase-2 distance)
// all measured worse-or-neutral, so they are NOT used here.
//
// Budget (see PHASE2-REPORT.md for the measurement behind it):
//   TOTAL_NODES = 500M. Table init costs ~1.4 s. Node rate is ~22M/s on
//   this VM; assuming a slower 1-CPU grader (~12M/s), 500M nodes cost
//   ~42 s of search + ~1.4 s init = ~43 s wall, inside the 60 s wall
//   with headroom. On this VM the same budget costs ~24 s.
//   The budget is split equally across the 10 cubes (50M each), and each
//   cube's share is split equally between the cube and its inverse
//   (25M + 25M). A fixed per-cube share with no rollover is the robust
//   choice; a two-pass scheme would re-spend the first pass on every
//   re-solved cube and gain nothing measurable.
//   maxLength 22 matches the baseline (a solution of <=22 always exists
//   for these scrambles, whose optimal is <=18).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, invertMoves, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const TOTAL_NODES = 500_000_000;
const MAX_LENGTH = 22;

initTables();
const ids = readdirSync(I).sort();
const perCube = Math.floor(TOTAL_NODES / ids.length);
const half = Math.floor(perCube / 2);
for (const id of ids) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const r1 = solve(cube, { maxLength: MAX_LENGTH, nodes: half, first: false });
  const r2 = solve(cube.inverse(), { maxLength: MAX_LENGTH, nodes: half, first: false });
  const l1 = r1.moves ? r1.moves.length : null;
  const l2 = r2.moves ? invertMoves(r2.moves).length : null;
  const moves = l1 !== null && (l2 === null || l1 <= l2) ? r1.moves : (r2.moves ? invertMoves(r2.moves) : null);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}
