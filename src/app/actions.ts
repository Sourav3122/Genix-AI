'use server';

import { initialInsuranceExplanation } from '@/ai/flows/initial-insurance-explanation';
import { insuranceQueryAnswering } from '@/ai/flows/insurance-query-answering';
import type { InsurancePlan } from '@/lib/types';

export async function getInitialExplanation() {
  try {
    const output = await initialInsuranceExplanation();
    return { explanation: output.explanation };
  } catch (error) {
    console.error(error);
    return { error: 'Failed to get initial explanation.' };
  }
}

export async function getAIResponse(query: string, plan: InsurancePlan | null) {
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

    const output = await insuranceQueryAnswering({
      query,
      planDetails: planDetails || undefined,
      coverageOptions: coverageOptions || undefined,
      providerInformation: plan ? `Provider is ${plan.provider}.` : undefined,
    });
    return { answer: output.answer };
  } catch (error) {
    console.error(error);
    return { error: 'Sorry, I encountered an error. Please try again.' };
  }
}
