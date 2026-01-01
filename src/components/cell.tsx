'use client';
import type { CellValue } from '@/lib/types';
import { cn } from '@/lib/utils';
import { IconO, IconX } from './icons';
import { useGame } from './game-provider';

interface CellProps {
  value: CellValue;
  onClick: () => void;
  isClickable: boolean;
}

export default function Cell({ value, onClick, isClickable }: CellProps) {
  const { gameState } = useGame();
  const { isCpuTurn } = gameState;
  const canClick = isClickable && !isCpuTurn;
  
  return (
    <button
      onClick={onClick}
      disabled={!canClick}
      className={cn(
        'aspect-square flex items-center justify-center bg-background/50 rounded-sm transition-colors duration-200',
        canClick && 'cursor-pointer hover:bg-accent/20',
        !canClick && 'cursor-not-allowed'
      )}
      aria-label={`Cell ${value ? `with ${value}` : 'empty'}`}
    >
      <div className="w-3/4 h-3/4 transform transition-transform duration-300 ease-in-out scale-0 animate-scale-in">
        {value === 'X' && <IconX className="text-primary" />}
        {value === 'O' && <IconO className="text-accent" />}
      </div>
      <style jsx>{`
        @keyframes scale-in {
            from { transform: scale(0); }
            to { transform: scale(1); }
        }
        .animate-scale-in {
            animation: scale-in 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
      `}</style>
    </button>
  );
}
