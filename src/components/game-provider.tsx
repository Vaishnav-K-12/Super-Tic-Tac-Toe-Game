'use client';
import { createContext, useContext, useReducer, useEffect, useCallback, type ReactNode, useRef } from 'react';
import type { GameState, GameMode, Player, Difficulty, GameHistory } from '@/lib/types';
import { createInitialBoard, createInitialMacroWinners, checkWinner } from '@/lib/game-logic';
import { suggestNextMove } from '@/ai/flows/suggest-next-move';
import { useToast } from '@/hooks/use-toast';

type GameAction =
  | { type: 'START_GAME'; payload: { gameMode: GameMode; playerSymbol: Player; difficulty: Difficulty } }
  | { type: 'MAKE_MOVE'; payload: { macroRow: number; macroCol: number; microRow: number; microCol: number } }
  | { type: 'AI_START_THINKING' }
  | { type: 'AI_MOVE'; payload: { macroRow: number; macroCol: number; microRow: number; microCol: number } }
  | { type: 'AI_STOP_THINKING' }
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
  aiSymbol: 'O',
  difficulty: 'medium',
  isAiThinking: false,
  history: getInitialHistory(),
  gameStarted: false,
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME': {
      const { gameMode, playerSymbol, difficulty } = action.payload;
      const newState = {
        ...initialState,
        history: state.history,
        gameStarted: true,
        gameMode,
        playerSymbol,
        difficulty,
        aiSymbol: playerSymbol === 'X' ? 'O' : 'X',
      };
      if (newState.gameMode === 'ai' && newState.currentPlayer === newState.aiSymbol) {
        newState.isAiThinking = true;
      }
      return newState;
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
      
      if (newState.gameMode === 'ai' && newState.currentPlayer === newState.aiSymbol) {
        newState.isAiThinking = true;
      }

      return newState;
    }
    case 'AI_MOVE': {
        const { macroRow, macroCol, microRow, microCol } = action.payload;
        
        const newState = JSON.parse(JSON.stringify(state)) as GameState;
        newState.isAiThinking = false;

        // Ensure AI is not making a move when it's not its turn or game is over
        if (newState.currentPlayer !== newState.aiSymbol || newState.winner) {
          return newState;
        }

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
        } else {
          newState.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
        }
  
        const nextActiveMacroBoardIsWon = !!newState.macroBoardWinners[microRow][microCol];
        newState.activeMacroBoard = nextActiveMacroBoardIsWon ? null : [microRow, microCol];
        
        return newState;
    }
    case 'AI_START_THINKING': {
      return { ...state, isAiThinking: true };
    }
    case 'AI_STOP_THINKING': {
        return { ...state, isAiThinking: false };
    }
    case 'RESTART_GAME': {
      const newState = {
        ...initialState,
        history: state.history,
        gameStarted: true,
        gameMode: state.gameMode,
        playerSymbol: state.playerSymbol,
        aiSymbol: state.aiSymbol,
        difficulty: state.difficulty,
      };
      if (newState.gameMode === 'ai' && newState.currentPlayer === newState.aiSymbol) {
        newState.isAiThinking = true;
      }
      return newState;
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
  const { toast } = useToast();
  const isHandlingAiMove = useRef(false);

  const handleAiMove = useCallback(async (state: GameState) => {
    if (isHandlingAiMove.current) return;
    isHandlingAiMove.current = true;

    try {
      const boardStrings = state.board.map(macroRow =>
        macroRow.map(microRow =>
          microRow.map(row => row.map(cell => cell || ''))
        )
      );
      
      const move = await suggestNextMove({ board: boardStrings, player: state.aiSymbol });
      
      const { macroRow, macroCol, microRow, microCol } = move;

      // Double check validity before dispatching
      if (
          macroRow >= 0 && macroRow < 3 &&
          macroCol >= 0 && macroCol < 3 &&
          microRow >= 0 && microRow < 3 &&
          microCol >= 0 && microCol < 3 &&
          state.board[macroRow][macroCol][microRow][microCol] === null &&
          (!state.activeMacroBoard || (state.activeMacroBoard[0] === macroRow && state.activeMacroBoard[1] === macroCol)) &&
          !state.macroBoardWinners[macroRow][macroCol]
      ) {
          dispatch({ type: 'AI_MOVE', payload: move });
      } else {
        console.error("AI suggested an invalid move. Finding a fallback.", move);
        // Fallback to the first available valid move
        let foundValidMove = false;
        if (state.activeMacroBoard && !state.macroBoardWinners[state.activeMacroBoard[0]][state.activeMacroBoard[1]]) {
            const [activeMacroRow, activeMacroCol] = state.activeMacroBoard;
            for (let r = 0; r < 3; r++) {
                for (let c = 0; c < 3; c++) {
                    if (state.board[activeMacroRow][activeMacroCol][r][c] === null) {
                        dispatch({ type: 'AI_MOVE', payload: { macroRow: activeMacroRow, macroCol: activeMacroCol, microRow: r, microCol: c }});
                        foundValidMove = true;
                        break;
                    }
                }
                if (foundValidMove) break;
            }
        }
        if (!foundValidMove) {
             for (let macroR = 0; macroR < 3; macroR++) {
                for (let macroC = 0; macroC < 3; macroC++) {
                    if (!state.macroBoardWinners[macroR][macroC]) {
                        for (let microR = 0; microR < 3; microR++) {
                            for (let microC = 0; microC < 3; microC++) {
                                if (state.board[macroR][macroC][microR][microC] === null) {
                                    dispatch({ type: 'AI_MOVE', payload: { macroRow: macroR, macroCol: macroC, microRow: microR, microCol: microC }});
                                    foundValidMove = true;
                                    break;
                                }
                            }
                            if (foundValidMove) break;
                        }
                    }
                    if (foundValidMove) break;
                }
                if (foundValidMove) break;
            }
        }
        if (!foundValidMove) {
            console.error("No valid move found for AI.");
            dispatch({ type: 'AI_STOP_THINKING' });
        }
      }
    } catch (error) {
      console.error("Error getting AI move:", error);
      toast({ title: "AI Error", description: "The AI failed to make a move. Forcing a stop.", variant: 'destructive' });
      dispatch({ type: 'AI_STOP_THINKING' });
    } finally {
      isHandlingAiMove.current = false;
    }
  }, [toast]);


  useEffect(() => {
    if (gameState.isAiThinking) {
      // Adding a small delay to allow UI to update before blocking with AI call
      const timer = setTimeout(() => handleAiMove(gameState), 100);
      return () => clearTimeout(timer);
    }
  }, [gameState.isAiThinking, gameState, handleAiMove]);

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
