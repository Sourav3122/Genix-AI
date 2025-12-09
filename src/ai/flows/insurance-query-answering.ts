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
  name: z.string().optional().describe("The user's name"),
  age: z.string().optional().describe("The user's age"),
  phone: z.string().optional().describe("The user's phone number"),
  email: z.string().optional().describe("The user's email address"),
  zip: z.string().optional().describe("The user's zip code"),
  income: z.string().optional().describe("The user's income, including currency if specified."),
  planType: z.string().optional().describe("The desired plan type (e.g., 'individual', 'family')"),
  healthIssues: z.string().optional().describe("Any pre-existing health issues."),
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
    currency: z.string(),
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
  prompt: `You are an expert health insurance assistant.
  The user has provided the following information:
  - Name: {{name}}
  - Age: {{age}}
  - Phone: {{phone}}
  - Email: {{email}}
  - Zip: {{zip}}
  - Income: {{income}}
  - Plan Type: {{planType}}
  - Health Issues: {{healthIssues}}
  
  You must first determine the currency from the user's income. If no currency is specified, default to 'USD'.
  You must then call the 'getInsuranceQuotes' tool with the user's age (as a number), income (as a number), and the detected currency to get a list of insurance plans.
  Then, provide a short acknowledgement that you have found some quotes and thank the user by name. Do not summarize the quotes in your answer.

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
