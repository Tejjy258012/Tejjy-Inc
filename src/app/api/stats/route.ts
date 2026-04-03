import { NextResponse } from "next/server";
import { readLeads } from "@/lib/db";
import { computeStats } from "@/lib/stats";

export async function GET() {
  const leads = readLeads();
  const stats = computeStats(leads);
  return NextResponse.json(stats);
}
