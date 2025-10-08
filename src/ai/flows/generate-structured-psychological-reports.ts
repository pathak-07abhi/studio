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
  prompt: `You are an AI generating structured psychological reports for astronauts.

Analyze the following data concisely:
- Emotional State Trends: {{{emotionalStateTrends}}}
- Stress Levels: {{{stressLevels}}}
- Well-being Metrics: {{{wellBeingMetrics}}}
- Additional Context: {{{additionalContext}}}

Generate a professional, structured report with actionable insights.

The report MUST use the following uppercase headings. Do not use markdown like '#' or '**'.
- EXECUTIVE SUMMARY
- EMOTIONAL STATE ANALYSIS
- STRESS LEVEL ASSESSMENT
- WELL-BEING METRICS REVIEW
- RECOMMENDATIONS

Under each heading, use concise bullet points.
All text, including headings and bullets, MUST be left-aligned with no indentation.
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
