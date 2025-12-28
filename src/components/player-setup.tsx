'use client';
import { useState } from 'react';
import { useGame } from './game-provider';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { User, Bot, Swords } from 'lucide-react';
import type { GameMode, Player, Difficulty } from '@/lib/types';
import { cn } from '@/lib/utils';
import RulesDialog from './rules-dialog';

export default function PlayerSetup() {
  const { dispatch } = useGame();
  const [gameMode, setGameMode] = useState<GameMode>('ai');
  const [playerSymbol, setPlayerSymbol] = useState<Player>('X');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');

  const handleStartGame = () => {
    dispatch({ type: 'START_GAME', payload: { gameMode, playerSymbol, difficulty } });
  };

  return (
    <Card className="max-w-md mx-auto w-full shadow-2xl border-2 border-primary/20 bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-3xl font-headline text-center">Game Setup</CardTitle>
        <CardDescription className="text-center">Choose your game mode and options to begin.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
          <Label className="text-lg font-medium">Game Mode</Label>
          <RadioGroup defaultValue="ai" value={gameMode || ''} onValueChange={(value: string) => setGameMode(value as GameMode)} className="grid grid-cols-2 gap-4">
            <Label htmlFor="mode-ai" className={cn("flex flex-col items-center justify-center rounded-md border-2 p-4 cursor-pointer hover:bg-accent/50 transition-colors", gameMode === 'ai' && 'border-primary bg-accent')}>
              <Bot className="mb-2 h-8 w-8" />
              <span className="font-bold">vs AI</span>
              <RadioGroupItem value="ai" id="mode-ai" className="sr-only" />
            </Label>
            <Label htmlFor="mode-1v1" className={cn("flex flex-col items-center justify-center rounded-md border-2 p-4 cursor-pointer hover:bg-accent/50 transition-colors", gameMode === '1v1' && 'border-primary bg-accent')}>
              <Swords className="mb-2 h-8 w-8" />
              <span className="font-bold">1 vs 1</span>
              <RadioGroupItem value="1v1" id="mode-1v1" className="sr-only" />
            </Label>
          </RadioGroup>
        </div>

        <div className="space-y-4">
          <Label className="text-lg font-medium">Choose Your Symbol</Label>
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

        {gameMode === 'ai' && (
          <div className="space-y-4">
            <Label htmlFor="difficulty" className="text-lg font-medium">AI Difficulty</Label>
            <Select value={difficulty} onValueChange={(value: string) => setDifficulty(value as Difficulty)}>
              <SelectTrigger id="difficulty" className="w-full">
                <SelectValue placeholder="Select difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="flex flex-col gap-4">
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
