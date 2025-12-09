'use server';

import { insuranceQueryAnswering } from '@/ai/flows/insurance-query-answering';
import type { Message } from '@/lib/types';

export async function getAIResponse(query: string, history: Message[]) {
  try {
    const simpleHistory = history.map(h => ({role: h.role, content: h.content}));

    const output = await insuranceQueryAnswering({
      query,
      history: simpleHistory,
    });
    return { answer: output.answer, quotes: output.quotes };
  } catch (error) {
    console.error(error);
    return { error: 'Sorry, I encountered an error. Please try again.' };
  }
}
