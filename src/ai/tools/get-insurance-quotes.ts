'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const getInsuranceQuotes = ai.defineTool(
  {
    name: 'getInsuranceQuotes',
    description: 'Get health insurance quotes based on user information.',
    inputSchema: z.object({
      age: z.number().describe("The user's age."),
      income: z.number().describe("The user's annual income."),
    }),
    outputSchema: z.object({
        quotes: z.array(z.object({
            planName: z.string(),
            premium: z.number(),
            deductible: z.number(),
            copay: z.number(),
        }))
    }),
  },
  async (input) => {
    // In a real application, this would fetch quotes from a database or external API.
    // For this example, we'll return some mock data.
    const mockQuotes = [
      {
        planName: 'Bronze Plan',
        premium: 250 + (input.age * 3) - (input.income / 1000),
        deductible: 5000,
        copay: 50,
      },
      {
        planName: 'Silver Plan',
        premium: 350 + (input.age * 3.5) - (input.income / 1200),
        deductible: 3000,
        copay: 35,
      },
      {
        planName: 'Gold Plan',
        premium: 450 + (input.age * 4) - (input.income / 1500),
        deductible: 1500,
        copay: 20,
      },
    ];

    // clean up premiums to be positive and have 2 decimal places
    mockQuotes.forEach(q => {
        q.premium = Math.max(100, Math.round(q.premium * 100) / 100);
    });

    return { quotes: mockQuotes };
  }
);
