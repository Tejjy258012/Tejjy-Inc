import type { Lead } from "@/types";

interface Props {
  lead: Lead;
}

function CopyableField({
  label,
  value,
  href,
}: {
  label: string;
  value?: string;
  href?: string;
}) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</dt>
      <dd className="mt-0.5 text-sm text-slate-900">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}

export default function AwardeeInfo({ lead }: Props) {
  const { awardee, agency } = lead;

  const awardeeAddress = [awardee.address, awardee.city, awardee.state, awardee.zip]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="space-y-4">
      {/* Awardee (Prime Contractor) */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">Awardee (Prime Contractor)</h2>
            <p className="text-xs text-slate-500">The company that won the contract — reach out to offer Tejjy services</p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium text-slate-500 uppercase tracking-wide">Company Name</dt>
            <dd className="mt-0.5 text-base font-bold text-slate-900">{awardee.name}</dd>
          </div>
          <CopyableField label="Phone" value={awardee.phone} href={awardee.phone ? `tel:${awardee.phone}` : undefined} />
          <CopyableField label="Website" value={awardee.website} href={awardee.website} />
          <CopyableField label="UEI" value={awardee.uei} />
          <CopyableField label="DUNS" value={awardee.duns} />
          {awardeeAddress && (
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-slate-500 uppercase tracking-wide">Address</dt>
              <dd className="mt-0.5 text-sm text-slate-900">{awardeeAddress}</dd>
            </div>
          )}
        </dl>

        {/* Quick action hint */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            <strong className="text-slate-700">Outreach tip:</strong> Search for this company on LinkedIn or their website to find the VDC Manager, Project Executive, or MEP Coordinator — then add them as a contact below.
          </p>
        </div>
      </div>

      {/* Contracting Agency */}
      {agency && (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-slate-500 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
              </svg>
            </div>
            <h2 className="text-base font-semibold text-slate-900">Contracting Agency</h2>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-slate-500 uppercase tracking-wide">Agency</dt>
              <dd className="mt-0.5 text-sm font-semibold text-slate-900">{agency.name}</dd>
            </div>
            <CopyableField label="Office" value={agency.office} />
            <CopyableField label="POC Name" value={agency.contactName} />
            <CopyableField
              label="POC Email"
              value={agency.contactEmail}
              href={agency.contactEmail ? `mailto:${agency.contactEmail}` : undefined}
            />
            <CopyableField
              label="POC Phone"
              value={agency.contactPhone}
              href={agency.contactPhone ? `tel:${agency.contactPhone}` : undefined}
            />
          </dl>
        </div>
      )}
    </div>
  );
}
