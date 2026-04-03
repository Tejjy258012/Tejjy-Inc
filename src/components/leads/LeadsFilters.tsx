"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import type { LeadStatus } from "@/types";

const STATUS_OPTIONS: { value: LeadStatus | ""; label: string }[] = [
  { value: "", label: "All Statuses" },
  { value: "new", label: "New" },
  { value: "reviewed", label: "Reviewed" },
  { value: "contacted", label: "Contacted" },
  { value: "responded", label: "Responded" },
  { value: "converted", label: "Converted" },
  { value: "not_applicable", label: "N/A" },
];

const CATEGORY_OPTIONS = [
  { value: "", label: "All Categories" },
  { value: "Architectural Services", label: "Architectural Services" },
  { value: "Engineering Services", label: "Engineering Services" },
  { value: "Commercial & Institutional Building", label: "Commercial Building Construction" },
  { value: "Highway, Street & Bridge", label: "Highway & Bridge" },
  { value: "Heavy & Civil Engineering", label: "Heavy & Civil Engineering" },
  { value: "Maintenance, Repair", label: "Maintenance & Repair" },
  { value: "Drafting", label: "Drafting Services" },
  { value: "Surveying", label: "Surveying & Mapping" },
];

const SOURCE_OPTIONS = [
  { value: "", label: "All Sources" },
  { value: "sam_gov", label: "SAM.gov" },
  { value: "usaspending", label: "USASpending" },
  { value: "manual", label: "Manual Entry" },
];

const US_STATES = [
  "", "AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN",
  "IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA",
  "WA","WV","WI","WY",
];

export default function LeadsFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const setParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      router.push(`/leads?${params.toString()}`);
    },
    [router, searchParams]
  );

  function clearAll() {
    router.push("/leads");
  }

  const hasFilters = Array.from(searchParams.keys()).length > 0;

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100">
      <div className="flex flex-wrap items-end gap-3">
        {/* Search */}
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-slate-600 mb-1">Search</label>
          <input
            type="text"
            placeholder="Project name, company, contract #…"
            defaultValue={searchParams.get("search") ?? ""}
            onChange={(e) => setParam("search", e.target.value)}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* Status */}
        <div className="w-40">
          <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
          <select
            value={searchParams.get("status") ?? ""}
            onChange={(e) => setParam("status", e.target.value)}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Category */}
        <div className="w-52">
          <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
          <select
            value={searchParams.get("category") ?? ""}
            onChange={(e) => setParam("category", e.target.value)}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {CATEGORY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* State */}
        <div className="w-32">
          <label className="block text-xs font-medium text-slate-600 mb-1">State</label>
          <select
            value={searchParams.get("state") ?? ""}
            onChange={(e) => setParam("state", e.target.value)}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All States</option>
            {US_STATES.filter(Boolean).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* Source */}
        <div className="w-40">
          <label className="block text-xs font-medium text-slate-600 mb-1">Source</label>
          <select
            value={searchParams.get("source") ?? ""}
            onChange={(e) => setParam("source", e.target.value)}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {SOURCE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* From date */}
        <div className="w-40">
          <label className="block text-xs font-medium text-slate-600 mb-1">From Date</label>
          <input
            type="date"
            value={searchParams.get("dateFrom") ?? ""}
            onChange={(e) => setParam("dateFrom", e.target.value)}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* To date */}
        <div className="w-40">
          <label className="block text-xs font-medium text-slate-600 mb-1">To Date</label>
          <input
            type="date"
            value={searchParams.get("dateTo") ?? ""}
            onChange={(e) => setParam("dateTo", e.target.value)}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {hasFilters && (
          <button
            onClick={clearAll}
            className="text-sm text-slate-500 hover:text-slate-800 underline underline-offset-2 pb-1"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
