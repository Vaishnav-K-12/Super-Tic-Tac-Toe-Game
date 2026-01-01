'use client';
import { createContext, useContext, useEffect, useReducer, type ReactNode } from 'react';
import type { GameState, GameMode, Player, Difficulty, GameHistory } from '@/lib/types';
import { createInitialBoard, createInitialMacroWinners, checkWinner, getComputerMove } from '@/lib/game-logic';
import { useToast } from '@/hooks/use-toast';

type GameAction =
  | { type: 'START_GAME'; payload: { gameMode: GameMode; playerSymbol: Player; difficulty: Difficulty } }
  | { type: 'MAKE_MOVE'; payload: { macroRow: number; macroCol: number; microRow: number; microCol: number } }
  | { type: 'RESTART_GAME' }
  | { type: 'GO_TO_MENU' }
  | { type: 'SET_CPU_TURN'; payload: boolean };

const HISTORY_KEY = 'super-ttt-history-v2';

const getInitialHistory = (): GameHistory => {
    if (typeof window === 'undefined') return { vsPlayer: { x: 0, o: 0, draw: 0 }, vsComputer: { player: 0, cpu: 0, draw: 0 } };
    const saved = localStorage.getItem(HISTORY_KEY);
    const defaultHistory = { vsPlayer: { x: 0, o: 0, draw: 0 }, vsComputer: { player: 0, cpu: 0, draw: 0 } };
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            // Basic validation
            if(parsed.vsPlayer && parsed.vsComputer) {
                return parsed;
            }
        } catch {
            return defaultHistory;
        }
    }
    return defaultHistory;
};

const initialState: GameState = {
  board: createInitialBoard(),
  macroBoardWinners: createInitialMacroWinners(),
  currentPlayer: 'X',
  activeMacroBoard: null,
  winner: null,
  gameMode: null,
  playerSymbol: 'X',
  cpuSymbol: 'O',
  difficulty: 'medium',
  history: getInitialHistory(),
  gameStarted: false,
  isCpuTurn: false,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME': {
      const { gameMode, playerSymbol, difficulty } = action.payload;
      const cpuSymbol = playerSymbol === 'X' ? 'O' : 'X';
      const isCpuTurn = gameMode === 'pvc' && cpuSymbol === 'X';

      return {
        ...initialState,
        history: state.history,
        gameStarted: true,
        gameMode,
        playerSymbol,
        cpuSymbol,
        difficulty,
        isCpuTurn
      };
    }
    case 'MAKE_MOVE': {
      const { macroRow, macroCol, microRow, microCol } = action.payload;
      
      const newState: GameState = JSON.parse(JSON.stringify(state));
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

        if (state.gameMode === '1v1') {
          if (macroWinner === 'X') newHistory.vsPlayer.x++;
          if (macroWinner === 'O') newHistory.vsPlayer.o++;
          if (macroWinner === 'draw') newHistory.vsPlayer.draw++;
        } else if (state.gameMode === 'pvc') {
          if (macroWinner === state.playerSymbol) newHistory.vsComputer.player++;
          else if (macroWinner === state.cpuSymbol) newHistory.vsComputer.cpu++;
          else if (macroWinner === 'draw') newHistory.vsComputer.draw++;
        }
        
        newState.history = newHistory;
        if(typeof window !== 'undefined') localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
        newState.isCpuTurn = false;
        return newState;
      }

      newState.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
      const nextActiveMacroBoardIsWon = !!newState.macroBoardWinners[microRow][microCol];
      newState.activeMacroBoard = nextActiveMacroBoardIsWon ? null : [microRow, microCol];

      if (newState.gameMode === 'pvc') {
        newState.isCpuTurn = newState.currentPlayer === newState.cpuSymbol;
      }
      
      return newState;
    }
    case 'RESTART_GAME': {
      const isCpuTurn = state.gameMode === 'pvc' && state.cpuSymbol === 'X';
      return {
        ...initialState,
        history: state.history,
        gameStarted: true,
        gameMode: state.gameMode,
        playerSymbol: state.playerSymbol,
        cpuSymbol: state.cpuSymbol,
        difficulty: state.difficulty,
        isCpuTurn
      };
    }
    case 'GO_TO_MENU': {
      return {
        ...initialState,
        history: state.history,
      };
    }
    case 'SET_CPU_TURN': {
        return {
            ...state,
            isCpuTurn: action.payload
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
  const { toast } = useToast();

  useEffect(() => {
    if (gameState.isCpuTurn && !gameState.winner) {
      const performCpuMove = () => {
        try {
          const move = getComputerMove(gameState);

          if (move) {
            dispatch({ type: 'MAKE_MOVE', payload: move });
          } else {
            // This should ideally not happen if there are valid moves.
            throw new Error("Computer failed to find a valid move.");
          }
        } catch (error) {
          console.error("Error during Computer move:", error);
          toast({
            variant: "destructive",
            title: "Computer Error",
            description: "The computer failed to make a move. You can try again or restart the game.",
          });
          dispatch({ type: 'SET_CPU_TURN', payload: false });
        }
      };

      const delay = gameState.difficulty === 'ultimate' ? 500 : 1000;
      const timeoutId = setTimeout(performCpuMove, delay);
      return () => clearTimeout(timeoutId);
    }
  }, [gameState, toast]);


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
