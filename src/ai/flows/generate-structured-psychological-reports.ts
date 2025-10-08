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
  prompt: `You are an AI that generates structured psychological reports for astronauts.

Analyze the following data:
- Emotional State Trends: {{{emotionalStateTrends}}}
- Stress Levels: {{{stressLevels}}}
- Well-being Metrics: {{{wellBeingMetrics}}}
- Additional Context: {{{additionalContext}}}

Generate a professional report. The report must be clear and concise.
Ensure all text is left-aligned. Do not use any markdown or special formatting.

The report MUST include the following sections, with each heading on its own line followed by the content on new lines:

EXECUTIVE SUMMARY:
[Provide a brief, one-sentence summary of the overall assessment.]

ASSESSMENT:
- Emotional State: [Key finding from trends]
- Stress Level: [Key finding from stress levels]
- Well-being Score: [Key finding from well-being metrics]
- Key Concern: [Identify the primary concern, if any]

RECOMMENDATIONS:
- [Provide a concise, bulleted list of 2-3 actionable recommendations.]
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
