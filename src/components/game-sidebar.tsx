'use client';

import { useGame } from './game-provider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { RotateCcw, Home, Bot } from 'lucide-react';
import RulesDialog from './rules-dialog';
import { IconO, IconX } from './icons';
import { cn } from '@/lib/utils';

function CurrentTurn() {
  const { gameState } = useGame();
  const { currentPlayer, winner, gameMode, playerSymbol, cpuSymbol, isCpuTurn } = gameState;

  if (winner) return <div className="text-lg font-bold text-center">Game Over</div>;

  const getPlayerLabel = () => {
    if (gameMode === 'pvc') {
      if (currentPlayer === playerSymbol) return "Your Turn";
      if (currentPlayer === cpuSymbol) return "Computer's Turn";
    }
    return `Player ${currentPlayer}'s Turn`;
  }

  return (
    <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">Current Turn</span>
        <div className={cn(
            "flex items-center gap-2 text-2xl font-bold", 
            currentPlayer === 'X' ? 'text-primary' : 'text-accent',
            isCpuTurn && 'animate-pulse'
        )}>
            {isCpuTurn ? <Bot className="w-8 h-8" /> : (currentPlayer === 'X' ? 
                <div className="w-8 h-8"><IconX /></div> : 
                <div className="w-8 h-8"><IconO /></div>)}
            <span>{getPlayerLabel()}</span>
        </div>
    </div>
  )
}

function GameHistory() {
  const { gameState } = useGame();
  const { history, gameMode, playerSymbol, cpuSymbol } = gameState;

  const getPlayerLabel = (player: 'x' | 'o') => {
    if (gameMode === 'pvc') {
      if (player === playerSymbol.toLowerCase()) return 'You';
      if (player === cpuSymbol.toLowerCase()) return 'CPU';
    }
    return `${player.toUpperCase()} Wins`;
  }

  return (
    <div className="grid grid-cols-3 gap-2 text-center">
      <div>
        <p className="font-bold text-2xl text-primary">{history.x}</p>
        <p className="text-xs text-muted-foreground">{getPlayerLabel('x')}</p>
      </div>
      <div>
        <p className="font-bold text-2xl text-accent">{history.o}</p>
        <p className="text-xs text-muted-foreground">{getPlayerLabel('o')}</p>
      </div>
      <div>
        <p className="font-bold text-2xl">{history.draw}</p>
        <p className="text-xs text-muted-foreground">Draws</p>
      </div>
    </div>
  );
}

export default function GameSidebar() {
  const { dispatch } = useGame();

  return (
    <Card className="lg:w-80 w-full shadow-lg border-primary/10">
      <CardHeader>
        <CardTitle>Game Info</CardTitle>
        <CardDescription>Status and controls</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="p-4 bg-muted rounded-lg text-center">
            <CurrentTurn />
        </div>
        
        <div>
          <h3 className="font-semibold mb-2 text-center">Score History</h3>
          <GameHistory />
        </div>
        
        <div className="flex flex-col gap-2">
          <Button onClick={() => dispatch({ type: 'RESTART_GAME' })} className="w-full">
            <RotateCcw className="mr-2 h-4 w-4" />
            Restart Game
          </Button>
          <RulesDialog>
            <Button variant="outline" className="w-full">
              How to Play
            </Button>
          </RulesDialog>
          <Button onClick={() => dispatch({ type: 'GO_TO_MENU' })} variant="ghost" className="w-full">
            <Home className="mr-2 h-4 w-4" />
            Back to Menu
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
