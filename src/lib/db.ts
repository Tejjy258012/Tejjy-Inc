import fs from "fs";
import path from "path";
import type { Lead, Contact, OutreachActivity } from "@/types";

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.cwd(), process.env.DATA_DIR)
  : path.resolve(process.cwd(), "data");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function filePath(name: string) {
  return path.join(DATA_DIR, `${name}.json`);
}

function readJson<T>(name: string, fallback: T[]): T[] {
  ensureDir();
  const fp = filePath(name);
  if (!fs.existsSync(fp)) return fallback;
  try {
    const raw = fs.readFileSync(fp, "utf-8");
    return JSON.parse(raw) as T[];
  } catch {
    return fallback;
  }
}

function writeJson<T>(name: string, data: T[]): void {
  ensureDir();
  fs.writeFileSync(filePath(name), JSON.stringify(data, null, 2), "utf-8");
}

// ─── Leads ───────────────────────────────────────────────────────────────────

export function readLeads(): Lead[] {
  return readJson<Lead>("leads", []);
}

export function writeLeads(leads: Lead[]): void {
  writeJson("leads", leads);
}

export function getLead(id: string): Lead | undefined {
  return readLeads().find((l) => l.id === id);
}

export function saveLead(lead: Lead): Lead {
  const leads = readLeads();
  const idx = leads.findIndex((l) => l.id === lead.id);
  if (idx >= 0) {
    leads[idx] = lead;
  } else {
    leads.unshift(lead);
  }
  writeLeads(leads);
  return lead;
}

export function deleteLead(id: string): boolean {
  const leads = readLeads();
  const next = leads.filter((l) => l.id !== id);
  if (next.length === leads.length) return false;
  writeLeads(next);
  return true;
}

// ─── Contacts ─────────────────────────────────────────────────────────────────

export function readContacts(): Contact[] {
  return readJson<Contact>("contacts", []);
}

export function writeContacts(contacts: Contact[]): void {
  writeJson("contacts", contacts);
}

export function getContactsForLead(leadId: string): Contact[] {
  return readContacts().filter((c) => c.leadId === leadId);
}

export function saveContact(contact: Contact): Contact {
  const contacts = readContacts();
  const idx = contacts.findIndex((c) => c.id === contact.id);
  if (idx >= 0) {
    contacts[idx] = contact;
  } else {
    contacts.unshift(contact);
  }
  writeContacts(contacts);
  return contact;
}

export function deleteContact(id: string): boolean {
  const contacts = readContacts();
  const next = contacts.filter((c) => c.id !== id);
  if (next.length === contacts.length) return false;
  writeContacts(next);
  return true;
}

// ─── Outreach ─────────────────────────────────────────────────────────────────

export function readOutreach(): OutreachActivity[] {
  return readJson<OutreachActivity>("outreach", []);
}

export function writeOutreach(activities: OutreachActivity[]): void {
  writeJson("outreach", activities);
}

export function getOutreachForLead(leadId: string): OutreachActivity[] {
  return readOutreach()
    .filter((a) => a.leadId === leadId)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function saveOutreach(activity: OutreachActivity): OutreachActivity {
  const activities = readOutreach();
  const idx = activities.findIndex((a) => a.id === activity.id);
  if (idx >= 0) {
    activities[idx] = activity;
  } else {
    activities.unshift(activity);
  }
  writeOutreach(activities);
  return activity;
}

export function deleteOutreach(id: string): boolean {
  const activities = readOutreach();
  const next = activities.filter((a) => a.id !== id);
  if (next.length === activities.length) return false;
  writeOutreach(next);
  return true;
}
