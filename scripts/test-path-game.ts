import assert from "node:assert/strict";
import { advancePath, cellsAdjacent, hintPath, isPathComplete, PATH_LEVELS } from "../client/src/lib/path-game";

assert.equal(PATH_LEVELS.length, 12, "Keep six original boards and append six expert boards");
assert.deepEqual(PATH_LEVELS.map(board => board.id), Array.from({ length: 12 }, (_, i) => i + 1));
assert.deepEqual(PATH_LEVELS.slice(0, 6).map(board => board.size), [4, 4, 5, 5, 6, 6]);
const expertBoards = PATH_LEVELS.slice(6);
assert.deepEqual(expertBoards.map(board => board.size), [7, 7, 7, 8, 8, 8]);
for (const board of expertBoards) {
  assert.equal(board.difficulty, "expert");
  assert.ok(board.solution.length >= 42, "Expert routes are longer than all original routes");
  let branches = 0;
  const visited = new Set<number>();
  const finish = board.solution.at(-1);
  const free = new Set(board.solution);
  for (const cell of board.solution) {
    visited.add(cell);
    const choices = [cell - board.size, cell + board.size, cell - 1, cell + 1]
      .filter(next => free.has(next) && !visited.has(next) && next !== finish && cellsAdjacent(board.size, cell, next));
    if (choices.length > 1) branches++;
  }
  assert.ok(branches >= 20, `Expert level ${board.id} needs real branching, not a forced corridor`);
}
assert.equal(new Set(expertBoards.map(board => `${board.size}:${[...board.blocked].sort((a, b) => a - b).join(",")}`)).size, 6, "Six distinct expert layouts");

for (const board of PATH_LEVELS) {
  assert.ok(board.blocked.length > 0, "Every board has obstacles");
  assert.equal(board.solution.length + board.blocked.length, board.size ** 2);
  assert.equal(new Set([...board.solution, ...board.blocked]).size, board.size ** 2);
  let path: number[] = [];
  for (const cell of board.solution) path = advancePath(board, path, cell);
  assert.ok(isPathComplete(board, path), `Level ${board.id} is solvable through actual moves`);
  assert.ok(!isPathComplete(board, path.slice(0, -1)));
  assert.ok(!isPathComplete(board, [...path.slice(0, -1), path[0]]));
  assert.deepEqual(advancePath(board, path, -1), path);
  assert.deepEqual(advancePath(board, path, board.size ** 2), path);
  assert.deepEqual(advancePath(board, path, board.blocked[0]), path);
  assert.deepEqual(advancePath(board, path, 0.5), path);
  assert.deepEqual(advancePath(board, [], board.solution[1]), []);
  assert.deepEqual(advancePath(board, path, path[2]), path.slice(0, 3));
  assert.deepEqual(hintPath(board, path), path);
  assert.deepEqual(hintPath(board, [board.solution[0]]), board.solution.slice(0, 2));
  let assisted = [board.solution[0]];
  for (let i = 0; i < board.solution.length; i++) assisted = hintPath(board, assisted);
  assert.ok(isPathComplete(board, assisted), "Hints can finish each puzzle");
  const origin = [board.solution[0]];
  const distant = board.solution.find(cell => cell !== origin[0] && !cellsAdjacent(board.size, origin[0], cell));
  if (distant !== undefined) assert.deepEqual(advancePath(board, origin, distant), origin, "No jumps");
  const end = board.solution[board.solution.length - 1];
  const endIndex = board.solution.length - 1;
  const earlyApproach = board.solution.findIndex((cell, index) => index < endIndex - 1 && cellsAdjacent(board.size, cell, end));
  if (earlyApproach >= 0) {
    const prefix = board.solution.slice(0, earlyApproach + 1);
    assert.deepEqual(advancePath(board, prefix, end), prefix, "Finish must be reached last");
  }
  advancePath(board, origin, board.solution[1]);
  assert.deepEqual(origin, [board.solution[0]], "Transitions do not mutate React state");
  const branch = Array.from({ length: board.size ** 2 }, (_, n) => n).find(n =>
    !board.blocked.includes(n) && n !== board.solution[1] && cellsAdjacent(board.size, origin[0], n));
  if (branch !== undefined) {
    const divergent = advancePath(board, origin, branch);
    assert.deepEqual(hintPath(board, divergent), board.solution.slice(0, 2), "Hint repairs divergent route");
  }
  const blockedNeighbors = board.blocked.filter(cell => cellsAdjacent(board.size, board.solution[0], cell));
  for (const cell of blockedNeighbors) assert.deepEqual(advancePath(board, origin, cell), origin);
}
assert.equal(cellsAdjacent(4, 3, 4), false, "Rows must not wrap");
assert.equal(cellsAdjacent(4, 0, 5), false, "No diagonal moves");
assert.equal(cellsAdjacent(4, 0, 4), true);
console.log(`PASS: ${PATH_LEVELS.length} solvable puzzles; obstacles, adjacency, undo, hints, completion and immutable state.`);
