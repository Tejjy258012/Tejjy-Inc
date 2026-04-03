import { NextRequest, NextResponse } from "next/server";
import { readLeads, saveLead } from "@/lib/db";
import { fetchSamGovAwards } from "@/lib/sam-gov";
import { fetchUsaSpendingAwards } from "@/lib/usaspending";
import {
  transformSamGovOpportunity,
  transformUsaSpendingAward,
} from "@/lib/transform";
import type { FetchAwardsResult, Lead } from "@/types";

function isDuplicate(lead: Lead, existing: Lead[]): boolean {
  // Check by sourceId
  if (lead.sourceId) {
    if (existing.some((e) => e.sourceId === lead.sourceId && e.source === lead.source)) {
      return true;
    }
  }
  // Check by contract number
  if (lead.contractNumber) {
    if (
      existing.some(
        (e) =>
          e.contractNumber?.toLowerCase() === lead.contractNumber!.toLowerCase()
      )
    ) {
      return true;
    }
  }
  return false;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const daysBack: number = Number(body.daysBack ?? 7);

  const result: FetchAwardsResult = {
    fetched: 0,
    saved: 0,
    duplicates: 0,
    errors: [],
  };

  const existing = readLeads();
  const newLeads: Lead[] = [];

  // Fetch from SAM.gov
  try {
    const samOpps = await fetchSamGovAwards(daysBack);
    result.fetched += samOpps.length;

    for (const opp of samOpps) {
      const lead = transformSamGovOpportunity(opp);
      if (!lead) continue;
      if (isDuplicate(lead, [...existing, ...newLeads])) {
        result.duplicates++;
      } else {
        newLeads.push(lead);
      }
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    result.errors.push(`SAM.gov: ${msg}`);
  }

  // Fetch from USASpending.gov
  try {
    const usaAwards = await fetchUsaSpendingAwards(daysBack);
    result.fetched += usaAwards.length;

    for (const award of usaAwards) {
      const lead = transformUsaSpendingAward(award);
      if (isDuplicate(lead, [...existing, ...newLeads])) {
        result.duplicates++;
      } else {
        newLeads.push(lead);
      }
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    result.errors.push(`USASpending: ${msg}`);
  }

  // Persist new leads
  for (const lead of newLeads) {
    saveLead(lead);
    result.saved++;
  }

  return NextResponse.json(result);
}
