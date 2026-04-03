"use client";

import Link from "next/link";
import type { Lead } from "@/types";
import { formatCurrency, formatDate, truncate } from "@/lib/utils";
import LeadStatusBadge from "./LeadStatusBadge";

interface Props {
  leads: Lead[];
}

const SOURCE_LABELS: Record<string, string> = {
  sam_gov: "SAM.gov",
  usaspending: "USASpending",
  manual: "Manual",
  other: "Other",
};

export default function LeadsTable({ leads }: Props) {
  if (leads.length === 0) {
    return (
      <div className="bg-white rounded-xl p-10 shadow-sm border border-slate-100 text-center">
        <div className="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <p className="text-slate-700 font-medium">No leads match your filters</p>
        <p className="text-sm text-slate-400 mt-1">Try adjusting or clearing your filters.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left px-4 py-3 font-medium text-slate-600">Project</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Awardee Company</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Category</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">State</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Award Date</th>
              <th className="text-right px-4 py-3 font-medium text-slate-600">Amount</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Source</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map((lead) => (
              <tr key={lead.id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-4 py-3 max-w-xs">
                  <p className="font-medium text-slate-900 leading-snug">
                    {truncate(lead.projectName, 70)}
                  </p>
                  {lead.contractNumber && (
                    <p className="text-slate-400 text-xs mt-0.5 font-mono">
                      {lead.contractNumber}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="text-slate-800 font-medium">{lead.awardee.name}</p>
                  {lead.awardee.phone && (
                    <p className="text-slate-400 text-xs mt-0.5">
                      {lead.awardee.phone}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="text-slate-600 text-xs leading-relaxed">
                    {truncate(lead.category, 40)}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600 font-medium">
                  {lead.placeOfPerformance?.state ?? "–"}
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {formatDate(lead.awardDate)}
                </td>
                <td className="px-4 py-3 text-right font-semibold text-slate-800">
                  {formatCurrency(lead.awardAmount)}
                </td>
                <td className="px-4 py-3">
                  <LeadStatusBadge status={lead.status} />
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                    {SOURCE_LABELS[lead.source] ?? lead.source}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/leads/${lead.id}`}
                    className="text-blue-600 hover:text-blue-800 text-xs font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    View →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 border-t border-slate-100 bg-slate-50">
        <p className="text-xs text-slate-500">
          {leads.length} lead{leads.length !== 1 ? "s" : ""} shown
        </p>
      </div>
    </div>
  );
}
