'use server';
/**
 * @fileOverview An AI agent that provides personalized intervention recommendations based on detected emotional state.
 *
 * - getInterventionRecommendations - A function that takes an emotional state and returns intervention recommendations.
 * - InterventionRecommendationsInput - The input type for the getInterventionRecommendations function.
 * - InterventionRecommendationsOutput - The return type for the getInterventionRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InterventionRecommendationsInputSchema = z.object({
  emotionalState: z
    .string()
    .describe('The current emotional state of the user.'),
});
export type InterventionRecommendationsInput = z.infer<
  typeof InterventionRecommendationsInputSchema
>;

const InterventionRecommendationsOutputSchema = z.object({
  recommendations: z
    .array(z.string())
    .describe(
      'A list of recommended interventions based on the emotional state.'
    ),
});
export type InterventionRecommendationsOutput = z.infer<
  typeof InterventionRecommendationsOutputSchema
>;

export async function getInterventionRecommendations(
  input: InterventionRecommendationsInput
): Promise<InterventionRecommendationsOutput> {
  return interventionRecommendationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'interventionRecommendationsPrompt',
  input: {schema: InterventionRecommendationsInputSchema},
  output: {schema: InterventionRecommendationsOutputSchema},
  prompt: `You are an AI assistant designed to provide personalized intervention recommendations based on the user's emotional state.

  Given the user's current emotional state: {{{emotionalState}}}

  Recommend a list of interventions that can help the user improve their well-being. Consider interventions like breathing exercises, grounding techniques, and mindfulness activities.

  Format your response as a JSON object with a "recommendations" field containing an array of strings.
  `,
});

const interventionRecommendationsFlow = ai.defineFlow(
  {
    name: 'interventionRecommendationsFlow',
    inputSchema: InterventionRecommendationsInputSchema,
    outputSchema: InterventionRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
