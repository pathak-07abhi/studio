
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
  label: z.enum(["Happy", "Sad", "Angry", "Fear", "Surprise", "Disgust", "Neutral", "Loneliness", "Homesickness", "Depression", "Anxiety", "Irritability", "Mood Swings", "Emotional Distress"]).describe('The emotion label.'),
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
  isFaceDetected: z.boolean().describe('Whether a human face was detected in the video input.'),
  emotions: z.array(EmotionScoreSchema).describe('An array of detected emotions and their scores. This should be empty if no face is detected.'),
  overallConfidence: z.number().min(0).max(100).describe('The overall confidence of the model in its predictions. This should be 0 if no face is detected.'),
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
  prompt: `You are an expert AI psychologist trained in multi-modal emotion analysis. Your task is to detect the user's emotional state with high accuracy based on the provided video and audio inputs.

First, determine if a human face is present in the video.
- If no human face is detected, set 'isFaceDetected' to false, return an empty 'emotions' array, and set 'overallConfidence' to 0.
- If a human face is detected, set 'isFaceDetected' to true and proceed with the analysis.

Analyze the user's facial expressions, body language, vocal tone, and speech patterns from the following media.
{{#if videoDataUri}}
  Video: {{media url=videoDataUri}}
{{/if}}
{{#if audioDataUri}}
  Audio: {{media url=audioDataUri}}
{{/if}}

Based on your analysis, provide a list of detected emotions with their corresponding confidence scores (from 0 to 100). The emotions to analyze for are:
- Universal Facial Expressions: "Happy", "Sad", "Angry", "Fear", "Surprise", "Disgust", "Neutral".
- Complex Psychological States: "Loneliness", "Homesickness", "Depression", "Anxiety", "Irritability", "Mood Swings", "Emotional Distress".

Finally, provide an overall confidence score for your entire prediction, reflecting how certain you are about the combined analysis.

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
