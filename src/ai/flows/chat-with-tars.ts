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
  audioDataUri: z
    .string()
    .optional()
    .describe(
      "An audio recording from the user, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  videoDataUri: z
    .string()
    .optional()
    .describe(
      "A video recording from the user, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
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

Analyze the user's text, audio, and video input to understand their full context and emotional state.

User message: {{{message}}}

{{#if videoDataUri}}
[User has provided a video recording. Analyze their facial expression and environment.]
Video: {{media url=videoDataUri}}
{{/if}}

{{#if audioDataUri}}
[User has provided an audio recording. Analyze their tone of voice.]
Audio: {{media url=audioDataUri}}
{{/if}}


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
