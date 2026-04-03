import Link from "next/link";
import { readOutreach, readLeads } from "@/lib/db";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const METHOD_LABELS: Record<string, string> = {
  email: "Email",
  phone: "Phone",
  linkedin: "LinkedIn",
  in_person: "In Person",
  other: "Other",
};

const STATUS_COLORS: Record<string, string> = {
  attempted: "bg-slate-100 text-slate-600",
  sent: "bg-blue-100 text-blue-700",
  responded: "bg-orange-100 text-orange-700",
  meeting_scheduled: "bg-purple-100 text-purple-700",
  proposal_sent: "bg-emerald-100 text-emerald-700",
};

const STATUS_LABELS: Record<string, string> = {
  attempted: "Attempted",
  sent: "Sent",
  responded: "Responded",
  meeting_scheduled: "Meeting Scheduled",
  proposal_sent: "Proposal Sent",
};

export default function OutreachPage() {
  const activities = readOutreach().sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const leads = readLeads();
  const leadsMap = new Map(leads.map((l) => [l.id, l]));

  const today = new Date().toISOString().split("T")[0];
  const followUpsDue = activities.filter(
    (a) => a.followUpDate && a.followUpDate <= today
  );

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Outreach Tracker</h1>
        <p className="text-slate-500 mt-0.5">
          {activities.length} total outreach activities logged
        </p>
      </div>

      {/* Follow-ups due */}
      {followUpsDue.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-5 h-5 text-orange-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <h2 className="font-semibold text-orange-800">
              {followUpsDue.length} Follow-Up{followUpsDue.length > 1 ? "s" : ""} Due Today or Overdue
            </h2>
          </div>
          <div className="space-y-2">
            {followUpsDue.map((a) => {
              const lead = leadsMap.get(a.leadId);
              return (
                <div
                  key={a.id}
                  className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-orange-200"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {a.contactName ?? "Unknown contact"} — {lead?.awardee.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {a.subject ?? "No subject"} · Follow-up was {formatDate(a.followUpDate)}
                    </p>
                  </div>
                  {lead && (
                    <Link
                      href={`/leads/${lead.id}`}
                      className="text-xs text-blue-600 hover:text-blue-800 font-medium ml-4"
                    >
                      View →
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* All activities table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {activities.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-slate-600 font-medium">No outreach logged yet</p>
            <p className="text-sm text-slate-400 mt-1">
              Open a lead and log your first outreach activity.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Date</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Contact</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Company / Project</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Method</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Subject</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Follow-Up</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activities.map((activity) => {
                  const lead = leadsMap.get(activity.leadId);
                  const isOverdue =
                    activity.followUpDate && activity.followUpDate < today;
                  return (
                    <tr
                      key={activity.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-4 py-3 text-slate-600">
                        {formatDate(activity.date)}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {activity.contactName ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        {lead ? (
                          <div>
                            <p className="text-slate-700 font-medium">
                              {lead.awardee.name}
                            </p>
                            <p className="text-xs text-slate-400">
                              {lead.projectName.slice(0, 50)}…
                            </p>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {METHOD_LABELS[activity.method] ?? activity.method}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[activity.status] ?? ""}`}
                        >
                          {STATUS_LABELS[activity.status] ?? activity.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 max-w-[200px]">
                        <span className="truncate block">
                          {activity.subject ?? "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {activity.followUpDate ? (
                          <span
                            className={
                              isOverdue
                                ? "text-red-600 font-medium text-xs"
                                : "text-slate-600 text-xs"
                            }
                          >
                            {isOverdue ? "⚠ " : ""}
                            {formatDate(activity.followUpDate)}
                          </span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {lead && (
                          <Link
                            href={`/leads/${lead.id}`}
                            className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                          >
                            View →
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
