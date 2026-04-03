import Link from "next/link";
import { readLeads } from "@/lib/db";
import { computeStats } from "@/lib/stats";
import { isTodayDate } from "@/lib/utils";
import StatsGrid from "@/components/dashboard/StatsGrid";
import TodaysLeads from "@/components/dashboard/TodaysLeads";
import FetchAwardsButton from "@/components/dashboard/FetchAwardsButton";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const leads = readLeads();
  const stats = computeStats(leads);
  const todaysLeads = leads
    .filter((l) => isTodayDate(l.fetchedAt))
    .sort((a, b) => new Date(b.awardDate).getTime() - new Date(a.awardDate).getTime());

  const recentLeads = leads
    .sort((a, b) => new Date(b.fetchedAt).getTime() - new Date(a.fetchedAt).getTime())
    .slice(0, 10);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Good morning — here&apos;s today&apos;s intelligence
          </h1>
          <p className="text-slate-500 mt-1">{today}</p>
        </div>
        <Link
          href="/leads"
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          View all leads →
        </Link>
      </div>

      {/* Stats */}
      <StatsGrid stats={stats} />

      {/* Fetch new awards */}
      <FetchAwardsButton />

      {/* Today's leads */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-slate-900">
            {todaysLeads.length > 0
              ? `Today's New Leads (${todaysLeads.length})`
              : "Recent Leads"}
          </h2>
          <Link
            href="/leads"
            className="text-sm text-blue-600 hover:text-blue-800 font-medium"
          >
            See all →
          </Link>
        </div>
        <TodaysLeads leads={todaysLeads.length > 0 ? todaysLeads : recentLeads} />
      </div>

      {/* Services reminder panel */}
      <div className="bg-gradient-to-br from-[#003087] to-blue-800 rounded-xl p-5 text-white">
        <h2 className="font-bold text-lg mb-1">Tejjy Inc Services to Showcase</h2>
        <p className="text-blue-200 text-sm mb-4">
          When reaching out to awarded contractors, lead with these capabilities:
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { name: "BIM / VDC", desc: "LOD 100–500 modeling, clash detection" },
            { name: "MEP Coordination", desc: "Multi-trade coordination & clash-free models" },
            { name: "Architectural Design", desc: "SD, DD, CD production and coordination" },
            { name: "Laser Scanning", desc: "As-built capture to BIM (point cloud)" },
            { name: "Engineering Services", desc: "Structural, civil, MEP analysis" },
            { name: "Facilities Management", desc: "BIM-FM integration & O&M deliverables" },
          ].map((svc) => (
            <div key={svc.name} className="bg-white/10 rounded-lg p-3">
              <p className="font-semibold text-sm">{svc.name}</p>
              <p className="text-blue-200 text-xs mt-0.5">{svc.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
