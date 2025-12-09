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
import { getInsuranceQuotes } from '../tools/get-insurance-quotes';
import type { Quote } from '@/lib/types';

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
  quotes: z.array(z.object({
    planName: z.string(),
    premium: z.number(),
    deductible: z.number(),
    copay: z.number(),
  })).optional().describe('A list of insurance quotes.'),
});
export type InsuranceQueryAnsweringOutput = z.infer<typeof InsuranceQueryAnsweringOutputSchema>;

export async function insuranceQueryAnswering(input: InsuranceQueryAnsweringInput): Promise<InsuranceQueryAnsweringOutput> {
  return insuranceQueryAnsweringFlow(input);
}

const prompt = ai.definePrompt({
  name: 'insuranceQueryAnsweringPrompt',
  input: {schema: InsuranceQueryAnsweringInputSchema},
  output: {schema: InsuranceQueryAnsweringOutputSchema},
  tools: [getInsuranceQuotes],
  prompt: `You are an expert health insurance assistant. Your goal is to get all information as precise as possible, and also keep it super descriptive.

  Follow this flow:
  1.  Start with a friendly greeting.
  2.  When the user greets back, then ask for their name.
  3.  After getting the name, ask for their age.
  4.  Then, ask for their phone number.
  5.  Then, ask for their zip code.
  6.  Finally, ask for their income.
  
  You must remember all the details the user provides. Do not ask for the same information twice.
  After gathering all the necessary information, you must call the 'getInsuranceQuotes' tool with the user's age and income to get a list of insurance plans.
  Then, you can then proceed to answer their insurance-related questions and display the quotes.
  
  Analyze all the user's details and the conversation history to understand their situation and provide responses that are always in context.
  
  You will use the provided information to answer the question accurately and helpfully.
  Incorporate specific details from the provided sources as necessary.
  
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
