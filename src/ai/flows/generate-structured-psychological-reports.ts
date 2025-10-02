'use server';
/**
 * @fileOverview Generates structured psychological assessment reports based on astronaut's emotional state trends and data.
 *
 * - generateStructuredPsychologicalReport - A function that generates the structured report.
 * - GenerateStructuredPsychologicalReportInput - The input type for the generateStructuredPsychologicalReport function.
 * - GenerateStructuredPsychologicalReportOutput - The return type for the generateStructuredPsychologicalReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateStructuredPsychologicalReportInputSchema = z.object({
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
export type GenerateStructuredPsychologicalReportInput = z.infer<
  typeof GenerateStructuredPsychologicalReportInputSchema
>;

const GenerateStructuredPsychologicalReportOutputSchema = z.object({
  report: z.string().describe('The generated structured psychological assessment report.'),
});
export type GenerateStructuredPsychologicalReportOutput = z.infer<
  typeof GenerateStructuredPsychologicalReportOutputSchema
>;

export async function generateStructuredPsychologicalReport(
  input: GenerateStructuredPsychologicalReportInput
): Promise<GenerateStructuredPsychologicalReportOutput> {
  return generateStructuredPsychologicalReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateStructuredPsychologicalReportPrompt',
  input: {schema: GenerateStructuredPsychologicalReportInputSchema},
  output: {schema: GenerateStructuredPsychologicalReportOutputSchema},
  prompt: `You are an AI assistant that generates structured psychological assessment reports for astronauts based on their emotional state trends, stress levels, and well-being metrics.

  Emotional State Trends: {{{emotionalStateTrends}}}
  Stress Levels: {{{stressLevels}}}
  Well-being Metrics: {{{wellBeingMetrics}}}
  Additional Context: {{{additionalContext}}}

  Please generate a comprehensive and structured psychological assessment report, summarizing the astronaut's overall well-being and highlighting any potential issues or concerns.
  The report should be detailed, structured, and provide actionable insights for the ground team. Use clear headings and subheadings to organize the information.
  Include the following sections:

  1.  Executive Summary
  2.  Emotional State Analysis
  3.  Stress Level Assessment
  4.  Well-being Metrics Review
  5.  Recommendations

  Format the report in a professional and easy-to-understand manner.
`,
});

const generateStructuredPsychologicalReportFlow = ai.defineFlow(
  {
    name: 'generateStructuredPsychologicalReportFlow',
    inputSchema: GenerateStructuredPsychologicalReportInputSchema,
    outputSchema: GenerateStructuredPsychologicalReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
