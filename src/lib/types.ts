export type InsurancePlan = {
  id: string;
  name: string;
  provider: string;
  premium: number;
  deductible: number;
  copay: number;
  coverage: {
    doctorVisits: string;
    prescriptions: string;
    emergency: string;
    specialists: string;
  };
};

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
};
