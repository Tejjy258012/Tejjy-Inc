"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Button from "@/components/ui/Button";

const CATEGORIES = [
  "Architectural Services",
  "Engineering Services",
  "Commercial & Institutional Building Construction",
  "Highway, Street & Bridge Construction",
  "Other Heavy & Civil Engineering Construction",
  "Maintenance, Repair & Alteration",
  "Drafting Services",
  "Surveying & Mapping Services",
  "General Construction",
];

const US_STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN",
  "IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH",
  "NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT",
  "VT","VA","WA","WV","WI","WY",
];

export default function NewLeadPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  const [form, setForm] = useState({
    projectName: "",
    description: "",
    category: "",
    naicsCode: "",
    awardDate: today,
    awardAmount: "",
    contractNumber: "",
    // Awardee
    awardeeName: "",
    awardeeAddress: "",
    awardeeCity: "",
    awardeeState: "",
    awardeeZip: "",
    awardeePhone: "",
    awardeeWebsite: "",
    // Place of performance
    popCity: "",
    popState: "",
    // Agency
    agencyName: "",
    agencyOffice: "",
    agencyContactName: "",
    agencyContactEmail: "",
    agencyContactPhone: "",
    // Notes
    notes: "",
  });

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "manual",
          projectName: form.projectName,
          description: form.description,
          category: form.category || "General Construction",
          naicsCode: form.naicsCode || undefined,
          awardDate: form.awardDate,
          awardAmount: form.awardAmount ? Number(form.awardAmount) : undefined,
          contractNumber: form.contractNumber || undefined,
          placeOfPerformance: {
            city: form.popCity || undefined,
            state: form.popState || undefined,
          },
          awardee: {
            name: form.awardeeName,
            address: form.awardeeAddress || undefined,
            city: form.awardeeCity || undefined,
            state: form.awardeeState || undefined,
            zip: form.awardeeZip || undefined,
            phone: form.awardeePhone || undefined,
            website: form.awardeeWebsite || undefined,
          },
          agency: form.agencyName
            ? {
                name: form.agencyName,
                office: form.agencyOffice || undefined,
                contactName: form.agencyContactName || undefined,
                contactEmail: form.agencyContactEmail || undefined,
                contactPhone: form.agencyContactPhone || undefined,
              }
            : undefined,
          notes: form.notes || undefined,
        }),
      });
      const lead = await res.json();
      router.push(`/leads/${lead.id}`);
    } finally {
      setSaving(false);
    }
  }

  const fieldClass =
    "w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500";
  const labelClass = "block text-xs font-medium text-slate-600 mb-1";

  function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <h2 className="text-base font-semibold text-slate-900 mb-4">{title}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{children}</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link href="/leads" className="hover:text-slate-800">
          Leads
        </Link>
        <span>/</span>
        <span className="text-slate-900">Add Lead Manually</span>
      </nav>

      <h1 className="text-2xl font-bold text-slate-900 mb-6">Add Lead Manually</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Project Info */}
        <Section title="Project Information">
          <div className="col-span-2">
            <label className={labelClass}>
              Project Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.projectName}
              onChange={(e) => set("projectName", e.target.value)}
              placeholder="e.g. Naval Station Norfolk – Admin Building Construction"
              className={fieldClass}
            />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>Description</label>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={3}
              placeholder="Scope of work, project details…"
              className={fieldClass + " resize-y"}
            />
          </div>
          <div>
            <label className={labelClass}>Category</label>
            <select
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
              className={fieldClass}
            >
              <option value="">Select category…</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>NAICS Code</label>
            <input
              type="text"
              value={form.naicsCode}
              onChange={(e) => set("naicsCode", e.target.value)}
              placeholder="e.g. 236220"
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass}>Award Date</label>
            <input
              type="date"
              value={form.awardDate}
              onChange={(e) => set("awardDate", e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass}>Award Amount ($)</label>
            <input
              type="number"
              value={form.awardAmount}
              onChange={(e) => set("awardAmount", e.target.value)}
              placeholder="e.g. 12500000"
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass}>Contract Number</label>
            <input
              type="text"
              value={form.contractNumber}
              onChange={(e) => set("contractNumber", e.target.value)}
              placeholder="e.g. N40085-24-C-6001"
              className={fieldClass}
            />
          </div>
        </Section>

        {/* Place of Performance */}
        <Section title="Place of Performance">
          <div>
            <label className={labelClass}>City</label>
            <input
              type="text"
              value={form.popCity}
              onChange={(e) => set("popCity", e.target.value)}
              placeholder="City"
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass}>State</label>
            <select
              value={form.popState}
              onChange={(e) => set("popState", e.target.value)}
              className={fieldClass}
            >
              <option value="">Select state…</option>
              {US_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </Section>

        {/* Awardee */}
        <Section title="Awardee (Prime Contractor)">
          <div className="col-span-2">
            <label className={labelClass}>
              Company Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.awardeeName}
              onChange={(e) => set("awardeeName", e.target.value)}
              placeholder="Prime contractor name"
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <input
              type="tel"
              value={form.awardeePhone}
              onChange={(e) => set("awardeePhone", e.target.value)}
              placeholder="(555) 555-0100"
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass}>Website</label>
            <input
              type="url"
              value={form.awardeeWebsite}
              onChange={(e) => set("awardeeWebsite", e.target.value)}
              placeholder="https://www.company.com"
              className={fieldClass}
            />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>Address</label>
            <input
              type="text"
              value={form.awardeeAddress}
              onChange={(e) => set("awardeeAddress", e.target.value)}
              placeholder="Street address"
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass}>City</label>
            <input
              type="text"
              value={form.awardeeCity}
              onChange={(e) => set("awardeeCity", e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass}>State</label>
            <select
              value={form.awardeeState}
              onChange={(e) => set("awardeeState", e.target.value)}
              className={fieldClass}
            >
              <option value="">Select…</option>
              {US_STATES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </Section>

        {/* Agency */}
        <Section title="Contracting Agency (optional)">
          <div className="col-span-2">
            <label className={labelClass}>Agency Name</label>
            <input
              type="text"
              value={form.agencyName}
              onChange={(e) => set("agencyName", e.target.value)}
              placeholder="e.g. General Services Administration"
              className={fieldClass}
            />
          </div>
          <div className="col-span-2">
            <label className={labelClass}>Office</label>
            <input
              type="text"
              value={form.agencyOffice}
              onChange={(e) => set("agencyOffice", e.target.value)}
              placeholder="e.g. Public Buildings Service – NCR"
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass}>POC Name</label>
            <input
              type="text"
              value={form.agencyContactName}
              onChange={(e) => set("agencyContactName", e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass}>POC Email</label>
            <input
              type="email"
              value={form.agencyContactEmail}
              onChange={(e) => set("agencyContactEmail", e.target.value)}
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass}>POC Phone</label>
            <input
              type="tel"
              value={form.agencyContactPhone}
              onChange={(e) => set("agencyContactPhone", e.target.value)}
              className={fieldClass}
            />
          </div>
        </Section>

        {/* Notes */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <h2 className="text-base font-semibold text-slate-900 mb-3">Notes</h2>
          <textarea
            value={form.notes}
            onChange={(e) => set("notes", e.target.value)}
            rows={3}
            placeholder="Any relevant notes about this lead…"
            className={fieldClass + " resize-y"}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Button type="submit" loading={saving} size="lg">
            Save Lead
          </Button>
          <Link href="/leads">
            <Button variant="ghost" type="button">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
