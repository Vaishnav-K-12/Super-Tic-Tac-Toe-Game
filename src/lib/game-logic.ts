import type { CellValue, MacroBoard, MacroBoardWinners, Player, Difficulty, GameState } from './types';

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

// "Classic AI" logic starts here

type Move = { macroRow: number; macroCol: number; microRow: number; microCol: number };

function getValidMoves(state: GameState): Move[] {
    const moves: Move[] = [];
    const { board, macroBoardWinners, activeMacroBoard } = state;

    if (activeMacroBoard) {
        const [macroRow, macroCol] = activeMacroBoard;
        if (!macroBoardWinners[macroRow][macroCol]) {
            for (let microRow = 0; microRow < 3; microRow++) {
                for (let microCol = 0; microCol < 3; microCol++) {
                    if (!board[macroRow][macroCol][microRow][microCol]) {
                        moves.push({ macroRow, macroCol, microRow, microCol });
                    }
                }
            }
        }
    }

    // If there are no moves in the active board (it's won/full) or no active board
    if (moves.length === 0) {
        for (let macroRow = 0; macroRow < 3; macroRow++) {
            for (let macroCol = 0; macroCol < 3; macroCol++) {
                if (!macroBoardWinners[macroRow][macroCol]) {
                    for (let microRow = 0; microRow < 3; microRow++) {
                        for (let microCol = 0; microCol < 3; microCol++) {
                            if (!board[macroRow][macroCol][microRow][microCol]) {
                                moves.push({ macroRow, macroCol, microRow, microCol });
                            }
                        }
                    }
                }
            }
        }
    }
    return moves;
}

// Finds a winning move or a move to block the opponent's win in a micro-board.
function findCriticalMove(board: CellValue[][], player: Player): {row: number, col: number} | null {
    const lines = [
        [[0, 0], [0, 1], [0, 2]], [[1, 0], [1, 1], [1, 2]], [[2, 0], [2, 1], [2, 2]],
        [[0, 0], [1, 0], [2, 0]], [[0, 1], [1, 1], [2, 1]], [[0, 2], [1, 2], [2, 2]],
        [[0, 0], [1, 1], [2, 2]], [[0, 2], [1, 1], [2, 0]],
    ];

    for (const line of lines) {
        const cells = line.map(([r, c]) => board[r][c]);
        const playerCount = cells.filter(c => c === player).length;
        const emptyCount = cells.filter(c => c === null).length;

        if (playerCount === 2 && emptyCount === 1) {
            const emptyCellIndex = cells.findIndex(c => c === null);
            const [row, col] = line[emptyCellIndex];
            return { row, col };
        }
    }
    return null;
}


export function getComputerMove(state: GameState): Move | null {
    const { board, cpuSymbol, difficulty } = state;
    const validMoves = getValidMoves(state);

    if (validMoves.length === 0) return null;

    const opponentSymbol = cpuSymbol === 'X' ? 'O' : 'X';

    // --- Ultimate & Hard Difficulty ---
    if (difficulty === 'hard' || difficulty === 'ultimate') {
        // 1. Find a move that wins a micro-board for the CPU
        for (const move of validMoves) {
            const { macroRow, macroCol } = move;
            const microBoard = board[macroRow][macroCol];
            const winningMove = findCriticalMove(microBoard, cpuSymbol);
            if (winningMove && winningMove.row === move.microRow && winningMove.col === move.microCol) {
                // In ultimate mode, take the win
                return move;
            }
        }
        // 2. Find a move to block the opponent's micro-board win
        const blockingMoves = [];
        for (const move of validMoves) {
            const { macroRow, macroCol } = move;
            const microBoard = board[macroRow][macroCol];
            const blockingMove = findCriticalMove(microBoard, opponentSymbol);
            if (blockingMove && blockingMove.row === move.microRow && blockingMove.col === move.microCol) {
                blockingMoves.push(move);
            }
        }
        if (blockingMoves.length > 0) {
            // In ultimate mode, evaluate which blocking move is best
            if (difficulty === 'ultimate') {
                // A simple "ultimate" strategy: which blocking move sends the opponent to the best board?
                // For now, we'll just pick a random blocking move, but this could be expanded.
                return blockingMoves[Math.floor(Math.random() * blockingMoves.length)];
            }
            return blockingMoves[0]; // Hard mode just takes the first one found
        }
    }

    // --- Medium Difficulty ---
    if (difficulty === 'medium') {
        const mediumMoves: Move[] = [];
        // Prioritize blocking moves
        for (const move of validMoves) {
            const { macroRow, macroCol } = move;
            const microBoard = board[macroRow][macroCol];
            const blockingMove = findCriticalMove(microBoard, opponentSymbol);
            if (blockingMove && blockingMove.row === move.microRow && blockingMove.col === move.microCol) {
                 mediumMoves.push(move);
            }
        }
        if(mediumMoves.length > 0) {
            return mediumMoves[Math.floor(Math.random() * mediumMoves.length)];
        }
    }
    
    // --- Easy Difficulty (or fallback for others) ---
    // Just pick a random valid move
    return validMoves[Math.floor(Math.random() * validMoves.length)];
}
