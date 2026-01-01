import type { Metadata } from 'next';
import './globals.css';
import { GameProvider } from '@/components/game-provider';
import { ThemeProvider } from '@/components/theme-provider';

export const metadata: Metadata = {
  title: 'Super Tic-Tac-Toe Arena',
  description: 'Play the ultimate game of Tic-Tac-Toe, powered by AI.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <GameProvider>
      <ThemeProvider>
        {children}
      </ThemeProvider>
    </GameProvider>
  );
}
