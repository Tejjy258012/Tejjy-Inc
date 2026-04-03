import { NextRequest, NextResponse } from "next/server";
import { readContacts, saveContact, deleteContact } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const contact = readContacts().find((c) => c.id === id);
  if (!contact) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(contact);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const contacts = readContacts();
  const contact = contacts.find((c) => c.id === id);
  if (!contact) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const body = await req.json();
  const updated = {
    ...contact,
    ...body,
    id: contact.id,
    leadId: contact.leadId,
    createdAt: contact.createdAt,
    updatedAt: new Date().toISOString(),
  };

  saveContact(updated);
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const deleted = deleteContact(id);
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}
