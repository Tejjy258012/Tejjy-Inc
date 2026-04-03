import { NextRequest, NextResponse } from "next/server";
import { readLeads } from "@/lib/db";
import { buildCsv, formatCurrency, formatDate } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const status = searchParams.get("status") || undefined;
  const state = searchParams.get("state") || undefined;

  let leads = readLeads();

  if (status) leads = leads.filter((l) => l.status === status);
  if (state)
    leads = leads.filter(
      (l) =>
        l.placeOfPerformance?.state?.toLowerCase() === state.toLowerCase()
    );

  const rows = leads.map((l) => ({
    "Project Name": l.projectName,
    "Award Date": l.awardDate,
    "Award Amount": l.awardAmount ? formatCurrency(l.awardAmount) : "",
    Category: l.category,
    "NAICS Code": l.naicsCode ?? "",
    "Contract Number": l.contractNumber ?? "",
    "Awardee Company": l.awardee.name,
    "Awardee City": l.awardee.city ?? "",
    "Awardee State": l.awardee.state ?? "",
    "Awardee Phone": l.awardee.phone ?? "",
    "Awardee Website": l.awardee.website ?? "",
    "Project City": l.placeOfPerformance?.city ?? "",
    "Project State": l.placeOfPerformance?.state ?? "",
    "Agency Name": l.agency?.name ?? "",
    "Agency POC Name": l.agency?.contactName ?? "",
    "Agency POC Email": l.agency?.contactEmail ?? "",
    "Agency POC Phone": l.agency?.contactPhone ?? "",
    Status: l.status,
    Source: l.source,
    Notes: l.notes ?? "",
    Tags: (l.tags ?? []).join("; "),
    "Fetched At": formatDate(l.fetchedAt),
  }));

  const csv = buildCsv(rows);
  const filename = `tejjy-leads-${new Date().toISOString().split("T")[0]}.csv`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
