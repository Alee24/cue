import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { uploadObject } from "@/lib/storage";
import { TicketStatus } from "@prisma/client";

export async function GET(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") as TicketStatus | null;
  const moduleName = searchParams.get("module") || "GLOBAL";

  const tickets = await prisma.helpDeskTicket.findMany({
    where: {
      deletedAt: null,
      module: moduleName,
      ...(status ? { status } : {}),
      ...(user.institutionId ? { institutionId: user.institutionId } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ tickets });
}

export async function POST(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Multipart form required." }, { status: 400 });

  const senderName = String(formData.get("senderName") ?? "").trim();
  const senderEmail = String(formData.get("senderEmail") ?? "").trim();
  const ticketDate = String(formData.get("ticketDate") ?? "").trim();
  const ticketTime = String(formData.get("ticketTime") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const moduleName = String(formData.get("module") ?? "GLOBAL");

  if (!senderName || !senderEmail || !ticketDate || !ticketTime || !category || !description) {
    return NextResponse.json(
      { error: "Please complete all required fields marked with *." },
      { status: 400 }
    );
  }

  const file = formData.get("evidence") as File | null;
  let evidenceFileKey: string | null = null;
  let evidenceFileName: string | null = null;

  if (file && file.size > 0) {
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Evidence file exceeds the 10MB limit." }, { status: 400 });
    }
    evidenceFileName = file.name;
    evidenceFileKey = `helpdesk/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    await uploadObject(evidenceFileKey, Buffer.from(await file.arrayBuffer()), file.type || "application/octet-stream");
  }

  const ticket = await prisma.helpDeskTicket.create({
    data: {
      institutionId: user.institutionId,
      userId: user.id,
      module: moduleName,
      senderName,
      senderEmail,
      ticketDate,
      ticketTime,
      category,
      description,
      evidenceFileKey,
      evidenceFileName,
      createdBy: user.id,
    },
  });

  return NextResponse.json({ ticket });
}

export async function PATCH(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const body = (await req.json().catch(() => ({}))) as { id?: string; resolution?: string };
  if (!body.id || !body.resolution) {
    return NextResponse.json({ error: "Ticket id and resolution are required." }, { status: 400 });
  }

  const ticket = await prisma.helpDeskTicket.update({
    where: { id: body.id },
    data: {
      resolution: body.resolution,
      status: TicketStatus.RESOLVED,
      updatedBy: user.id,
    },
  });

  return NextResponse.json({ ticket });
}
