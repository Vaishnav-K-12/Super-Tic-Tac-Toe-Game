'use client';
import { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type { GameState, GameMode, Player, Difficulty, GameHistory } from '@/lib/types';
import { createInitialBoard, createInitialMacroWinners, checkWinner } from '@/lib/game-logic';

type GameAction =
  | { type: 'START_GAME'; payload: { gameMode: GameMode; playerSymbol: Player } }
  | { type: 'MAKE_MOVE'; payload: { macroRow: number; macroCol: number; microRow: number; microCol: number } }
  | { type: 'RESTART_GAME' }
  | { type: 'GO_TO_MENU' };

const HISTORY_KEY = 'super-ttt-history';

const getInitialHistory = (): GameHistory => {
    if (typeof window === 'undefined') return { x: 0, o: 0, draw: 0 };
    const saved = localStorage.getItem(HISTORY_KEY);
    return saved ? JSON.parse(saved) : { x: 0, o: 0, draw: 0 };
};

const initialState: GameState = {
  board: createInitialBoard(),
  macroBoardWinners: createInitialMacroWinners(),
  currentPlayer: 'X',
  activeMacroBoard: null,
  winner: null,
  gameMode: null,
  playerSymbol: 'X',
  history: getInitialHistory(),
  gameStarted: false,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME': {
      const { gameMode, playerSymbol } = action.payload;
      return {
        ...initialState,
        history: state.history,
        gameStarted: true,
        gameMode,
        playerSymbol,
      };
    }
    case 'MAKE_MOVE': {
      const { macroRow, macroCol, microRow, microCol } = action.payload;
      
      const newState = JSON.parse(JSON.stringify(state)) as GameState;
      newState.board[macroRow][macroCol][microRow][microCol] = state.currentPlayer;

      const microBoard = newState.board[macroRow][macroCol];
      const microWinner = checkWinner(microBoard);
      if (microWinner) {
        newState.macroBoardWinners[macroRow][macroCol] = microWinner;
      }

      const macroWinner = checkWinner(newState.macroBoardWinners);
      if (macroWinner) {
        newState.winner = macroWinner;
        const newHistory = { ...state.history };
        if (macroWinner === 'X') newHistory.x++;
        if (macroWinner === 'O') newHistory.o++;
        if (macroWinner === 'draw') newHistory.draw++;
        newState.history = newHistory;
        if(typeof window !== 'undefined') localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
        return newState;
      }

      newState.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
      const nextActiveMacroBoardIsWon = !!newState.macroBoardWinners[microRow][microCol];
      newState.activeMacroBoard = nextActiveMacroBoardIsWon ? null : [microRow, microCol];
      
      return newState;
    }
    case 'RESTART_GAME': {
      return {
        ...initialState,
        history: state.history,
        gameStarted: true,
        gameMode: state.gameMode,
        playerSymbol: state.playerSymbol,
      };
    }
    case 'GO_TO_MENU': {
      return {
        ...initialState,
        history: state.history,
      };
    }
    default:
      return state;
  }
}

const GameContext = createContext<{
  gameState: GameState;
  dispatch: React.Dispatch<GameAction>;
} | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameState, dispatch] = useReducer(gameReducer, initialState);

  useEffect(() => {
    // This effect can be used for any future game-wide logic
  }, [gameState]);

  return (
    <GameContext.Provider value={{ gameState, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
