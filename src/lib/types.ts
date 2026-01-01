import { z } from 'zod';

export type Player = 'X' | 'O';
export type CellValue = Player | null;
export type MicroBoard = CellValue[][];
export type MacroBoard = MicroBoard[][];
export type MacroWinner = CellValue | 'draw' | null;
export type MacroBoardWinners = MacroWinner[][];
export type GameMode = '1v1' | 'pvc' | null;
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameState {
  board: MacroBoard;
  macroBoardWinners: MacroBoardWinners;
  currentPlayer: Player;
  activeMacroBoard: [number, number] | null;
  winner: Player | 'draw' | null;
  gameMode: GameMode;
  playerSymbol: Player;
  cpuSymbol: Player;
  difficulty: Difficulty;
  history: GameHistory;
  gameStarted: boolean;
  isCpuTurn: boolean;
}

export interface GameHistory {
  x: number;
  o: number;
  draw: number;
}

// AI Flow Schemas and Types
export const SuggestNextMoveInputSchema = z.object({
  board: z.any().describe('A 9x9 nested array representing the game board.'),
  playerSymbol: z.enum(['X', 'O']).describe('The symbol the AI should play as.'),
  activeMacroBoard: z.array(z.number()).nullable().describe('The coordinates [row, col] of the mandatory macro board to play in. If null, any macro board is allowed.'),
  difficulty: z.enum(['easy', 'medium', 'hard']).describe('The difficulty level for the AI.'),
});

export const SuggestNextMoveOutputSchema = z.object({
    macroRow: z.number().int().min(0).max(2),
    macroCol: z.number().int().min(0).max(2),
    microRow: z.number().int().min(0).max(2),
    microCol: z.number().int().min(0).max(2),
}).describe('The suggested move coordinates.');

export type SuggestNextMoveInput = z.infer<typeof SuggestNextMoveInputSchema>;
export type SuggestNextMoveOutput = z.infer<typeof SuggestNextMoveOutputSchema>;
