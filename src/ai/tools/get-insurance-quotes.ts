'use server';

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const currencySymbols: Record<string, string> = {
    'USD': '$',
    'EUR': '€',
    'JPY': '¥',
    'GBP': '£',
    'INR': '₹',
};

const conversionRates: Record<string, number> = {
    'USD': 1,
    'EUR': 0.93,
    'JPY': 157,
    'GBP': 0.79,
    'INR': 83,
};


export const getInsuranceQuotes = ai.defineTool(
  {
    name: 'getInsuranceQuotes',
    description: 'Get health insurance quotes based on user information.',
    inputSchema: z.object({
      age: z.number().describe("The user's age."),
      income: z.number().describe("The user's annual income as a number, stripped of any currency symbols or letters."),
      currency: z.string().optional().describe("The currency code (e.g., 'USD', 'EUR', 'INR'). Defaults to 'USD' if not provided."),
    }),
    outputSchema: z.object({
        quotes: z.array(z.object({
            planName: z.string(),
            premium: z.number(),
            deductible: z.number(),
            copay: z.number(),
            currency: z.string().describe("The currency symbol for the quote amounts."),
        }))
    }),
  },
  async (input) => {
    const currencyCode = input.currency?.toUpperCase() || 'USD';
    const conversionRate = conversionRates[currencyCode] || 1;
    const currencySymbol = currencySymbols[currencyCode] || '$';

    const incomeInUSD = input.income / conversionRate;

    const mockQuotes = [
      {
        planName: 'Bronze Plan',
        premium: 250 + (input.age * 3) - (incomeInUSD / 1000),
        deductible: 5000,
        copay: 50,
      },
      {
        planName: 'Silver Plan',
        premium: 350 + (input.age * 3.5) - (incomeInUSD / 1200),
        deductible: 3000,
        copay: 35,
      },
      {
        planName: 'Gold Plan',
        premium: 450 + (input.age * 4) - (incomeInUSD / 1500),
        deductible: 1500,
        copay: 20,
      },
    ];

    // clean up premiums to be positive and have 2 decimal places, and convert to target currency
    mockQuotes.forEach(q => {
        q.premium = Math.max(100 * conversionRate, Math.round(q.premium * conversionRate * 100) / 100);
        q.deductible = Math.round(q.deductible * conversionRate);
        q.copay = Math.round(q.copay * conversionRate);
    });

    return { quotes: mockQuotes.map(q => ({ ...q, currency: currencySymbol })) };
  }
);
