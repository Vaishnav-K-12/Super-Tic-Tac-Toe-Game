import type { CellValue, MacroBoard, MacroBoardWinners, Player } from './types';

export function createInitialBoard(): MacroBoard {
  return Array(3).fill(null).map(() => 
    Array(3).fill(null).map(() => 
      Array(3).fill(null).map(() => 
        Array(3).fill(null)
      )
    )
  );
}

export function createInitialMacroWinners(): MacroBoardWinners {
    return Array(3).fill(null).map(() => Array(3).fill(null));
}

export function isBoardFull(board: CellValue[][]): boolean {
  return board.every(row => row.every(cell => cell !== null));
}

export function checkWinner(board: CellValue[][]): Player | 'draw' | null {
  const lines = [
    // Rows
    [[0, 0], [0, 1], [0, 2]],
    [[1, 0], [1, 1], [1, 2]],
    [[2, 0], [2, 1], [2, 2]],
    // Columns
    [[0, 0], [1, 0], [2, 0]],
    [[0, 1], [1, 1], [2, 1]],
    [[0, 2], [1, 2], [2, 2]],
    // Diagonals
    [[0, 0], [1, 1], [2, 2]],
    [[0, 2], [1, 1], [2, 0]],
  ];

  for (const line of lines) {
    const [a, b, c] = line;
    const valA = board[a[0]][a[1]];
    const valB = board[b[0]][b[1]];
    const valC = board[c[0]][c[1]];
    if (valA && valA === valB && valA === valC) {
      return valA;
    }
  }

  if (isBoardFull(board)) {
    return 'draw';
  }

  return null;
}
