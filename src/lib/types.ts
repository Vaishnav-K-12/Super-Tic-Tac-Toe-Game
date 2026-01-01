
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
