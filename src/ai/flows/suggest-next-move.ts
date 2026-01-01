'use server';
/**
 * @fileOverview A flow for suggesting the next move in Super Tic-Tac-Toe.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit/zod';
import type { MacroBoard, Player, Difficulty } from '@/lib/types';

export const SuggestNextMoveInputSchema = z.object({
  board: z.any().describe('A 9x9 nested array representing the game board.'),
  playerSymbol: z.enum(['X', 'O']).describe('The symbol the AI should play as.'),
  activeMacroBoard: z.array(z.number()).nullable().describe('The coordinates [row, col] of the mandatory macro board to play in. If null, any macro board is allowed.'),
  difficulty: z.enum(['easy', 'medium', 'hard']).describe('The difficulty level for the AI.'),
});

export const SuggestNextMoveOutputSchema = z.object({
    macroRow: z.number().int().min(0).max(2),
    macroCol: z.number().int().min(0).max(2),
    microRow: z.number().int().min(0).max(2),
    microCol: z.number().int().min(0).max(2),
}).describe('The suggested move coordinates.');

export type SuggestNextMoveInput = z.infer<typeof SuggestNextMoveInputSchema>;
export type SuggestNextMoveOutput = z.infer<typeof SuggestNextMoveOutputSchema>;

const difficultyPrompts = {
    easy: "You are a beginner player. You should play randomly but must still follow the game rules. Don't think too hard.",
    medium: "You are an intermediate player. You should look for opportunities to win a micro-board and block the opponent from winning a micro-board. You should also consider the macro-board implications of your move.",
    hard: "You are an expert Super Tic-Tac-Toe strategist. Your goal is to win the game. Analyze the entire board, think multiple moves ahead, and use advanced tactics like sacrificing micro-boards to gain a positional advantage on the macro-board. Be ruthless and exploit every mistake."
}

const suggestNextMovePrompt = ai.definePrompt({
  name: 'suggestNextMovePrompt',
  input: { schema: SuggestNextMoveInputSchema.extend({ boardString: z.string(), instruction: z.string() }) },
  output: { schema: SuggestNextMoveOutputSchema },

  prompt: `You are an AI playing Super Tic-Tac-Toe.

  **Game Rules:**
  1.  The game is on a 3x3 grid of smaller 3x3 tic-tac-toe boards (macro-board).
  2.  The first move can be anywhere.
  3.  The position of a move in a micro-board determines the macro-board the opponent must play in. (e.g., a move in the top-right corner of a micro-board sends the opponent to the top-right macro-board).
  4.  To win a micro-board, get three of your symbols in a row. That micro-board is then won and marked with your symbol on the macro-board.
  5.  If a player is sent to a micro-board that is already won or full, they may play in ANY other open micro-board.
  6.  The game is won by winning three micro-boards in a row on the macro-board.

  **Your Task:**
  You must decide the best next move for your symbol ({{{playerSymbol}}}).
  
  **Current State:**
  - Your Symbol: {{{playerSymbol}}}
  - Current Board State (JSON): {{{boardString}}}
  - Active Macro Board: {{{json activeMacroBoard}}}. If null, you can play in any micro-board that is not yet won. If a coordinate is provided, you MUST play in that macro-board.

  **Your Strategy:**
  {{{instruction}}}

  Based on the rules and your strategy, determine the best move. Your move MUST be in a valid, empty cell. If an activeMacroBoard is specified, your move must be within that board. If the activeMacroBoard is full or won, you can move to any other non-won, non-full board.

  Return ONLY the JSON object for your chosen move. Do not include any other text or explanation.
  `,
});

const suggestNextMoveFlow = ai.defineFlow(
  {
    name: 'suggestNextMoveFlow',
    inputSchema: SuggestNextMoveInputSchema,
    outputSchema: SuggestNextMoveOutputSchema,
  },
  async (input) => {
    const instruction = difficultyPrompts[input.difficulty];
    const boardString = JSON.stringify(input.board);
    const { output } = await suggestNextMovePrompt({ ...input, instruction, boardString });
    return output!;
  }
);

export async function suggestNextMove(input: SuggestNextMoveInput): Promise<SuggestNextMoveOutput> {
  return suggestNextMoveFlow(input);
}
