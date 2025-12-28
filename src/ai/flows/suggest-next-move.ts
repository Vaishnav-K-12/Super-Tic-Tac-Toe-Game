'use server';

/**
 * @fileOverview AI-powered move suggestion for Super Tic-Tac-Toe.
 *
 * This file defines a Genkit flow that analyzes the current Super Tic-Tac-Toe board state
 * and suggests the next best move for the player.
 *
 * @module ai/flows/suggest-next-move
 *
 * @typedef {Object} SuggestNextMoveInput
 * @property {string[][][]} board - A 3x3x3x3 array representing the Super Tic-Tac-Toe board state.
 * Each element is either 'X', 'O', or '' (empty).
 * @property {string} player - The player for whom to suggest the next move ('X' or 'O').
 *
 * @typedef {Object} SuggestNextMoveOutput
 * @property {number} macroRow - The row of the macro board (0-2).
 * @property {number} macroCol - The column of the macro board (0-2).
 * @property {number} microRow - The row of the micro board (0-2).
 * @property {number} microCol - The column of the micro board (0-2).
 *
 * @function suggestNextMove
 * @param {SuggestNextMoveInput} input - The input data for the flow.
 * @returns {Promise<SuggestNextMoveOutput>} A promise that resolves with the suggested move.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestNextMoveInputSchema = z.object({
  board: z
    .array(z.array(z.array(z.array(z.string()))))
    .describe(
      'A 3x3x3x3 array representing the Super Tic-Tac-Toe board state. Each element is either \'X\', \'O\', or \'\' (empty).'
    ),
  player: z.string().describe('The player for whom to suggest the next move (\'X\' or \'O\').'),
});

export type SuggestNextMoveInput = z.infer<typeof SuggestNextMoveInputSchema>;

const SuggestNextMoveOutputSchema = z.object({
  macroRow: z.number().describe('The row of the macro board (0-2).'),
  macroCol: z.number().describe('The column of the macro board (0-2).'),
  microRow: z.number().describe('The row of the micro board (0-2).'),
  microCol: z.number().describe('The column of the micro board (0-2).'),
});

export type SuggestNextMoveOutput = z.infer<typeof SuggestNextMoveOutputSchema>;

const suggestNextMovePrompt = ai.definePrompt({
  name: 'suggestNextMovePrompt',
  input: {schema: SuggestNextMoveInputSchema},
  output: {schema: SuggestNextMoveOutputSchema},
  prompt: `You are an expert Super Tic-Tac-Toe strategist. Given the current board state and the player's turn, you will suggest the next best move.

Board State:
{{#each board}}
  {{#each this}}
    {{#each this}}
      {{#each this}}
        {{this}} 
      {{/each}}
    {{/each}}
  {{/each}}
{{/each}}

Player: {{{player}}}

Consider the rules of Super Tic-Tac-Toe. Provide the macro board row and column (0-2), and the micro board row and column (0-2) for the suggested move.

Make sure the suggested move is valid and follows Super Tic-Tac-Toe rules.

{
  "macroRow": number,
  "macroCol": number,
  "microRow": number,
  "microCol": number
}`,
});

const suggestNextMoveFlow = ai.defineFlow(
  {
    name: 'suggestNextMoveFlow',
    inputSchema: SuggestNextMoveInputSchema,
    outputSchema: SuggestNextMoveOutputSchema,
  },
  async input => {
    const {output} = await suggestNextMovePrompt(input);
    return output!;
  }
);

export async function suggestNextMove(input: SuggestNextMoveInput): Promise<SuggestNextMoveOutput> {
  return suggestNextMoveFlow(input);
}

