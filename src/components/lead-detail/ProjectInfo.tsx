import type { Lead } from "@/types";
import { formatCurrency, formatDate } from "@/lib/utils";

interface Props {
  lead: Lead;
}

function Field({ label, value }: { label: string; value?: string | number | null }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</dt>
      <dd className="mt-0.5 text-sm text-slate-900">{value}</dd>
    </div>
  );
}

export default function ProjectInfo({ lead }: Props) {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
      <h2 className="text-base font-semibold text-slate-900 mb-4">Project Details</h2>
      <dl className="grid grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-4">
        <Field label="Award Date" value={formatDate(lead.awardDate)} />
        <Field label="Award Amount" value={formatCurrency(lead.awardAmount)} />
        <Field label="Contract Number" value={lead.contractNumber} />
        <Field label="Solicitation Number" value={lead.solicitationNumber} />
        <Field label="NAICS Code" value={lead.naicsCode} />
        <Field label="PSC Code" value={lead.pscCode} />
        <Field label="Category" value={lead.category} />
        <Field label="Set-Aside" value={lead.setAside} />
        <Field
          label="Place of Performance"
          value={
            [
              lead.placeOfPerformance?.city,
              lead.placeOfPerformance?.state,
              lead.placeOfPerformance?.zip,
            ]
              .filter(Boolean)
              .join(", ") || undefined
          }
        />
        <Field label="Source" value={lead.source} />
        <Field label="Fetched" value={formatDate(lead.fetchedAt)} />
      </dl>

      {lead.description && (
        <div className="mt-4 pt-4 border-t border-slate-100">
          <dt className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">
            Description
          </dt>
          <p className="text-sm text-slate-700 leading-relaxed">{lead.description}</p>
        </div>
      )}

      {lead.tags && lead.tags.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-100">
          <dt className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Tags</dt>
          <div className="flex flex-wrap gap-1.5">
            {lead.tags.map((tag) => (
              <span
                key={tag}
                className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
