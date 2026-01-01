'use client';
import { createContext, useContext, useReducer, useEffect, type ReactNode, useCallback } from 'react';
import type { GameState, GameMode, Player, Difficulty, GameHistory } from '@/lib/types';
import { createInitialBoard, createInitialMacroWinners, checkWinner } from '@/lib/game-logic';
import { suggestNextMove } from '@/ai/flows/suggest-next-move';
import { useToast } from '@/hooks/use-toast';

type GameAction =
  | { type: 'START_GAME'; payload: { gameMode: GameMode; playerSymbol: Player, difficulty: Difficulty } }
  | { type: 'MAKE_MOVE'; payload: { macroRow: number; macroCol: number; microRow: number; microCol: number } }
  | { type: 'RESTART_GAME' }
  | { type: 'GO_TO_MENU' }
  | { type: 'AI_START_THINKING' }
  | { type: 'AI_STOP_THINKING' };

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
  aiSymbol: 'O',
  difficulty: 'medium',
  history: getInitialHistory(),
  gameStarted: false,
  isAiThinking: false,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME': {
      const { gameMode, playerSymbol, difficulty } = action.payload;
      return {
        ...initialState,
        history: state.history,
        gameStarted: true,
        gameMode,
        playerSymbol,
        aiSymbol: playerSymbol === 'X' ? 'O' : 'X',
        difficulty,
      };
    }
    case 'MAKE_MOVE': {
      const { macroRow, macroCol, microRow, microCol } = action.payload;
      
      const newState = JSON.parse(JSON.stringify(state)) as GameState;
      newState.isAiThinking = false;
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
        aiSymbol: state.aiSymbol,
        difficulty: state.difficulty,
      };
    }
    case 'GO_TO_MENU': {
      return {
        ...initialState,
        history: state.history,
      };
    }
    case 'AI_START_THINKING': {
        return { ...state, isAiThinking: true };
    }
    case 'AI_STOP_THINKING': {
        return { ...state, isAiThinking: false };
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

  const handleAiMove = useCallback(async () => {
    if (gameState.gameMode === 'ai' && gameState.currentPlayer === gameState.aiSymbol && !gameState.winner && !gameState.isAiThinking) {
      dispatch({ type: 'AI_START_THINKING' });
      
      try {
        const boardStrings = gameState.board.map(macroRow => 
          macroRow.map(microRow => 
            microRow.map(row => 
              row.map(cell => cell || ''))));

        const move = await suggestNextMove({
          board: boardStrings,
          player: gameState.aiSymbol,
          activeMacroBoard: gameState.activeMacroBoard,
          difficulty: gameState.difficulty,
        });

        const { macroRow, macroCol, microRow, microCol } = move;

        const isValid = 
          macroRow >= 0 && macroRow < 3 &&
          macroCol >= 0 && macroCol < 3 &&
          microRow >= 0 && microRow < 3 &&
          microCol >= 0 && microCol < 3 &&
          gameState.board[macroRow][macroCol][microRow][microCol] === null &&
          !gameState.macroBoardWinners[macroRow][macroCol] &&
          (!gameState.activeMacroBoard || (gameState.activeMacroBoard[0] === macroRow && gameState.activeMacroBoard[1] === macroCol));

        if (isValid) {
          dispatch({ type: 'MAKE_MOVE', payload: move });
        } else {
          console.error("AI suggested an invalid move, finding a fallback.", move);
          // Fallback to first available valid move
          let foundValidMove = false;
          const searchBoard = (macroR: number, macroC: number) => {
            if (!gameState.macroBoardWinners[macroR][macroC]) {
              for (let microR = 0; microR < 3; microR++) {
                for (let microC = 0; microC < 3; microC++) {
                  if (gameState.board[macroR][macroC][microR][microC] === null) {
                    dispatch({ type: 'MAKE_MOVE', payload: { macroRow: macroR, macroCol: macroC, microRow: microR, microCol: microC } });
                    return true;
                  }
                }
              }
            }
            return false;
          }

          if (gameState.activeMacroBoard) {
            const [activeR, activeC] = gameState.activeMacroBoard;
            if(searchBoard(activeR, activeC)) foundValidMove = true;
          }
          
          if (!foundValidMove) {
            for (let r = 0; r < 3; r++) {
              for (let c = 0; c < 3; c++) {
                if (searchBoard(r,c)) {
                  foundValidMove = true;
                  break;
                }
              }
              if (foundValidMove) break;
            }
          }

          if (!foundValidMove) {
             // This case should ideally not happen if there's no winner yet.
             console.error("Could not find any valid move for AI.");
             dispatch({ type: 'AI_STOP_THINKING' });
          }
        }
      } catch (error) {
        console.error("Error getting AI move:", error);
        toast({
          title: "AI Error",
          description: "The AI failed to make a move. Please try again.",
          variant: 'destructive',
        });
        dispatch({ type: 'AI_STOP_THINKING' });
      }
    }
  }, [gameState.gameMode, gameState.currentPlayer, gameState.aiSymbol, gameState.winner, gameState.isAiThinking, gameState.board, gameState.activeMacroBoard, gameState.difficulty, gameState.macroBoardWinners, toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
        handleAiMove();
    }, 1000); // Add a small delay for better UX

    return () => clearTimeout(timer);
  }, [handleAiMove]);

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
