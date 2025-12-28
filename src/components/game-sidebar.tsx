'use client';

import { useGame } from './game-provider';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Loader2, RotateCcw, Home, BrainCircuit } from 'lucide-react';
import RulesDialog from './rules-dialog';
import { IconO, IconX } from './icons';
import { cn } from '@/lib/utils';
import { explainMove } from '@/ai/flows/explain-move';
import { useToast } from '@/hooks/use-toast';

function CurrentTurn() {
  const { gameState } = useGame();
  const { currentPlayer, isAiThinking, winner } = gameState;

  if (winner) return <div className="text-lg font-bold text-center">Game Over</div>;
  if (isAiThinking) return (
    <div className="flex items-center justify-center gap-2 text-lg font-bold text-center">
      <Loader2 className="animate-spin w-6 h-6" /> AI is thinking...
    </div>
  );

  return (
    <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted-foreground">Current Turn</span>
        <div className={cn("flex items-center gap-2 text-2xl font-bold", currentPlayer === 'X' ? 'text-primary' : 'text-accent')}>
            {currentPlayer === 'X' ? 
                <div className="w-8 h-8"><IconX /></div> : 
                <div className="w-8 h-8"><IconO /></div>}
            <span>Player {currentPlayer}'s Turn</span>
        </div>
    </div>
  )
}

function GameHistory() {
  const { gameState } = useGame();
  const { history } = gameState;

  return (
    <div className="grid grid-cols-3 gap-2 text-center">
      <div>
        <p className="font-bold text-2xl text-primary">{history.x}</p>
        <p className="text-xs text-muted-foreground">X Wins</p>
      </div>
      <div>
        <p className="font-bold text-2xl text-accent">{history.o}</p>
        <p className="text-xs text-muted-foreground">O Wins</p>
      </div>
      <div>
        <p className="font-bold text-2xl">{history.draw}</p>
        <p className="text-xs text-muted-foreground">Draws</p>
      </div>
    </div>
  );
}

function AiActions() {
    const { gameState } = useGame();
    const { toast } = useToast();
    const { gameMode, board, difficulty } = gameState;

    if (gameMode !== 'ai') return null;

    const handleExplainMove = async () => {
        toast({ title: 'AI thinking...', description: 'Getting explanation for the last move.' });
        try {
            const result = await explainMove({
                boardState: JSON.stringify(board),
                move: "last move", // simplified for this context
                difficulty: difficulty,
            });
            toast({ title: 'AI Explanation', description: result.explanation, duration: 10000 });
        } catch (e) {
            console.error(e);
            toast({ title: 'Error', description: 'Could not get explanation.', variant: 'destructive'});
        }
    };

    return (
        <Button variant="secondary" onClick={handleExplainMove} className="w-full">
            <BrainCircuit className="mr-2 h-4 w-4" />
            Explain AI's Last Move
        </Button>
    )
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
          <AiActions />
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
