import { notFound } from "next/navigation";
import Link from "next/link";
import { getLead, getContactsForLead, getOutreachForLead } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";
import LeadStatusBadge from "@/components/leads/LeadStatusBadge";
import ProjectInfo from "@/components/lead-detail/ProjectInfo";
import AwardeeInfo from "@/components/lead-detail/AwardeeInfo";
import StatusEditor from "@/components/lead-detail/StatusEditor";
import ContactsList from "@/components/lead-detail/ContactsList";
import OutreachList from "@/components/lead-detail/OutreachList";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function LeadDetailPage({ params }: Props) {
  const { id } = await params;
  const lead = getLead(id);
  if (!lead) notFound();

  const contacts = getContactsForLead(id);
  const outreach = getOutreachForLead(id);

  return (
    <div className="p-6 space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500">
        <Link href="/dashboard" className="hover:text-slate-800">
          Dashboard
        </Link>
        <span>/</span>
        <Link href="/leads" className="hover:text-slate-800">
          Leads
        </Link>
        <span>/</span>
        <span className="text-slate-900 font-medium truncate max-w-[300px]">
          {lead.projectName}
        </span>
      </nav>

      {/* Lead header */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-1">
              <LeadStatusBadge status={lead.status} />
              <span className="text-xs text-slate-400">
                {lead.source === "sam_gov"
                  ? "SAM.gov"
                  : lead.source === "usaspending"
                  ? "USASpending.gov"
                  : "Manual"}
              </span>
              <span className="text-xs text-slate-400">
                Fetched {formatDate(lead.fetchedAt)}
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 leading-snug">
              {lead.projectName}
            </h1>
            <div className="flex items-center gap-4 mt-2 flex-wrap">
              <span className="text-slate-600 font-medium">{lead.awardee.name}</span>
              {lead.placeOfPerformance?.state && (
                <span className="text-slate-400 text-sm">
                  {lead.placeOfPerformance.city
                    ? `${lead.placeOfPerformance.city}, ${lead.placeOfPerformance.state}`
                    : lead.placeOfPerformance.state}
                </span>
              )}
              {lead.awardAmount && (
                <span className="text-emerald-700 font-semibold text-sm">
                  {formatCurrency(lead.awardAmount)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Left column */}
        <div className="space-y-5">
          <ProjectInfo lead={lead} />
          <StatusEditor
            leadId={lead.id}
            currentStatus={lead.status}
            currentNotes={lead.notes}
          />
        </div>

        {/* Right column */}
        <div className="space-y-5">
          <AwardeeInfo lead={lead} />
        </div>
      </div>

      {/* Contacts */}
      <ContactsList leadId={lead.id} contacts={contacts} />

      {/* Outreach history */}
      <OutreachList leadId={lead.id} activities={outreach} contacts={contacts} />
    </div>
  );
}
