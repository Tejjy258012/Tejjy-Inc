import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getContactsForLead, saveContact } from "@/lib/db";
import type { Contact } from "@/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const contacts = getContactsForLead(id);
  return NextResponse.json({ contacts });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const now = new Date().toISOString();

  const contact: Contact = {
    id: uuidv4(),
    leadId: id,
    name: body.name ?? "",
    title: body.title,
    email: body.email,
    phone: body.phone,
    linkedIn: body.linkedIn,
    company: body.company ?? "",
    notes: body.notes,
    createdAt: now,
    updatedAt: now,
  };

  saveContact(contact);
  return NextResponse.json(contact, { status: 201 });
}
