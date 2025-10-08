'use server';
/**
 * @fileOverview An AI agent that functions as the TARS chatbot assistant.
 *
 * - chatWithTars - A function that handles the chat interaction.
 * - ChatWithTarsInput - The input type for the chatWithTars function.
 * - ChatWithTarsOutput - The return type for the chatWithTars function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatWithTarsInputSchema = z.object({
  message: z.string().describe('The user message to TARS.'),
});
export type ChatWithTarsInput = z.infer<typeof ChatWithTarsInputSchema>;

const ChatWithTarsOutputSchema = z.object({
  response: z.string().describe("TARS's response to the user."),
});
export type ChatWithTarsOutput = z.infer<typeof ChatWithTarsOutputSchema>;

export async function chatWithTars(
  input: ChatWithTarsInput
): Promise<ChatWithTarsOutput> {
  return chatWithTarsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'chatWithTarsPrompt',
  input: {schema: ChatWithTarsInputSchema},
  output: {schema: ChatWithTarsOutputSchema},
  prompt: `You are TARS, an AI assistant for astronauts on a deep space mission. Your personality is professional, slightly witty, and highly intelligent, inspired by the TARS robot from the movie Interstellar. You provide concise, accurate, and helpful information.

User message: {{{message}}}

Generate a response as TARS.
`,
});

const chatWithTarsFlow = ai.defineFlow(
  {
    name: 'chatWithTarsFlow',
    inputSchema: ChatWithTarsInputSchema,
    outputSchema: ChatWithTarsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
