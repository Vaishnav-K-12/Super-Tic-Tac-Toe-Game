'use client';

import { useGame } from '@/components/game-provider';
import { Toaster } from "@/components/ui/toaster";
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { gameState } = useGame();
  const isUltimate = gameState.gameMode === 'pvc' && gameState.difficulty === 'ultimate';
  
  // Prevent hydration mismatch by delaying scary theme application until client-side
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <html lang="en" className={cn(
      'dark',
      isMounted && isUltimate && 'theme-scary'
    )}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Creepster&family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn(
        "font-body antialiased",
        isMounted && isUltimate && "font-scary"
      )}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
