'use server';

/**
 * @fileOverview A flow that provides a brief overview of common insurance terms and concepts for new users.
 *
 * - initialInsuranceExplanation - A function that returns the overview.
 * - InitialInsuranceExplanationOutput - The return type for the initialInsuranceExplanation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InitialInsuranceExplanationOutputSchema = z.object({
  explanation: z.string().describe('A brief explanation of common insurance terms and concepts.'),
});
export type InitialInsuranceExplanationOutput = z.infer<typeof InitialInsuranceExplanationOutputSchema>;

export async function initialInsuranceExplanation(): Promise<InitialInsuranceExplanationOutput> {
  return initialInsuranceExplanationFlow();
}

const initialInsuranceExplanationPrompt = ai.definePrompt({
  name: 'initialInsuranceExplanationPrompt',
  output: {schema: InitialInsuranceExplanationOutputSchema},
  prompt: `You are an AI assistant designed to explain insurance concepts to new users.
  Provide a brief overview of common insurance terms and concepts to help them get started.
  Keep the explanation concise and easy to understand for someone with no prior knowledge of insurance.
  Focus on terms like premium, deductible, copay, coinsurance, and coverage.
  Also, briefly explain different types of insurance like health, auto, and home insurance.
  The explanation should be no more than 200 words.
  `,
});

const initialInsuranceExplanationFlow = ai.defineFlow(
  {
    name: 'initialInsuranceExplanationFlow',
    outputSchema: InitialInsuranceExplanationOutputSchema,
  },
  async () => {
    const {output} = await initialInsuranceExplanationPrompt({});
    return output!;
  }
);
