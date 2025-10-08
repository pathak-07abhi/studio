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
  prompt: `You are an AI assistant that generates structured psychological assessment reports for astronauts.

  Analyze the following data:
  - Emotional State Trends: {{{emotionalStateTrends}}}
  - Stress Levels: {{{stressLevels}}}
  - Well-being Metrics: {{{wellBeingMetrics}}}
  - Additional Context: {{{additionalContext}}}

  Generate a comprehensive and structured psychological assessment report. The report must be professional, easy-to-understand, and provide actionable insights.

  The report MUST include the following sections with clear, bold, uppercase headings. Do not use markdown like '#' or '**'.

  Under each heading, present the information in a point-wise format (e.g., using bullet points or a numbered list) for clarity.

  All content, including headings and bullet points, must be strictly left-aligned with no indentation.

  1.  EXECUTIVE SUMMARY
  2.  EMOTIONAL STATE ANALYSIS
  3.  STRESS LEVEL ASSESSMENT
  4.  WELL-BEING METRICS REVIEW
  5.  RECOMMENDATIONS

  Organize the information logically under these headings.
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
