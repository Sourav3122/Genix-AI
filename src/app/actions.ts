'use server';

import { insuranceQueryAnswering } from '@/ai/flows/insurance-query-answering';
import type { InsurancePlan, Message, UserData } from '@/lib/types';

export async function getAIResponse(query: string, userData: UserData, history: Message[]) {
  try {
    const simpleHistory = history.map(h => ({role: h.role, content: h.content}));

    const output = await insuranceQueryAnswering({
      query,
      name: userData.name,
      age: userData.age,
      phone: userData.phone,
      email: userData.email,
      zip: userData.zip,
      income: userData.income,
      planType: userData.planType,
      healthIssues: userData.healthIssues,
      history: simpleHistory,
    });
    return { answer: output.answer, quotes: output.quotes };
  } catch (error) {
    console.error(error);
    return { error: 'Sorry, I encountered an error. Please try again.' };
  }
}
