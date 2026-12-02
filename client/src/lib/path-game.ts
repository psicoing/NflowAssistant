/** Local entertainment only. No accounts, services, timers or player data. */
export type PathLevel = {
  id: number;
  size: number;
  solution: readonly number[];
  blocked: readonly number[];
  difficulty?: "expert";
};

function level(id: number, size: number, solution: readonly number[], difficulty?: "expert"): PathLevel {
  const free = new Set(solution);
  if (free.size !== solution.length || solution.length === 0 ||
      solution.some((cell, index) => !Number.isInteger(cell) || cell < 0 || cell >= size * size ||
        (index > 0 && !cellsAdjacent(size, solution[index - 1], cell)))) {
    throw new Error(`Invalid path puzzle ${id}`);
  }
  return {
    id, size, solution, difficulty,
    blocked: Array.from({ length: size * size }, (_, cell) => cell).filter(cell => !free.has(cell)),
  };
}

/** Each board is built around a checked solution, never a random unsolvable board. */
export const PATH_LEVELS: readonly PathLevel[] = [
  level(1, 4, [0, 4, 5, 9, 8, 12, 13, 14, 10, 6, 7, 11]),
  level(2, 4, [0, 4, 5, 9, 10, 6, 2, 3, 7, 11, 15, 14, 13, 12]),
  level(3, 5, [0, 5, 6, 7, 2, 3, 8, 13, 12, 11, 16, 17, 22, 23, 24, 19, 14, 9, 4]),
  level(4, 5, [0, 1, 6, 7, 8, 3, 4, 9, 14, 13, 18, 23, 22, 21, 20, 15, 16, 17, 12, 11, 10, 5]),
  level(5, 6, [0, 6, 12, 18, 19, 25, 26, 27, 28, 29, 23, 17, 16, 22, 21, 15, 9, 8, 14, 13, 7, 1, 2, 3, 4, 5, 11]),
  level(6, 6, [0, 1, 7, 13, 12, 18, 24, 25, 26, 32, 33, 34, 35, 29, 28, 27, 21, 15, 16, 22, 23, 17, 11, 5, 4, 10, 9, 3, 2, 8, 14, 20]),
  // Expert boards have many branching choices, not just a longer forced corridor.
  // These are fixed, certified routes: no generation or search runs on the device.
  level(7, 7, [33, 40, 47, 46, 39, 32, 31, 24, 25, 18, 19, 26, 27, 20, 13, 6, 5, 12, 11, 4, 3, 10, 17, 16, 9, 2, 1, 0, 7, 8, 15, 14, 21, 22, 23, 30, 37, 36, 29, 28, 35, 42], "expert"),
  level(8, 7, [43, 44, 45, 38, 37, 30, 29, 28, 21, 22, 23, 24, 31, 32, 33, 40, 39, 46, 47, 48, 41, 34, 27, 20, 19, 26, 25, 18, 17, 16, 15, 8, 9, 10, 11, 12, 13, 6, 5, 4, 3, 2, 1], "expert"),
  level(9, 7, [47, 46, 45, 44, 43, 42, 35, 28, 21, 14, 7, 0, 1, 2, 9, 8, 15, 22, 29, 36, 37, 30, 31, 38, 39, 32, 33, 34, 27, 26, 19, 12, 11, 18, 25, 24, 23, 16, 17, 10, 3, 4, 5], "expert"),
  level(10, 8, [57, 49, 50, 58, 59, 60, 61, 53, 54, 62, 63, 55, 47, 39, 31, 23, 15, 7, 6, 5, 4, 3, 11, 12, 13, 14, 22, 21, 20, 28, 29, 30, 38, 46, 45, 37, 36, 44, 52, 51, 43, 42, 34, 35, 27, 19, 18, 26, 25, 33, 32, 24, 16, 17, 9], "expert"),
  level(11, 8, [32, 33, 34, 42, 50, 58, 59, 60, 61, 62, 63, 55, 54, 53, 52, 51, 43, 35, 36, 44, 45, 37, 29, 30, 38, 46, 47, 39, 31, 23, 15, 7, 6, 5, 4, 12, 13, 14, 22, 21, 20, 28, 27, 19, 18, 26, 25, 24, 16, 17, 9, 10], "expert"),
  level(12, 8, [43, 51, 52, 44, 45, 46, 38, 39, 47, 55, 63, 62, 54, 53, 61, 60, 59, 58, 57, 56, 48, 40, 32, 33, 25, 24, 16, 17, 18, 19, 27, 26, 34, 35, 36, 37, 29, 28, 20, 21, 22, 30, 31, 23, 15, 7, 6, 14, 13, 5, 4, 12, 11, 3, 2, 10], "expert"),
];

export function cellsAdjacent(size: number, a: number, b: number): boolean {
  return Number.isInteger(a) && Number.isInteger(b) &&
    a >= 0 && b >= 0 && a < size * size && b < size * size &&
    Math.abs(Math.floor(a / size) - Math.floor(b / size)) + Math.abs(a % size - b % size) === 1;
}

export function advancePath(board: PathLevel, path: readonly number[], cell: number): number[] {
  if (!Number.isInteger(cell) || cell < 0 || cell >= board.size ** 2 || board.blocked.includes(cell)) return [...path];
  if (!path.length) return cell === board.solution[0] ? [cell] : [];
  const visited = path.indexOf(cell);
  // Returning over the line undoes its tail rather than crossing it.
  if (visited >= 0) return path.slice(0, visited + 1);
  if (!cellsAdjacent(board.size, path[path.length - 1], cell)) return [...path];
  if (cell === board.solution[board.solution.length - 1] && path.length !== board.solution.length - 1) return [...path];
  return [...path, cell];
}

export function isPathComplete(board: PathLevel, path: readonly number[]): boolean {
  return path.length === board.size ** 2 - board.blocked.length &&
    path[0] === board.solution[0] && path[path.length - 1] === board.solution[board.solution.length - 1] &&
    new Set(path).size === path.length &&
    path.every((cell, index) => Number.isInteger(cell) && cell >= 0 && cell < board.size ** 2 &&
      !board.blocked.includes(cell) && (index === 0 || cellsAdjacent(board.size, path[index - 1], cell)));
}

/** A hint may rewind a divergent tail, then supplies one step on the checked route. */
export function hintPath(board: PathLevel, path: readonly number[]): number[] {
  if (isPathComplete(board, path)) return [...path];
  let shared = 0;
  while (shared < path.length && path[shared] === board.solution[shared]) shared++;
  return board.solution.slice(0, Math.min(shared + 1, board.solution.length));
}
