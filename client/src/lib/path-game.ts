/** Local entertainment only. No accounts, services, timers or player data. */
export type PathLevel = {
  id: number;
  size: number;
  solution: readonly number[];
  blocked: readonly number[];
};

function level(id: number, size: number, solution: readonly number[]): PathLevel {
  const free = new Set(solution);
  if (free.size !== solution.length || solution.length === 0 ||
      solution.some((cell, index) => !Number.isInteger(cell) || cell < 0 || cell >= size * size ||
        (index > 0 && !cellsAdjacent(size, solution[index - 1], cell)))) {
    throw new Error(`Invalid path puzzle ${id}`);
  }
  return {
    id, size, solution,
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
