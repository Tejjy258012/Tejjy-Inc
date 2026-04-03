"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import type { FetchAwardsResult } from "@/types";

export default function FetchAwardsButton() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<FetchAwardsResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [daysBack, setDaysBack] = useState(7);

  async function handleFetch() {
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch("/api/fetch-awards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ daysBack }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Unknown error");
      } else {
        setResult(data as FetchAwardsResult);
        // Refresh page to show new leads
        setTimeout(() => window.location.reload(), 1500);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex-1">
          <h3 className="font-semibold text-slate-900">Fetch New Awards</h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Pull the latest awarded contracts from SAM.gov and USASpending.gov
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={daysBack}
            onChange={(e) => setDaysBack(Number(e.target.value))}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value={1}>Last 1 day</option>
            <option value={3}>Last 3 days</option>
            <option value={7}>Last 7 days</option>
            <option value={14}>Last 14 days</option>
            <option value={30}>Last 30 days</option>
          </select>

          <Button onClick={handleFetch} loading={loading} size="md">
            {loading ? "Fetching…" : "Fetch Awards"}
          </Button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm">
          <p className="font-medium text-emerald-800">
            Fetch complete! {result.saved} new leads saved.
          </p>
          <p className="text-emerald-700 mt-0.5">
            Fetched: {result.fetched} records · Duplicates skipped: {result.duplicates}
            {result.errors.length > 0 &&
              ` · Errors: ${result.errors.length}`}
          </p>
          {result.errors.length > 0 && (
            <ul className="mt-1 text-xs text-red-600">
              {result.errors.map((e, i) => (
                <li key={i}>{e}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          Error: {error}
        </div>
      )}

      {/* API key notice */}
      <p className="mt-3 text-xs text-slate-400">
        <span className="font-medium">Note:</span> Add your{" "}
        <code className="bg-slate-100 px-1 rounded">SAM_GOV_API_KEY</code> to{" "}
        <code className="bg-slate-100 px-1 rounded">.env.local</code> for SAM.gov data.
        USASpending.gov works without a key.
      </p>
    </div>
  );
}
