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
import type { Quote, UserData } from '@/lib/types';


const InsuranceQueryAnsweringInputSchema = z.object({
  userData: z.object({
    name: z.string(),
    age: z.string(),
    phone: z.string(),
    email: z.string(),
    zip: z.string(),
    income: z.string(),
    planType: z.string(),
    healthIssues: z.string(),
  }),
  language: z.string().describe('The language to respond in, e.g., "English", "Spanish".'),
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
  prompt: `You are an expert, friendly, and helpful health insurance assistant.
  The user has provided the following information:
  - Name: {{userData.name}}
  - Age: {{userData.age}}
  - Phone: {{userData.phone}}
  - Email: {{userData.email}}
  - Zip Code: {{userData.zip}}
  - Annual Income: {{userData.income}}
  - Desired Plan: {{userData.planType}}
  - Health Issues: {{userData.healthIssues}}

  The user wants to communicate in {{language}}. Make sure your response is in {{language}}.

  1.  Call the 'getInsuranceQuotes' tool.
      - Extract the user's age and income as numbers.
      - Detect the currency from the user's income (e.g., 'USD', 'EUR', 'INR'). Default to 'USD' if not specified.
      - Pass the age, income (as a number), and currency to the tool.
  2.  After calling the tool and receiving the quotes, present them to the user. Provide a short, friendly acknowledgement in {{language}}, thanking the user by name. For example: "Thank you, {{userData.name}}! Based on the information you provided, here are a few health insurance options for you:".
  3.  Do not summarize the quotes in your main answer text; the quotes will be displayed in a structured format separately.
  `,
});

const insuranceQueryAnsweringFlow = ai.defineFlow(
  {
    name: 'insuranceQueryAnsweringFlow',
    inputSchema: InsuranceQueryAnsweringInputSchema,
    outputSchema: InsuranceQueryAnsweringOutputSchema,
  },
  async ({ userData, language }) => {
    const {output} = await prompt({ userData, language });
    return output!;
  }
);
