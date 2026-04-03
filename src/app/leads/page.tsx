import { Suspense } from "react";
import Link from "next/link";
import { readLeads } from "@/lib/db";
import LeadsTable from "@/components/leads/LeadsTable";
import LeadsFilters from "@/components/leads/LeadsFilters";
import ExportButton from "@/components/leads/ExportButton";
import type { Lead, LeadStatus, LeadSource } from "@/types";

export const dynamic = "force-dynamic";

interface SearchParams {
  status?: string;
  category?: string;
  state?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  source?: string;
}

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  let leads = readLeads();

  // Apply filters
  if (sp.status) {
    leads = leads.filter((l) => l.status === (sp.status as LeadStatus));
  }
  if (sp.category) {
    leads = leads.filter((l) =>
      l.category?.toLowerCase().includes(sp.category!.toLowerCase())
    );
  }
  if (sp.state) {
    leads = leads.filter(
      (l) =>
        l.placeOfPerformance?.state?.toLowerCase() === sp.state!.toLowerCase()
    );
  }
  if (sp.source) {
    leads = leads.filter((l) => l.source === (sp.source as LeadSource));
  }
  if (sp.search) {
    const q = sp.search.toLowerCase();
    leads = leads.filter(
      (l) =>
        l.projectName.toLowerCase().includes(q) ||
        l.awardee.name.toLowerCase().includes(q) ||
        l.description?.toLowerCase().includes(q) ||
        l.contractNumber?.toLowerCase().includes(q)
    );
  }
  if (sp.dateFrom) {
    leads = leads.filter((l) => l.awardDate >= sp.dateFrom!);
  }
  if (sp.dateTo) {
    leads = leads.filter((l) => l.awardDate <= sp.dateTo!);
  }

  // Sort by award date desc
  leads = leads.sort(
    (a, b) => new Date(b.awardDate).getTime() - new Date(a.awardDate).getTime()
  );

  const hasFilters = Object.values(sp).some(Boolean);

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Project Leads</h1>
          <p className="text-slate-500 mt-0.5">
            {leads.length} lead{leads.length !== 1 ? "s" : ""}
            {hasFilters ? " (filtered)" : " total"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ExportButton />
          <Link
            href="/leads/new"
            className="flex items-center gap-2 px-4 py-2 bg-[#003087] text-white text-sm font-medium rounded-lg hover:bg-blue-900 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Lead
          </Link>
        </div>
      </div>

      {/* Filters */}
      <Suspense fallback={null}>
        <LeadsFilters />
      </Suspense>

      {/* Table */}
      <LeadsTable leads={leads} />
    </div>
  );
}
