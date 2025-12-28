'use client';
import { createContext, useContext, useReducer, useEffect, useCallback, type ReactNode } from 'react';
import type { GameState, GameMode, Player, Difficulty, GameHistory } from '@/lib/types';
import { createInitialBoard, createInitialMacroWinners, checkWinner } from '@/lib/game-logic';
import { suggestNextMove } from '@/ai/flows/suggest-next-move';
import { useToast } from '@/hooks/use-toast';

type GameAction =
  | { type: 'START_GAME'; payload: { gameMode: GameMode; playerSymbol: Player; difficulty: Difficulty } }
  | { type: 'MAKE_MOVE'; payload: { macroRow: number; macroCol: number; microRow: number; microCol: number } }
  | { type: 'AI_START_THINKING' }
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
      return {
        ...initialState,
        history: state.history,
        gameStarted: true,
        gameMode,
        playerSymbol,
        difficulty,
        aiSymbol: playerSymbol === 'X' ? 'O' : 'X',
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
      } else {
        newState.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
      }

      const nextActiveMacroBoardIsWon = !!newState.macroBoardWinners[microRow][microCol];
      newState.activeMacroBoard = nextActiveMacroBoardIsWon ? null : [microRow, microCol];
      newState.isAiThinking = false;

      return newState;
    }
    case 'AI_START_THINKING': {
      return { ...state, isAiThinking: true };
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
            microRow.map(row => row.map(cell => cell || ''))
          )
        );
        
        const move = await suggestNextMove({ board: boardStrings, player: gameState.aiSymbol });
        
        const { macroRow, macroCol, microRow, microCol } = move;

        if (
            gameState.board[macroRow][macroCol][microRow][microCol] === null &&
            (!gameState.activeMacroBoard || (gameState.activeMacroBoard[0] === macroRow && gameState.activeMacroBoard[1] === macroCol))
        ) {
            dispatch({ type: 'MAKE_MOVE', payload: move });
        } else {
            console.error("AI suggested an invalid move, trying again.", move);
            handleAiMove(); // Retry if move is invalid
        }
      } catch (error) {
        console.error("Error getting AI move:", error);
        toast({ title: "AI Error", description: "The AI failed to make a move. Please try again.", variant: 'destructive' });
        dispatch({ type: 'MAKE_MOVE', payload: { macroRow: -1, macroCol: -1, microRow: -1, microCol: -1 } }); // To stop thinking
      }
    }
  }, [
    gameState.gameMode,
    gameState.currentPlayer,
    gameState.aiSymbol,
    gameState.winner,
    gameState.isAiThinking,
    gameState.board,
    gameState.activeMacroBoard,
    toast,
    dispatch,
  ]);


  useEffect(() => {
    handleAiMove();
  }, [gameState.currentPlayer, gameState.gameStarted, handleAiMove]);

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
