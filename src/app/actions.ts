'use server';

import { insuranceQueryAnswering } from '@/ai/flows/insurance-query-answering';
import type { InsurancePlan, Message } from '@/lib/types';

export async function getAIResponse(query: string, plan: InsurancePlan | null, history: Message[]) {
  try {
    let planDetails = '';
    if (plan) {
      planDetails = `
        Plan Name: ${plan.name}
        Provider: ${plan.provider}
        Monthly Premium: $${plan.premium}
        Deductible: $${plan.deductible}
        Standard Co-pay: $${plan.copay}
      `;
    }

    let coverageOptions = '';
    if (plan?.coverage) {
      coverageOptions = `
        Doctor Visits: ${plan.coverage.doctorVisits}
        Prescriptions: ${plan.coverage.prescriptions}
        Emergency Room: ${plan.coverage.emergency}
        Specialist Visits: ${plan.coverage.specialists}
      `;
    }

    const simpleHistory = history.map(h => ({role: h.role, content: h.content}));

    const output = await insuranceQueryAnswering({
      query,
      planDetails: planDetails || undefined,
      coverageOptions: coverageOptions || undefined,
      providerInformation: plan ? `Provider is ${plan.provider}.` : undefined,
      history: simpleHistory,
    });
    return { answer: output.answer, quotes: output.quotes };
  } catch (error) {
    console.error(error);
    return { error: 'Sorry, I encountered an error. Please try again.' };
  }
}
