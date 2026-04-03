import { NextRequest, NextResponse } from "next/server";
import { readOutreach, saveOutreach, deleteOutreach } from "@/lib/db";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const activities = readOutreach();
  const activity = activities.find((a) => a.id === id);
  if (!activity) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const updated = {
    ...activity,
    ...body,
    id: activity.id,
    leadId: activity.leadId,
    createdAt: activity.createdAt,
    updatedAt: new Date().toISOString(),
  };

  saveOutreach(updated);
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const deleted = deleteOutreach(id);
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}
