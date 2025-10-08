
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
  label: z.enum(["Loneliness", "Homesickness", "Depression", "Anxiety", "Irritability", "Mood Swings", "Emotional Distress"]).describe('The emotion label.'),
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
  prompt: `You are an expert AI psychologist trained in multi-modal emotion analysis. Your task is to detect the user's emotional state with high accuracy based on the provided video and audio.

Your analysis process should be as follows:
1.  **Analyze Inputs Separately**: First, analyze each available input modality on its own.
{{#if videoDataUri}}
    - **Video Analysis:** Examine facial expressions (micro-expressions, eye contact, muscle tension), body language (posture, gestures), and overall demeanor.
      Video: {{media url=videoDataUri}}
{{/if}}
{{#if audioDataUri}}
    - **Audio Analysis:** Evaluate vocal tone, pitch, pace, volume, and any emotional inflections in the user's speech.
      Audio: {{media url=audioDataUri}}
{{/if}}

2.  **Synthesize Findings**: After analyzing the inputs, synthesize your findings into a single, cohesive assessment. If cues from different modalities conflict, use your expert judgment to determine the most likely emotional state.

3.  **Determine Scores**: Based on your comprehensive analysis, provide a list of detected emotions with their corresponding confidence scores (from 0 to 100). The primary emotions to focus on are: "Loneliness", "Homesickness", "Depression", "Anxiety", "Irritability", "Mood Swings", and "Emotional Distress".

4.  **Calculate Overall Confidence**: Finally, provide an overall confidence score for your entire prediction, reflecting how certain you are about the combined analysis.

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
