'use server';

import { insuranceQueryAnswering } from '@/ai/flows/insurance-query-answering';
import type { UserData, Message } from '@/lib/types';

export async function getAIResponse(userData: UserData) {
  try {
    const output = await insuranceQueryAnswering({
      userData,
    });
    return { answer: output.answer, quotes: output.quotes };
  } catch (error) {
    console.error(error);
    return { error: 'Sorry, I encountered an error. Please try again.' };
  }
}
