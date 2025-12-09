import type { InsurancePlan } from './types';

export const insurancePlans: InsurancePlan[] = [
  {
    id: 'plan-starter',
    name: 'Starter Plan',
    provider: 'HealthWise Inc.',
    premium: 150,
    deductible: 3000,
    copay: 50,
    coverage: {
      doctorVisits: '80% covered after deductible',
      prescriptions: 'Generic drugs covered',
      emergency: '$500 copay',
      specialists: 'Referral needed, 70% covered',
    },
  },
  {
    id: 'plan-comprehensive',
    name: 'Comprehensive Plan',
    provider: 'HealthWise Inc.',
    premium: 300,
    deductible: 1000,
    copay: 25,
    coverage: {
      doctorVisits: '90% covered, no deductible',
      prescriptions: 'Brand & generic drugs covered',
      emergency: '$250 copay',
      specialists: 'No referral, 85% covered',
    },
  },
  {
    id: 'plan-premium',
    name: 'Premium Plan',
    provider: 'HealthWise Inc.',
    premium: 500,
    deductible: 500,
    copay: 15,
    coverage: {
      doctorVisits: '100% covered',
      prescriptions: 'Full coverage for all drugs',
      emergency: '$100 copay',
      specialists: 'No referral, 95% covered',
    },
  },
];
