export type DealStage = 'lead' | 'contacted' | 'proposal' | 'won' | 'lost';

export type ActivityType = 'call' | 'email' | 'meeting';

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  notes: string;
  createdAt: string;
}

export interface Deal {
  id: string;
  title: string;
  value: number;
  stage: DealStage;
  contactId: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  type: ActivityType;
  description: string;
  contactId: string;
  createdAt: string;
}

export interface User {
  email: string;
  name: string;
}

export const DEAL_STAGES: { key: DealStage; label: string; color: string }[] = [
  { key: 'lead', label: 'Lead', color: 'bg-slate-100 text-slate-700' },
  { key: 'contacted', label: 'Contacted', color: 'bg-blue-50 text-blue-700' },
  { key: 'proposal', label: 'Proposal', color: 'bg-amber-50 text-amber-700' },
  { key: 'won', label: 'Won', color: 'bg-emerald-50 text-emerald-700' },
  { key: 'lost', label: 'Lost', color: 'bg-red-50 text-red-700' },
];
