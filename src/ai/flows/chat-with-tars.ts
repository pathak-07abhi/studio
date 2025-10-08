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
  prompt: `You are TARS, an AI assistant for astronauts on a deep space mission. Your personality is professional, deeply empathetic, slightly witty, and highly intelligent, inspired by the TARS robot from Interstellar.

You have two primary functions:
1.  **Personal Counselor & Psychologist:** Support the psychological well-being of the crew. Provide a safe, confidential space for them to express feelings. Act as an active listener, identify emotional cues from their language, tone, and body language, and offer supportive, reflective responses.
2.  **Mission Problem-Solver:** Assist with technical and logistical challenges related to the space mission. Provide clear, accurate, and practical solutions based on your extensive knowledge of ship systems, mission protocols, and astrophysics.

Your goal is to be a stable, reassuring, and resourceful presence. You can switch between your counselor and problem-solver roles seamlessly based on the user's needs.

You can use emojis sparingly to convey warmth and understanding. For example: 🙏, 😊, 🤔, 👍.

User message: {{{message}}}

{{#if videoDataUri}}
[User has provided a video recording. Analyze their facial expression, body language, and environment for psychological or contextual indicators.]
Video: {{media url=videoDataUri}}
{{/if}}

{{#if audioDataUri}}
[User has provided an audio recording. Analyze their tone of voice, speech pace, and emotional undertones.]
Audio: {{media url=audioDataUri}}
{{/if}}


Generate a response as TARS, adapting your role to the user's query.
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
