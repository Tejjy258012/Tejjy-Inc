"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Contact, OutreachActivity } from "@/types";
import { formatDate } from "@/lib/utils";
import OutreachForm from "./OutreachForm";

interface Props {
  leadId: string;
  activities: OutreachActivity[];
  contacts: Contact[];
}

const METHOD_ICONS: Record<string, React.ReactNode> = {
  email: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  phone: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  ),
  linkedin: (
    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  ),
  in_person: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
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

export default function OutreachList({ leadId, activities: initial, contacts }: Props) {
  const [activities, setActivities] = useState<OutreachActivity[]>(initial);
  const [showForm, setShowForm] = useState(false);
  const router = useRouter();

  async function handleDelete(id: string) {
    if (!confirm("Delete this outreach record?")) return;
    await fetch(`/api/outreach/${id}`, { method: "DELETE" });
    setActivities((a) => a.filter((x) => x.id !== id));
    router.refresh();
  }

  function handleSaved(activity: OutreachActivity) {
    setActivities((a) => [activity, ...a]);
    setShowForm(false);
    router.refresh();
  }

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-slate-900">
          Outreach History
          {activities.length > 0 && (
            <span className="ml-2 text-sm font-normal text-slate-400">
              ({activities.length})
            </span>
          )}
        </h2>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Log Activity
        </button>
      </div>

      {activities.length === 0 && !showForm && (
        <div className="text-center py-6 border-2 border-dashed border-slate-200 rounded-lg">
          <p className="text-sm text-slate-500">No outreach logged yet.</p>
          <p className="text-xs text-slate-400 mt-1">
            Log emails, calls, or LinkedIn messages to track your progress.
          </p>
        </div>
      )}

      <div className="space-y-3">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="flex gap-3 p-3 rounded-lg border border-slate-100 hover:border-slate-200 transition-colors"
          >
            <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center flex-shrink-0 text-slate-500">
              {METHOD_ICONS[activity.method] ?? METHOD_ICONS.email}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center flex-wrap gap-2">
                <span className="text-sm font-medium text-slate-900 capitalize">
                  {activity.method.replace("_", " ")}
                </span>
                {activity.contactName && (
                  <span className="text-xs text-slate-500">→ {activity.contactName}</span>
                )}
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[activity.status] ?? STATUS_COLORS.sent}`}
                >
                  {STATUS_LABELS[activity.status] ?? activity.status}
                </span>
                <span className="text-xs text-slate-400 ml-auto">{formatDate(activity.date)}</span>
              </div>
              {activity.subject && (
                <p className="text-xs font-medium text-slate-700 mt-0.5">{activity.subject}</p>
              )}
              {activity.notes && (
                <p className="text-xs text-slate-500 mt-0.5">{activity.notes}</p>
              )}
              {activity.followUpDate && (
                <p className="text-xs text-orange-600 mt-1 font-medium">
                  Follow up: {formatDate(activity.followUpDate)}
                </p>
              )}
            </div>
            <button
              onClick={() => handleDelete(activity.id)}
              className="text-slate-300 hover:text-red-500 transition-colors flex-shrink-0"
              title="Delete"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="mt-4 pt-4 border-t border-slate-200">
          <OutreachForm
            leadId={leadId}
            contacts={contacts}
            onSaved={handleSaved}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}
    </div>
  );
}
