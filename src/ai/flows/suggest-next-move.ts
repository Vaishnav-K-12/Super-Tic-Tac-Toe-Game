'use server';
/**
 * @fileOverview An AI flow to suggest the next move in a game of Super Tic-Tac-Toe.
 */

import { ai } from '@/ai/genkit';
import type { Difficulty, Player } from '@/lib/types';
import { googleAI } from '@genkit-ai/google-genai';
import { z } from 'zod';

const SuggestNextMoveInputSchema = z.object({
  board: z.array(z.array(z.array(z.array(z.string())))).describe('The current state of the 9x9 board.'),
  player: z.enum(['X', 'O']).describe('The player whose turn it is.'),
  activeMacroBoard: z.union([z.array(z.number()), z.null()]).describe('The coordinates of the macro board the player must play in. Null if they can play anywhere.'),
  difficulty: z.enum(['easy', 'medium', 'hard']).describe('The difficulty level of the AI.'),
});

const PromptInputSchema = SuggestNextMoveInputSchema.extend({
    instruction: z.string().describe('The instruction for the AI based on difficulty.'),
    boardString: z.string().describe('The JSON string representation of the board state.'),
})

const SuggestNextMoveOutputSchema = z.object({
  macroRow: z.number().min(0).max(2),
  macroCol: z.number().min(0).max(2),
  microRow: z.number().min(0).max(2),
  microCol: z.number().min(0).max(2),
});

export type SuggestNextMoveInput = z.infer<typeof SuggestNextMoveInputSchema>;
export type SuggestNextMoveOutput = z.infer<typeof SuggestNextMoveOutputSchema>;

export async function suggestNextMove(input: SuggestNextMoveInput): Promise<SuggestNextMoveOutput> {
  return suggestNextMoveFlow(input);
}

const difficultyPrompts = {
    easy: `You are a beginner Tic-Tac-Toe player. Make a random valid move, but prefer winning if you see a chance.`,
    medium: `You are an intermediate Tic-Tac-Toe player. You should look for opportunities to win and block the opponent from winning. Make a reasonable strategic move.`,
    hard: `You are a Super Tic-Tac-Toe grandmaster. Analyze the board deeply. Your goal is to make the optimal strategic move to win the game, considering both the micro and macro boards. You must be aggressive and clever.`,
}

const suggestNextMovePrompt = ai.definePrompt({
    name: 'suggestNextMovePrompt',
    input: { schema: PromptInputSchema },
    output: { schema: SuggestNextMoveOutputSchema },
    model: googleAI.model('gemini-1.5-flash-latest'),
    prompt: `
You are playing Super Tic-Tac-Toe. It's your turn to move as player '{{player}}'.
This is a game on a 3x3 grid of smaller 3x3 tic-tac-toe boards.

The main board is a 3x3 "macro board". Each cell of this macro board contains a smaller 3x3 "micro board".
To win the game, you must win 3 micro boards in a row, column, or diagonal on the macro board.

The key rule: The position of your opponent's last move on a micro board determines which macro board cell you must play in for your next move.
For example, if they played in the top-right square of a micro board, you MUST play in the top-right micro board.

If the target micro board is already won or full, you can play in ANY other micro board that is not yet won or full.

Current State:
- You are Player: '{{player}}'
- The AI difficulty is: '{{difficulty}}'.
- {{#if activeMacroBoard}}You MUST play in the macro board at [{{activeMacroBoard.[0]}}, {{activeMacroBoard.[1]}}].{{else}}You can play in ANY open macro board.{{/if}}

The board is represented as a 4D array: board[macroRow][macroCol][microRow][microCol].
An empty cell is represented by an empty string.

This is the current board state:
\`\`\`json
{{{boardString}}}
\`\`\`

{{instruction}}

Your task is to return the coordinates for your next move. You must choose a valid move.
A move is valid if:
1. It's within the legally designated 'activeMacroBoard'. If 'activeMacroBoard' is null, any micro board that is not won or full is a valid target.
2. The chosen cell board[macroRow][macroCol][microRow][microCol] is empty.
3. The micro board at [macroRow][macroCol] has not already been won.

Analyze the board and provide the best possible move based on your difficulty level.
Return your move as a JSON object with 'macroRow', 'macroCol', 'microRow', and 'microCol'.
Do not return a move in a micro board that is already won or full.
Do not return a move in a cell that is already occupied.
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
