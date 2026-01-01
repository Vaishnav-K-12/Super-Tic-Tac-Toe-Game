'use client';

import { useGame } from './game-provider';
import Cell from './cell';
import { cn } from '@/lib/utils';
import { IconO, IconX } from './icons';

interface MicroBoardProps {
  macroRow: number;
  macroCol: number;
}

export default function MicroBoard({ macroRow, macroCol }: MicroBoardProps) {
  const { gameState, dispatch } = useGame();
  const { board, macroBoardWinners, activeMacroBoard, winner, currentPlayer, playerSymbol, gameMode, isAiThinking } = gameState;

  const microBoard = board[macroRow][macroCol];
  const microWinner = macroBoardWinners[macroRow][macroCol];
  
  const isActive = activeMacroBoard ? activeMacroBoard[0] === macroRow && activeMacroBoard[1] === macroCol : true;
  const isPlayerTurn = gameMode === 'ai' ? currentPlayer === playerSymbol : true;

  const handleCellClick = (microRow: number, microCol: number) => {
    if (winner || microWinner || board[macroRow][macroCol][microRow][microCol] || !isActive || !isPlayerTurn || isAiThinking) {
      return;
    }
    dispatch({ type: 'MAKE_MOVE', payload: { macroRow, macroCol, microRow, microCol } });
  };

  return (
    <div
      className={cn(
        'relative aspect-square bg-card/80 rounded-md shadow-inner transition-all duration-300',
        isActive && !winner && isPlayerTurn && !isAiThinking && 'bg-card shadow-lg shadow-accent/50 ring-2 ring-accent',
        !isActive && !winner && 'opacity-60',
        microWinner && 'bg-primary/10'
      )}
    >
      {microWinner ? (
        <div className="absolute inset-0 flex items-center justify-center p-2">
            {microWinner === 'X' && <IconX className="text-blue-500/70" />}
            {microWinner === 'O' && <IconO className="text-pink-500/70" />}
        </div>
      ) : (
        <div className="grid grid-cols-3 grid-rows-3 gap-0.5 md:gap-1 p-0.5 md:p-1 h-full w-full">
          {microBoard.map((row, microRowIndex) =>
            row.map((cell, microColIndex) => (
              <Cell
                key={`${microRowIndex}-${microColIndex}`}
                value={cell}
                onClick={() => handleCellClick(microRowIndex, microColIndex)}
                isClickable={isActive && !winner && !cell && isPlayerTurn && !isAiThinking}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
