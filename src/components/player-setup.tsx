'use client';
import { useState } from 'react';
import { useGame } from './game-provider';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import type { Player } from '@/lib/types';
import { cn } from '@/lib/utils';
import RulesDialog from './rules-dialog';
import { Swords } from 'lucide-react';

export default function PlayerSetup() {
  const { dispatch } = useGame();
  const [playerSymbol, setPlayerSymbol] = useState<Player>('X');

  const handleStartGame = () => {
    dispatch({ type: 'START_GAME', payload: { gameMode: '1v1', playerSymbol } });
  };

  return (
    <Card className="max-w-lg mx-auto w-full shadow-2xl border-2 border-primary/20 bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-3xl font-headline text-center">Game Setup</CardTitle>
        <CardDescription className="text-center">Choose your settings to begin.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        
        <div className="space-y-4">
            <Label className="text-lg font-medium text-center block">Game Mode</Label>
            <div className="p-4 border-2 border-primary bg-accent rounded-md text-center flex items-center justify-center gap-2">
                <Swords className="w-5 h-5" />
                <span className="font-bold">1 vs 1 Local</span>
            </div>
        </div>

        <div className="space-y-4">
          <Label className="text-lg font-medium text-center block">Choose Your Symbol (Player 1)</Label>
           <RadioGroup defaultValue="X" value={playerSymbol} onValueChange={(value: string) => setPlayerSymbol(value as Player)} className="grid grid-cols-2 gap-4">
            <Label htmlFor="symbol-x" className={cn("flex items-center justify-center rounded-md border-2 p-4 text-4xl font-bold cursor-pointer hover:bg-accent/50 transition-colors", playerSymbol === 'X' && 'border-primary bg-accent')}>
              X
              <RadioGroupItem value="X" id="symbol-x" className="sr-only" />
            </Label>
            <Label htmlFor="symbol-o" className={cn("flex items-center justify-center rounded-md border-2 p-4 text-4xl font-bold cursor-pointer hover:bg-accent/50 transition-colors", playerSymbol === 'O' && 'border-primary bg-accent')}>
              O
              <RadioGroupItem value="O" id="symbol-o" className="sr-only" />
            </Label>
          </RadioGroup>
        </div>

        <div className="flex flex-col gap-4 pt-4">
          <Button onClick={handleStartGame} size="lg" className="w-full text-lg">
            Start Game
          </Button>
          <RulesDialog>
            <Button variant="outline" className="w-full">
              How to Play
            </Button>
          </RulesDialog>
        </div>
      </CardContent>
    </Card>
  );
}
