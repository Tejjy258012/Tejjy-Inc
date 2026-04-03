import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getOutreachForLead, saveOutreach } from "@/lib/db";
import type { OutreachActivity } from "@/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const activities = getOutreachForLead(id);
  return NextResponse.json({ activities });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const now = new Date().toISOString();

  const activity: OutreachActivity = {
    id: uuidv4(),
    leadId: id,
    contactId: body.contactId,
    contactName: body.contactName,
    date: body.date ?? now.split("T")[0],
    method: body.method ?? "email",
    status: body.status ?? "sent",
    subject: body.subject,
    notes: body.notes,
    followUpDate: body.followUpDate,
    createdAt: now,
    updatedAt: now,
  };

  saveOutreach(activity);
  return NextResponse.json(activity, { status: 201 });
}
