import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { DatasetType } from "@/lib/excel";

export async function GET(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") as DatasetType;
  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? 15)));
  const search = (searchParams.get("search") ?? "").trim();

  const whereInst = user.institutionId ? { institutionId: user.institutionId, deletedAt: null } : { deletedAt: null };
  const skip = (page - 1) * pageSize;

  switch (type) {
    case "STUDENTS": {
      const where = {
        ...whereInst,
        ...(search
          ? {
              OR: [
                { fullName: { contains: search, mode: "insensitive" as const } },
                { admissionNo: { contains: search, mode: "insensitive" as const } },
              ],
            }
          : {}),
      };
      const [items, total] = await Promise.all([
        prisma.studentRecord.findMany({ where, skip, take: pageSize, orderBy: { createdAt: "desc" } }),
        prisma.studentRecord.count({ where }),
      ]);
      return NextResponse.json({ items, total, page, pageSize });
    }
    case "TEACHING_STAFF":
    case "NON_TEACHING_STAFF": {
      const where = {
        ...whereInst,
        isTeaching: type === "TEACHING_STAFF",
        ...(search
          ? {
              OR: [
                { fullName: { contains: search, mode: "insensitive" as const } },
                { payrollNo: { contains: search, mode: "insensitive" as const } },
              ],
            }
          : {}),
      };
      const [items, total] = await Promise.all([
        prisma.staffRecord.findMany({ where, skip, take: pageSize, orderBy: { createdAt: "desc" } }),
        prisma.staffRecord.count({ where }),
      ]);
      return NextResponse.json({ items, total, page, pageSize });
    }
    case "STAFF_PUBLICATIONS":
    case "STAFF_INNOVATIONS":
    case "STUDENT_PUBLICATIONS":
    case "STUDENT_INNOVATIONS": {
      const where = {
        ...whereInst,
        ownerType: type.startsWith("STAFF") ? "STAFF" : "STUDENT",
        recordType: type.endsWith("PUBLICATIONS") ? "PUBLICATION" : "INNOVATION",
        ...(search ? { title: { contains: search, mode: "insensitive" as const } } : {}),
      };
      const [items, total] = await Promise.all([
        prisma.publicationRecord.findMany({ where, skip, take: pageSize, orderBy: { year: "desc" } }),
        prisma.publicationRecord.count({ where }),
      ]);
      return NextResponse.json({ items, total, page, pageSize });
    }
    case "GRADUATION": {
      const where = {
        ...whereInst,
        ...(search ? { studentName: { contains: search, mode: "insensitive" as const } } : {}),
      };
      const [items, total] = await Promise.all([
        prisma.graduationRecord.findMany({ where, skip, take: pageSize, orderBy: { graduationDate: "desc" } }),
        prisma.graduationRecord.count({ where }),
      ]);
      return NextResponse.json({ items, total, page, pageSize });
    }
    case "DISCIPLINE": {
      const where = {
        ...whereInst,
        ...(search ? { studentName: { contains: search, mode: "insensitive" as const } } : {}),
      };
      const [items, total] = await Promise.all([
        prisma.disciplineRecord.findMany({ where, skip, take: pageSize, orderBy: { caseDate: "desc" } }),
        prisma.disciplineRecord.count({ where }),
      ]);
      return NextResponse.json({ items, total, page, pageSize });
    }
    case "RESOURCES": {
      const where = {
        ...whereInst,
        ...(search ? { name: { contains: search, mode: "insensitive" as const } } : {}),
      };
      const [items, total] = await Promise.all([
        prisma.resourceRecord.findMany({ where, skip, take: pageSize, orderBy: { name: "asc" } }),
        prisma.resourceRecord.count({ where }),
      ]);
      return NextResponse.json({ items, total, page, pageSize });
    }
    case "APPEALS": {
      const where = {
        ...whereInst,
        ...(search ? { caseRefNo: { contains: search, mode: "insensitive" as const } } : {}),
      };
      const [items, total] = await Promise.all([
        prisma.appealRecord.findMany({ where, skip, take: pageSize, orderBy: { caseDate: "desc" } }),
        prisma.appealRecord.count({ where }),
      ]);
      return NextResponse.json({ items, total, page, pageSize });
    }
    default:
      return NextResponse.json({ items: [], total: 0, page, pageSize });
  }
}

export async function POST(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const instId =
    user.institutionId ??
    (await prisma.institution.findFirst({ where: { deletedAt: null } }))?.id;
  if (!instId) return NextResponse.json({ error: "Institution not found." }, { status: 404 });

  const appeal = await prisma.appealRecord.create({
    data: {
      institutionId: instId,
      caseRefNo: String(body.caseRefNo ?? ""),
      studentIdOrPassport: String(body.studentIdOrPassport ?? ""),
      admissionNo: String(body.admissionNo ?? ""),
      firstName: String(body.firstName ?? ""),
      middleName: String(body.middleName ?? ""),
      lastName: String(body.lastName ?? ""),
      caseDescription: String(body.caseDescription ?? ""),
      caseDate: new Date(String(body.caseDate)),
      verdict: String(body.verdict ?? "Warning"),
      verdictDate: new Date(String(body.verdictDate)),
      createdBy: user.id,
    },
  });

  return NextResponse.json({ item: appeal });
}

export async function PATCH(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = String(body.id ?? "");
  if (!id) return NextResponse.json({ error: "Missing appeal id." }, { status: 400 });

  const appeal = await prisma.appealRecord.update({
    where: { id },
    data: {
      caseRefNo: String(body.caseRefNo ?? ""),
      studentIdOrPassport: String(body.studentIdOrPassport ?? ""),
      admissionNo: String(body.admissionNo ?? ""),
      firstName: String(body.firstName ?? ""),
      middleName: String(body.middleName ?? ""),
      lastName: String(body.lastName ?? ""),
      caseDescription: String(body.caseDescription ?? ""),
      caseDate: new Date(String(body.caseDate)),
      verdict: String(body.verdict ?? "Warning"),
      verdictDate: new Date(String(body.verdictDate)),
      updatedBy: user.id,
    },
  });

  return NextResponse.json({ item: appeal });
}

export async function DELETE(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing appeal id." }, { status: 400 });

  await prisma.appealRecord.update({
    where: { id },
    data: { deletedAt: new Date(), updatedBy: user.id },
  });

  return NextResponse.json({ ok: true });
}
