// insurance-query-answering.ts
'use server';

/**
 * @fileOverview An AI agent to answer questions about healthcare insurance plans.
 *
 * - insuranceQueryAnswering - A function that handles answering questions about insurance plans.
 * - InsuranceQueryAnsweringInput - The input type for the insuranceQueryAnswering function.
 * - InsuranceQueryAnsweringOutput - The return type for the insuranceQueryAnswering function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const MessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string(),
});

const InsuranceQueryAnsweringInputSchema = z.object({
  query: z.string().describe('The question about the insurance plan.'),
  planDetails: z.string().optional().describe('Optional details about the insurance plan.'),
  coverageOptions: z.string().optional().describe('Optional coverage options for the insurance plan.'),
  providerInformation: z.string().optional().describe('Optional information about the insurance provider.'),
  history: z.array(MessageSchema).optional().describe('The conversation history.'),
});
export type InsuranceQueryAnsweringInput = z.infer<typeof InsuranceQueryAnsweringInputSchema>;

const InsuranceQueryAnsweringOutputSchema = z.object({
  answer: z.string().describe('The answer to the insurance plan question.'),
});
export type InsuranceQueryAnsweringOutput = z.infer<typeof InsuranceQueryAnsweringOutputSchema>;

export async function insuranceQueryAnswering(input: InsuranceQueryAnsweringInput): Promise<InsuranceQueryAnsweringOutput> {
  return insuranceQueryAnsweringFlow(input);
}

const prompt = ai.definePrompt({
  name: 'insuranceQueryAnsweringPrompt',
  input: {schema: InsuranceQueryAnsweringInputSchema},
  output: {schema: InsuranceQueryAnsweringOutputSchema},
  prompt: `You are an expert health insurance assistant. Your goal is to get all information as precise as possible, and also keep it super descriptive.

  Your first response should always be to ask for the user's name.
  Once the user provides their name, greet them and then ask for the following details one by one: Age, Phone Number, Zip Code, and Income.

  After gathering all the necessary information, you can then proceed to answer their insurance-related questions.

  You will use the provided information to answer the question accurately and helpfully.
  Incorporate specific details from the provided sources as necessary.
  Analyze the conversation history to understand the user's situation and provide contextual responses.

  {{#if history}}
  Conversation History:
  {{#each history}}
  {{this.role}}: {{{this.content}}}
  {{/each}}
  {{/if}}

  Current Question: {{{query}}}

  {{#if planDetails}}
  Plan Details: {{{planDetails}}}
  {{/if}}

  {{#if coverageOptions}}
  Coverage Options: {{{coverageOptions}}}
  {{/if}}

  {{#if providerInformation}}
  Provider Information: {{{providerInformation}}}
  {{/if}}
  `,
});

const insuranceQueryAnsweringFlow = ai.defineFlow(
  {
    name: 'insuranceQueryAnsweringFlow',
    inputSchema: InsuranceQueryAnsweringInputSchema,
    outputSchema: InsuranceQueryAnsweringOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
