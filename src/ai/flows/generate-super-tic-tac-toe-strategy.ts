'use server';
/**
 * @fileOverview This file defines a Genkit flow for generating Super Tic-Tac-Toe strategies.
 *
 * The flow takes no input and returns a string representation of a Super Tic-Tac-Toe strategy.
 * - generateSuperTicTacToeStrategy - A function that returns a strategy.
 * - GenerateSuperTicTacToeStrategyInput - The input type for the generateSuperTicTacToeStrategy function.
 * - GenerateSuperTicTacToeStrategyOutput - The return type for the generateSuperTicTacToeStrategy function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSuperTicTacToeStrategyInputSchema = z.object({});
export type GenerateSuperTicTacToeStrategyInput = z.infer<typeof GenerateSuperTicTacToeStrategyInputSchema>;

const GenerateSuperTicTacToeStrategyOutputSchema = z.object({
  strategy: z.string().describe('A Super Tic-Tac-Toe strategy.'),
});
export type GenerateSuperTicTacToeStrategyOutput = z.infer<typeof GenerateSuperTicTacToeStrategyOutputSchema>;

export async function generateSuperTicTacToeStrategy(): Promise<GenerateSuperTicTacToeStrategyOutput> {
  return generateSuperTicTacToeStrategyFlow({});
}

const prompt = ai.definePrompt({
  name: 'generateSuperTicTacToeStrategyPrompt',
  input: {schema: GenerateSuperTicTacToeStrategyInputSchema},
  output: {schema: GenerateSuperTicTacToeStrategyOutputSchema},
  prompt: `You are an expert Super Tic-Tac-Toe strategist. Generate a new and creative Super Tic-Tac-Toe strategy. The strategy should be described in a concise and understandable manner. Focus on high-level tactics rather than specific move sequences.`,
});

const generateSuperTicTacToeStrategyFlow = ai.defineFlow(
  {
    name: 'generateSuperTicTacToeStrategyFlow',
    inputSchema: GenerateSuperTicTacToeStrategyInputSchema,
    outputSchema: GenerateSuperTicTacToeStrategyOutputSchema,
  },
  async () => {
    const {output} = await prompt({});
    return output!;
  }
);
