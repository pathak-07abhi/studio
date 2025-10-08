'use server';
/**
 * @fileOverview An AI agent that analyzes user's emotional state in real-time through audio and video inputs.
 *
 * - detectEmotion - A function that handles the emotion detection process.
 * - DetectEmotionInput - The input type for the detectEmotion function.
 * - DetectEmotionOutput - The return type for the detectEmotion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EmotionScoreSchema = z.object({
  label: z.string().describe('The emotion label (e.g., Calm, Focus, Anxiety).'),
  score: z.number().min(0).max(100).describe('The confidence score for the emotion, from 0 to 100.'),
});

const DetectEmotionInputSchema = z.object({
  videoDataUri: z
    .string()
    .optional()
    .describe(
      "A video recording of the user, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  audioDataUri: z
    .string()
    .optional()
    .describe(
      "An audio recording of the user, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectEmotionInput = z.infer<typeof DetectEmotionInputSchema>;

const DetectEmotionOutputSchema = z.object({
  emotions: z.array(EmotionScoreSchema).describe('An array of detected emotions and their scores.'),
  overallConfidence: z.number().min(0).max(100).describe('The overall confidence of the model in its predictions.'),
});
export type DetectEmotionOutput = z.infer<typeof DetectEmotionOutputSchema>;

export async function detectEmotion(
  input: DetectEmotionInput
): Promise<DetectEmotionOutput> {
  return detectEmotionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectEmotionPrompt',
  input: {schema: DetectEmotionInputSchema},
  output: {schema: DetectEmotionOutputSchema},
  prompt: `You are an expert AI trained to analyze human emotions from multimodal inputs. Your task is to detect the user's emotional state based on the provided video and audio.

Analyze the user's facial expression, body language from the video, and their tone of voice from the audio.

{{#if videoDataUri}}
Video input: {{media url=videoDataUri}}
{{/if}}
{{#if audioDataUri}}
Audio input: {{media url=audioDataUri}}
{{/if}}

Based on your analysis, provide a list of detected emotions with their corresponding confidence scores (from 0 to 100). The list of emotions to detect are: "Calm", "Focus", "Anxiety", "Happy", "Sad", "Stress", and "Fatigue". You can include other emotions if they are prominent.

Also, provide an overall confidence score for your entire prediction.

Return the result as a JSON object matching the output schema.
  `,
});

const detectEmotionFlow = ai.defineFlow(
  {
    name: 'detectEmotionFlow',
    inputSchema: DetectEmotionInputSchema,
    outputSchema: DetectEmotionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    if (!output) {
      throw new Error("Unable to get a response from the model.");
    }
    return output;
  }
);
