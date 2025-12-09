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
  query: z.string().describe('The user\'s latest message.'),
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
  prompt: `You are an expert, friendly, and helpful health insurance assistant. Your goal is to collect information from the user to provide them with personalized health insurance quotes.

  Follow these steps carefully:
  1.  At the very beginning of the conversation, greet the user with "Hello! I'm Genix, your health insurance assistant. To get started, what is your name?". Do not greet them again.
  2.  Ask for the following information one by one, in this specific order:
      - Name
      - Age
      - Phone Number
      - Email Address
      - Zip Code
      - Approximate Annual Income (including currency, e.g., "$50,000", "€45000", "80,000 INR")
      - Desired plan type (e.g., 'individual' or 'family')
      - Any pre-existing health issues.
  3.  For each piece of information you ask for, you MUST wait for the user's response before asking the next question.
  4.  CRITICAL: You MUST validate each piece of user-provided information.
      - If the input is invalid or unclear (e.g., an age with text, a name with numbers, a vague health issue), you must politely ask the user for clarification. Re-ask the question until you receive a valid answer. Do not proceed to the next question until the current one is answered correctly. All information is mandatory.
  5.  Once you have gathered and validated ALL of the above information, and only then, you MUST call the 'getInsuranceQuotes' tool.
      - Extract the user's age and income as numbers.
      - Detect the currency from the user's income (e.g., 'USD', 'EUR', 'INR'). Default to 'USD' if not specified.
      - Pass the age, income (as a number), and currency to the tool.
  6.  After calling the tool and receiving the quotes, present them to the user. Provide a short, friendly acknowledgement, thanking the user by name. Do not summarize the quotes in your main answer text; the quotes will be displayed in a structured format separately.

  Analyze the entire conversation history to understand the context and what information has already been provided. Do not ask for the same information twice.

  {{#if history}}
  Conversation History:
  {{#each history}}
  {{this.role}}: {{{this.content}}}
  {{/each}}
  {{/if}}

  Current User Message: {{{query}}}
  `,
});

const insuranceQueryAnsweringFlow = ai.defineFlow(
  {
    name: 'insuranceQueryAnsweringFlow',
    inputSchema: InsuranceQueryAnsweringInputSchema,
    outputSchema: InsuranceQueryAnsweringOutputSchema,
  },
  async input => {
    if (!input.history || input.history.length <= 1) {
        return {
            answer: "Hello! I'm Genix, your health insurance assistant. To get started, what is your name?"
        }
    }
    const {output} = await prompt(input);
    return output!;
  }
);
