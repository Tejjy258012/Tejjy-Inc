export type LeadSource = "sam_gov" | "usaspending" | "manual" | "other";

export type LeadStatus =
  | "new"
  | "reviewed"
  | "contacted"
  | "responded"
  | "converted"
  | "not_applicable";

export type OutreachMethod = "email" | "phone" | "linkedin" | "in_person" | "other";

export type OutreachStatus =
  | "attempted"
  | "sent"
  | "responded"
  | "meeting_scheduled"
  | "proposal_sent";

export interface PlaceOfPerformance {
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
}

export interface Awardee {
  name: string;
  uei?: string;
  duns?: string;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
  phone?: string;
  website?: string;
}

export interface Agency {
  name: string;
  office?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
}

export interface Lead {
  id: string;
  source: LeadSource;
  sourceId?: string;

  projectName: string;
  description: string;
  category: string;
  naicsCode?: string;
  pscCode?: string;
  setAside?: string;

  awardDate: string;
  awardAmount?: number;
  contractNumber?: string;
  solicitationNumber?: string;

  placeOfPerformance?: PlaceOfPerformance;
  awardee: Awardee;
  agency?: Agency;

  status: LeadStatus;
  notes?: string;
  tags?: string[];

  createdAt: string;
  updatedAt: string;
  fetchedAt: string;
}

export interface Contact {
  id: string;
  leadId: string;
  name: string;
  title?: string;
  email?: string;
  phone?: string;
  linkedIn?: string;
  company: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OutreachActivity {
  id: string;
  leadId: string;
  contactId?: string;
  contactName?: string;
  date: string;
  method: OutreachMethod;
  status: OutreachStatus;
  subject?: string;
  notes?: string;
  followUpDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalLeads: number;
  newToday: number;
  contacted: number;
  followUpNeeded: number;
  converted: number;
  thisWeek: number;
}

export interface FetchAwardsResult {
  fetched: number;
  saved: number;
  duplicates: number;
  errors: string[];
}

export interface LeadsFilter {
  status?: LeadStatus;
  category?: string;
  state?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  source?: LeadSource;
}
