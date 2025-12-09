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
...
  };
};

export type Quote = {
  planName: string;
  premium: number;
  deductible: number;
  copay: number;
  currency: string;
};

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  quotes?: Quote[];
};

export type UserData = {
  name: string;
  age: string;
  phone: string;
  email: string;
  zip: string;
  income: string;
  planType: string;
  healthIssues: string;
};
