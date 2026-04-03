import Link from "next/link";
import type { Lead } from "@/types";
import { formatCurrency, formatDate, truncate } from "@/lib/utils";
import LeadStatusBadge from "@/components/leads/LeadStatusBadge";

interface Props {
  leads: Lead[];
}

const SOURCE_LABELS: Record<string, string> = {
  sam_gov: "SAM.gov",
  usaspending: "USASpending",
  manual: "Manual",
  other: "Other",
};

export default function TodaysLeads({ leads }: Props) {
  if (leads.length === 0) {
    return (
      <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-100 text-center">
        <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3">
          <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <p className="text-slate-600 font-medium">No leads fetched today yet</p>
        <p className="text-sm text-slate-400 mt-1">
          Click &quot;Fetch Awards&quot; to pull today&apos;s contracts from federal databases.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left px-4 py-3 font-medium text-slate-600 w-[35%]">Project / Awardee</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Category</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">State</th>
              <th className="text-right px-4 py-3 font-medium text-slate-600">Amount</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Source</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.map((lead) => (
              <tr key={lead.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900 leading-snug">
                    {truncate(lead.projectName, 80)}
                  </p>
                  <p className="text-slate-500 text-xs mt-0.5">{lead.awardee.name}</p>
                </td>
                <td className="px-4 py-3">
                  <span className="text-slate-600 text-xs">
                    {truncate(lead.category, 35)}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {lead.placeOfPerformance?.state ?? "–"}
                </td>
                <td className="px-4 py-3 text-right font-medium text-slate-800">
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
                    className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                  >
                    View →
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
