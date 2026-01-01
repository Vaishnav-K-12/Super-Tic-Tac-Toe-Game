'use client';
import { useState } from 'react';
import { useGame } from './game-provider';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import type { Player, GameMode, Difficulty } from '@/lib/types';
import { cn } from '@/lib/utils';
import RulesDialog from './rules-dialog';
import { Swords, Bot, Skull } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

export default function PlayerSetup() {
  const { dispatch, gameState } = useGame();
  const [playerSymbol, setPlayerSymbol] = useState<Player>('X');
  const [gameMode, setGameMode] = useState<GameMode>('1v1');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');

  const handleStartGame = () => {
    dispatch({ type: 'START_GAME', payload: { gameMode, playerSymbol, difficulty } });
  };
  
  const isUltimateUnlocked = gameState.history.vsComputer.player >= 100;

  return (
    <Card className="max-w-lg mx-auto w-full shadow-2xl border-2 border-primary/20 bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-3xl font-headline text-center">Game Setup</CardTitle>
        <CardDescription className="text-center">Choose your settings to begin.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        
        <div className="space-y-4">
          <Label className="text-lg font-medium text-center block">Game Mode</Label>
          <RadioGroup value={gameMode ?? '1v1'} onValueChange={(value) => setGameMode(value as GameMode)} className="grid grid-cols-2 gap-4">
            <Label htmlFor="mode-1v1" className={cn("flex flex-col items-center justify-center rounded-md border-2 p-4 cursor-pointer hover:bg-accent/50 transition-colors gap-2", gameMode === '1v1' && 'border-primary bg-accent')}>
              <Swords className="w-8 h-8" />
              <span className="font-bold">1 vs 1 Local</span>
              <RadioGroupItem value="1v1" id="mode-1v1" className="sr-only" />
            </Label>
            <Label htmlFor="mode-pvc" className={cn("flex flex-col items-center justify-center rounded-md border-2 p-4 cursor-pointer hover:bg-accent/50 transition-colors gap-2", gameMode === 'pvc' && 'border-primary bg-accent')}>
              <Bot className="w-8 h-8" />
              <span className="font-bold">vs Computer</span>
              <RadioGroupItem value="pvc" id="mode-pvc" className="sr-only" />
            </Label>
          </RadioGroup>
        </div>
        
        {gameMode === 'pvc' && (
          <div className="space-y-4">
            <Label className="text-lg font-medium text-center block">Difficulty</Label>
            <Select value={difficulty} onValueChange={(value) => setDifficulty(value as Difficulty)}>
              <SelectTrigger>
                <SelectValue placeholder="Select difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
                {isUltimateUnlocked && (
                    <SelectItem value="ultimate" className="text-destructive font-bold">
                        <div className="flex items-center gap-2">
                            <Skull className="w-4 h-4" />
                            Ultimate
                        </div>
                    </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
        )}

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
