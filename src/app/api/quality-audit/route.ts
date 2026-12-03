import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { ApprovalStatus, AuditScope, AuditStatus, PaymentStatus } from "@prisma/client";

export async function GET(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope") as AuditScope | null;

  const whereInst = user.institutionId ? { institutionId: user.institutionId, deletedAt: null } : { deletedAt: null };

  const [accreditedProgrammes, teachingStaff, campuses, terminatedProgrammes, audits] = await Promise.all([
    prisma.programme.count({ where: { ...whereInst, isAccredited: true, isTerminated: false } }),
    prisma.staffRecord.count({ where: { ...whereInst, isTeaching: true } }),
    prisma.campus.count({ where: whereInst }),
    prisma.programme.count({ where: { ...whereInst, isTerminated: true } }),
    prisma.qualityAudit.findMany({
      where: { ...whereInst, ...(scope ? { scope } : {}) },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return NextResponse.json({
    kpis: { accreditedProgrammes, teachingStaff, campuses, terminatedProgrammes },
    items: audits,
  });
}

export async function POST(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const scope = (body.scope as AuditScope) || AuditScope.INSTITUTIONAL;
  const instId =
    user.institutionId ??
    (await prisma.institution.findFirst({ where: { deletedAt: null } }))?.id;
  if (!instId) return NextResponse.json({ error: "Institution not found." }, { status: 404 });

  const baseFee = scope === AuditScope.INSTITUTIONAL ? 900000 : 320000;
  const enrolledStudents = Math.max(0, Number(body.enrolledStudents ?? 0));
  const totalFee = baseFee + enrolledStudents * 1000;
  const sarNo = `SAR-${scope === AuditScope.INSTITUTIONAL ? "INS" : "PRG"}-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
  const engagementNo = `ENG-QA-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

  const item = await prisma.qualityAudit.create({
    data: {
      institutionId: instId,
      scope,
      sarNo,
      engagementNo,
      description: String(body.description ?? ""),
      auditType: String(body.auditType ?? (scope === AuditScope.INSTITUTIONAL ? "Comprehensive Institutional Audit" : "Programme Quality Audit")),
      plannedStartDate: new Date(String(body.plannedStartDate ?? new Date().toISOString().slice(0, 10))),
      plannedEndDate: new Date(String(body.plannedEndDate ?? new Date().toISOString().slice(0, 10))),
      enrolledStudents,
      baseFee,
      perStudentFee: 1000,
      totalFee,
      paymentStatus: PaymentStatus.INVOICED,
      status: AuditStatus.SUBMITTED,
      approvalStatus: ApprovalStatus.PENDING_APPROVAL,
      criteriaResponses: (body.criteriaResponses ?? {}) as import("@prisma/client").Prisma.InputJsonValue,
      createdBy: user.id,
    },
  });

  return NextResponse.json({ item });
}

export async function PATCH(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = String(body.id ?? "");
  const action = String(body.action ?? "");
  if (!id) return NextResponse.json({ error: "Audit id is required." }, { status: 400 });

  if (action === "APPROVE") {
    const item = await prisma.qualityAudit.update({
      where: { id },
      data: { approvalStatus: ApprovalStatus.APPROVED, updatedBy: user.id },
    });
    return NextResponse.json({ item });
  }
  if (action === "REJECT") {
    const item = await prisma.qualityAudit.update({
      where: { id },
      data: { approvalStatus: ApprovalStatus.REJECTED, status: AuditStatus.RESUBMIT, updatedBy: user.id },
    });
    return NextResponse.json({ item });
  }
  if (action === "PAY") {
    const item = await prisma.qualityAudit.update({
      where: { id },
      data: { paymentStatus: PaymentStatus.PAID, updatedBy: user.id },
    });
    return NextResponse.json({ item });
  }
  if (action === "FACTUAL_ERROR_RESPONSE") {
    const item = await prisma.qualityAudit.update({
      where: { id },
      data: {
        factualErrors: body.factualErrors as import("@prisma/client").Prisma.InputJsonValue,
        status: AuditStatus.ROADMAP_OPEN,
        updatedBy: user.id,
      },
    });
    return NextResponse.json({ item });
  }
  if (action === "ROADMAP_RESPONSE") {
    const item = await prisma.qualityAudit.update({
      where: { id },
      data: {
        roadmapResponses: body.roadmapResponses as import("@prisma/client").Prisma.InputJsonValue,
        status: AuditStatus.COMPLETED,
        auditStartDate: new Date(),
        auditEndDate: new Date(),
        updatedBy: user.id,
      },
    });
    return NextResponse.json({ item });
  }

  return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
}
