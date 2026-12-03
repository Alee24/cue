import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { downloadObject, uploadObject } from "@/lib/storage";
import { Role } from "@prisma/client";

export async function POST(req: Request) {
  const { error, user } = await requireApiAuth([
    Role.DATA_OFFICER,
    Role.INSTITUTION_APPROVER,
    Role.SYSTEM_ADMIN,
  ]);
  if (error || !user) return error!;

  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Multipart form required." }, { status: 400 });

  const title = String(formData.get("title") ?? "").trim();
  const file = formData.get("file") as File | null;
  if (!title || !file || file.size === 0) {
    return NextResponse.json({ error: "Document title and file are required." }, { status: 400 });
  }
  if (file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: "Organogram file exceeds the 10MB limit." }, { status: 400 });
  }

  let institutionId = user.institutionId;
  if (!institutionId) {
    institutionId = (await prisma.institution.findFirst({ where: { deletedAt: null } }))?.id ?? null;
  }
  if (!institutionId) return NextResponse.json({ error: "Institution not found." }, { status: 404 });

  const fileKey = `organograms/${institutionId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const buf = Buffer.from(await file.arrayBuffer());
  await uploadObject(fileKey, buf, file.type || "application/pdf");

  const item = await prisma.organogram.create({
    data: {
      institutionId,
      title,
      fileKey,
      fileName: file.name,
      fileSize: file.size,
      createdBy: user.id,
    },
  });

  return NextResponse.json({ item });
}

export async function GET(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing organogram id." }, { status: 400 });

  const org = await prisma.organogram.findUnique({ where: { id } });
  if (!org || org.deletedAt) {
    return NextResponse.json({ error: "Organogram not found." }, { status: 404 });
  }

  const buf = await downloadObject(org.fileKey);
  if (!buf) {
    return NextResponse.json({ error: "File not found in object storage." }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename="${org.fileName}"`,
    },
  });
}
