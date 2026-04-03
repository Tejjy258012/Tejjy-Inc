import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { readLeads, saveLead } from "@/lib/db";
import type { Lead, LeadsFilter } from "@/types";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;

  const filter: LeadsFilter = {
    status: (searchParams.get("status") as Lead["status"]) || undefined,
    category: searchParams.get("category") || undefined,
    state: searchParams.get("state") || undefined,
    search: searchParams.get("search") || undefined,
    dateFrom: searchParams.get("dateFrom") || undefined,
    dateTo: searchParams.get("dateTo") || undefined,
    source: (searchParams.get("source") as Lead["source"]) || undefined,
  };

  let leads = readLeads();

  if (filter.status) {
    leads = leads.filter((l) => l.status === filter.status);
  }
  if (filter.category) {
    leads = leads.filter((l) =>
      l.category?.toLowerCase().includes(filter.category!.toLowerCase())
    );
  }
  if (filter.state) {
    leads = leads.filter(
      (l) =>
        l.placeOfPerformance?.state?.toLowerCase() ===
        filter.state!.toLowerCase()
    );
  }
  if (filter.source) {
    leads = leads.filter((l) => l.source === filter.source);
  }
  if (filter.search) {
    const q = filter.search.toLowerCase();
    leads = leads.filter(
      (l) =>
        l.projectName.toLowerCase().includes(q) ||
        l.awardee.name.toLowerCase().includes(q) ||
        l.description?.toLowerCase().includes(q) ||
        l.contractNumber?.toLowerCase().includes(q)
    );
  }
  if (filter.dateFrom) {
    leads = leads.filter((l) => l.awardDate >= filter.dateFrom!);
  }
  if (filter.dateTo) {
    leads = leads.filter((l) => l.awardDate <= filter.dateTo!);
  }

  // Sort by awardDate descending
  leads = leads.sort(
    (a, b) => new Date(b.awardDate).getTime() - new Date(a.awardDate).getTime()
  );

  return NextResponse.json({ leads, total: leads.length });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const now = new Date().toISOString();

  const lead: Lead = {
    id: uuidv4(),
    source: body.source ?? "manual",
    projectName: body.projectName ?? "Untitled Project",
    description: body.description ?? "",
    category: body.category ?? "General Construction",
    naicsCode: body.naicsCode,
    pscCode: body.pscCode,
    awardDate: body.awardDate ?? now.split("T")[0],
    awardAmount: body.awardAmount ? Number(body.awardAmount) : undefined,
    contractNumber: body.contractNumber,
    placeOfPerformance: body.placeOfPerformance,
    awardee: body.awardee ?? { name: "" },
    agency: body.agency,
    status: "new",
    notes: body.notes ?? "",
    tags: body.tags ?? [],
    createdAt: now,
    updatedAt: now,
    fetchedAt: now,
  };

  saveLead(lead);
  return NextResponse.json(lead, { status: 201 });
}
