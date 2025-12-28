'use client';

import { useGame } from './game-provider';
import MicroBoard from './micro-board';
import { cn } from '@/lib/utils';
import { IconO, IconX } from './icons';

export default function GameBoard() {
  const { gameState } = useGame();
  const { board, winner } = gameState;

  return (
    <div className="relative aspect-square w-full max-w-lg mx-auto">
      <div className={cn(
        "grid grid-cols-3 grid-rows-3 gap-1 md:gap-2 bg-primary/20 p-1 md:p-2 rounded-lg shadow-lg",
        winner && 'opacity-50'
      )}>
        {board.map((macroRow, macroRowIndex) => 
          macroRow.map((microBoard, macroColIndex) => (
            <MicroBoard
              key={`${macroRowIndex}-${macroColIndex}`}
              macroRow={macroRowIndex}
              macroCol={macroColIndex}
            />
          ))
        )}
      </div>
      {winner && (
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <div className="text-center">
            {winner !== 'draw' ? (
              <>
                <div className="w-32 h-32 sm:w-48 sm:h-48">
                  {winner === 'X' ? <IconX className="text-blue-400" /> : <IconO className="text-pink-400" />}
                </div>
                <p className="text-3xl sm:text-5xl font-bold font-headline text-foreground mt-4 animate-pulse">{winner} Wins!</p>
              </>
            ) : (
              <p className="text-4xl sm:text-6xl font-bold font-headline text-foreground">It's a Draw!</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
