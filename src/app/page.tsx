'use client';
import { GameProvider, useGame } from '@/components/game-provider';
import PlayerSetup from '@/components/player-setup';
import GameBoard from '@/components/game-board';
import GameSidebar from '@/components/game-sidebar';
import { Swords, Bot } from 'lucide-react';

function GameScreen() {
  const { gameState } = useGame();

  return (
    <div className="flex flex-col lg:flex-row gap-8 p-4 sm:p-6 md:p-8">
      <div className="flex-grow flex items-center justify-center">
        <GameBoard />
      </div>
      <GameSidebar />
    </div>
  );
}

function App() {
  const { gameState } = useGame();
  const { gameMode } = gameState;
  const isGameStarted = gameMode !== null;

  const getGameModeLabel = () => {
    if (gameMode === '1v1') {
      return (
        <>
          <Swords className="w-5 h-5 text-accent" />
          <span>1v1 Local Match</span>
        </>
      );
    }
    if (gameMode === 'pvc') {
      return (
        <>
          <Bot className="w-5 h-5 text-accent" />
          <span>vs Computer ({gameState.difficulty})</span>
        </>
      );
    }
    return null;
  }

  return (
    <main className="min-h-screen w-full bg-background font-body">
      <div className="container mx-auto flex flex-col items-center justify-center min-h-screen py-10">
        <header className="text-center mb-6">
          <h1 className="text-4xl sm:text-5xl font-bold font-headline tracking-tighter text-primary">
            Super Tic-Tac-Toe Arena
          </h1>
          {isGameStarted && (
            <div className="flex items-center justify-center gap-2 mt-2 text-muted-foreground font-medium capitalize">
                {getGameModeLabel()}
            </div>
          )}
        </header>
        <div className="w-full">
          {isGameStarted ? <GameScreen /> : <PlayerSetup />}
        </div>
      </div>
    </main>
  );
}

export default function Home() {
  return (
    <GameProvider>
      <App />
    </GameProvider>
  );
}
