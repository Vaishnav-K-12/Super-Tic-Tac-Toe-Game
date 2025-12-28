'use server';
/**
 * @fileOverview Explains why the AI made a move in Super Tic-Tac-Toe.
 *
 * - explainMove - A function that explains the AI's move.
 * - ExplainMoveInput - The input type for the explainMove function.
 * - ExplainMoveOutput - The return type for the explainMove function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainMoveInputSchema = z.object({
  boardState: z.string().describe('The current state of the Super Tic-Tac-Toe board.'),
  move: z.string().describe('The move the AI made, represented as coordinates.'),
  difficulty: z.string().describe('The difficulty level of the AI.'),
});
export type ExplainMoveInput = z.infer<typeof ExplainMoveInputSchema>;

const ExplainMoveOutputSchema = z.object({
  explanation: z.string().describe('The AI explanation for the move.'),
});
export type ExplainMoveOutput = z.infer<typeof ExplainMoveOutputSchema>;

export async function explainMove(input: ExplainMoveInput): Promise<ExplainMoveOutput> {
  return explainMoveFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainMovePrompt',
  input: {schema: ExplainMoveInputSchema},
  output: {schema: ExplainMoveOutputSchema},
  prompt: `You are an AI expert in Super Tic-Tac-Toe.

You have just made a move. Explain your reasoning for making move {{{move}}} on the board state {{{boardState}}}. Take into account that you are playing at difficulty level {{{difficulty}}}. What were you trying to achieve with your move?`,
});

const explainMoveFlow = ai.defineFlow(
  {
    name: 'explainMoveFlow',
    inputSchema: ExplainMoveInputSchema,
    outputSchema: ExplainMoveOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
