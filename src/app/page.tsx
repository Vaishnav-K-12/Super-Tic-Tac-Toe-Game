'use client';
import { GameProvider, useGame } from '@/components/game-provider';
import PlayerSetup from '@/components/player-setup';
import GameBoard from '@/components/game-board';
import GameSidebar from '@/components/game-sidebar';
import { BrainCircuit, Swords } from 'lucide-react';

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

  const isGameStarted = gameState.gameMode !== null;

  return (
    <main className="min-h-screen w-full bg-background font-body">
      <div className="container mx-auto flex flex-col items-center justify-center min-h-screen py-10">
        <header className="text-center mb-6">
          <h1 className="text-4xl sm:text-5xl font-bold font-headline tracking-tighter text-primary">
            Super Tic-Tac-Toe Arena
          </h1>
          {isGameStarted && (
            <div className="flex items-center justify-center gap-2 mt-2 text-muted-foreground font-medium">
              {gameState.gameMode === 'ai' ? (
                <>
                  <BrainCircuit className="w-5 h-5 text-accent" />
                  <span>Player vs AI ({gameState.difficulty})</span>
                </>
              ) : (
                <>
                  <Swords className="w-5 h-5 text-accent" />
                  <span>1v1 Local Match</span>
                </>
              )}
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
