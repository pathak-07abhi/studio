'use server';
/**
 * @fileOverview Generates psychological assessment reports based on astronaut's emotional state trends and data.
 *
 * - generatePsychologicalReport - A function that generates the report.
 * - GeneratePsychologicalReportInput - The input type for the generatePsychologicalReport function.
 * - GeneratePsychologicalReportOutput - The return type for the generatePsychologicalReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePsychologicalReportInputSchema = z.object({
  emotionalStateTrends: z
    .string()
    .describe(
      'A summary of the astronaut’s emotional state trends over a period of time.'
    ),
  stressLevels: z.string().describe('The astronaut’s stress levels over a period of time.'),
  wellBeingMetrics: z
    .string()
    .describe('The astronaut’s well-being metrics over a period of time.'),
  additionalContext: z
    .string()
    .optional()
    .describe('Any additional context or information to consider.'),
});
export type GeneratePsychologicalReportInput = z.infer<
  typeof GeneratePsychologicalReportInputSchema
>;

const GeneratePsychologicalReportOutputSchema = z.object({
  report: z.string().describe('The generated psychological assessment report.'),
});
export type GeneratePsychologicalReportOutput = z.infer<
  typeof GeneratePsychologicalReportOutputSchema
>;

export async function generatePsychologicalReport(
  input: GeneratePsychologicalReportInput
): Promise<GeneratePsychologicalReportOutput> {
  return generatePsychologicalReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePsychologicalReportPrompt',
  input: {schema: GeneratePsychologicalReportInputSchema},
  output: {schema: GeneratePsychologicalReportOutputSchema},
  prompt: `You are an AI assistant that generates psychological assessment reports for astronauts based on their emotional state trends, stress levels, and well-being metrics.

  Emotional State Trends: {{{emotionalStateTrends}}}
  Stress Levels: {{{stressLevels}}}
  Well-being Metrics: {{{wellBeingMetrics}}}
  Additional Context: {{{additionalContext}}}

  Please generate a comprehensive psychological assessment report, summarizing the astronaut's overall well-being and highlighting any potential issues or concerns.
  The report should be detailed and provide actionable insights for the ground team.
  Format the report in a professional and easy-to-understand manner.
`,
});

const generatePsychologicalReportFlow = ai.defineFlow(
  {
    name: 'generatePsychologicalReportFlow',
    inputSchema: GeneratePsychologicalReportInputSchema,
    outputSchema: GeneratePsychologicalReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
