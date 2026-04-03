"use client";

import { useState } from "react";
import type { Contact, OutreachActivity } from "@/types";

interface Props {
  leadId: string;
  contacts: Contact[];
  onSaved: (activity: OutreachActivity) => void;
  onCancel: () => void;
}

export default function OutreachForm({ leadId, contacts, onSaved, onCancel }: Props) {
  const today = new Date().toISOString().split("T")[0];
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    date: today,
    method: "email",
    status: "sent",
    contactId: "",
    contactName: "",
    subject: "",
    notes: "",
    followUpDate: "",
  });

  function handleChange(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleContactChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const contactId = e.target.value;
    const contact = contacts.find((c) => c.id === contactId);
    setForm((f) => ({
      ...f,
      contactId,
      contactName: contact ? contact.name : f.contactName,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/leads/${leadId}/outreach`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const activity = await res.json();
      onSaved(activity);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-800">Log Outreach Activity</h3>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Date</label>
          <input
            type="date"
            required
            value={form.date}
            onChange={(e) => handleChange("date", e.target.value)}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Method</label>
          <select
            value={form.method}
            onChange={(e) => handleChange("method", e.target.value)}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="email">Email</option>
            <option value="phone">Phone</option>
            <option value="linkedin">LinkedIn</option>
            <option value="in_person">In Person</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
          <select
            value={form.status}
            onChange={(e) => handleChange("status", e.target.value)}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="attempted">Attempted (no response)</option>
            <option value="sent">Sent / Left message</option>
            <option value="responded">Responded</option>
            <option value="meeting_scheduled">Meeting Scheduled</option>
            <option value="proposal_sent">Proposal Sent</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Contact</label>
          {contacts.length > 0 ? (
            <select
              value={form.contactId}
              onChange={handleContactChange}
              className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">Select contact…</option>
              {contacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} – {c.title ?? c.company}
                </option>
              ))}
              <option value="__other">Other (enter below)</option>
            </select>
          ) : (
            <input
              type="text"
              value={form.contactName}
              onChange={(e) => handleChange("contactName", e.target.value)}
              placeholder="Contact name"
              className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          )}
        </div>
        {form.contactId === "__other" && (
          <div className="col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">Contact Name</label>
            <input
              type="text"
              value={form.contactName}
              onChange={(e) => handleChange("contactName", e.target.value)}
              placeholder="Contact name"
              className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
        )}
        <div className="col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Subject / Topic</label>
          <input
            type="text"
            value={form.subject}
            onChange={(e) => handleChange("subject", e.target.value)}
            placeholder="e.g. BIM Coordination Services – Project X"
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
        <div className="col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Notes</label>
          <textarea
            value={form.notes}
            onChange={(e) => handleChange("notes", e.target.value)}
            rows={3}
            placeholder="What was discussed? What happened? Next steps?"
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Follow-Up Date</label>
          <input
            type="date"
            value={form.followUpDate}
            onChange={(e) => handleChange("followUpDate", e.target.value)}
            min={today}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 bg-[#003087] text-white text-sm font-medium rounded-lg hover:bg-blue-900 disabled:opacity-60 transition-colors"
        >
          {saving ? "Saving…" : "Log Activity"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-slate-600 text-sm font-medium hover:text-slate-900 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
