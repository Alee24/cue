import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { AccreditationStage, ApprovalStatus, PaymentStatus } from "@prisma/client";

export async function GET(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope");

  const whereInst = user.institutionId ? { institutionId: user.institutionId, deletedAt: null } : { deletedAt: null };

  const [accreditedProgrammes, teachingStaff, campuses, terminatedProgrammes] = await Promise.all([
    prisma.programme.count({ where: { ...whereInst, isAccredited: true, isTerminated: false } }),
    prisma.staffRecord.count({ where: { ...whereInst, isTeaching: true } }),
    prisma.campus.count({ where: whereInst }),
    prisma.programme.count({ where: { ...whereInst, isTerminated: true } }),
  ]);

  if (scope === "programme") {
    const items = await prisma.programmeAccreditation.findMany({
      where: whereInst,
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({
      kpis: { accreditedProgrammes, teachingStaff, campuses, terminatedProgrammes },
      items,
    });
  }

  if (scope === "institution") {
    const items = await prisma.institutionalAccreditation.findMany({
      where: whereInst,
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({
      kpis: { accreditedProgrammes, teachingStaff, campuses, terminatedProgrammes },
      items,
    });
  }

  return NextResponse.json({
    kpis: { accreditedProgrammes, teachingStaff, campuses, terminatedProgrammes },
  });
}

export async function POST(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const scope = String(body.scope ?? "programme");
  const instId =
    user.institutionId ??
    (await prisma.institution.findFirst({ where: { deletedAt: null } }))?.id;
  if (!instId) return NextResponse.json({ error: "Institution not found." }, { status: 404 });

  if (scope === "programme") {
    const isDraft = Boolean(body.isDraft);
    const accNo = `ACC-PRG-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const item = await prisma.programmeAccreditation.create({
      data: {
        institutionId: instId,
        accreditationNo: accNo,
        campusCode: String(body.campusCode ?? "CMP-MAIN"),
        programmeName: String(body.programmeName ?? ""),
        domainCode: String(body.domainCode ?? "DOM-01"),
        level: String(body.level ?? "Bachelors"),
        stage: AccreditationStage.COMPLETENESS,
        status: isDraft ? ApprovalStatus.DRAFT : ApprovalStatus.APPROVED,
        paymentStatus: isDraft ? PaymentStatus.PENDING : PaymentStatus.INVOICED,
        feeAmount: 320000,
        needsAssessmentDone: Boolean(body.needsAssessmentDone),
        senateMinutesAttached: Boolean(body.senateMinutesAttached),
        professionalBodyAttached: Boolean(body.professionalBodyAttached),
        resourceAppendixAttached: Boolean(body.resourceAppendixAttached),
        feeProofAttached: Boolean(body.feeProofAttached),
        submittedAt: isDraft ? null : new Date(),
        createdBy: user.id,
      },
    });
    return NextResponse.json({ item });
  }

  const isDraft = Boolean(body.isDraft);
  const accNo = `ACC-INS-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
  const item = await prisma.institutionalAccreditation.create({
    data: {
      institutionId: instId,
      accreditationNo: accNo,
      accreditationCode: String(body.accreditationCode ?? "INST-NEW-01"),
      institutionType: String(body.institutionType ?? "Chartered University"),
      institutionName: String(body.institutionName ?? user.institutionName ?? "Meridian University"),
      location: String(body.location ?? "Metro City"),
      sponsor: String(body.sponsor ?? "Government"),
      tierName: String(body.tierName ?? "Chartered University Inspection"),
      feeAmount: Number(body.feeAmount ?? 480000),
      stage: AccreditationStage.COMPLETENESS,
      status: isDraft ? ApprovalStatus.DRAFT : ApprovalStatus.APPROVED,
      paymentStatus: isDraft ? PaymentStatus.PENDING : PaymentStatus.INVOICED,
      submittedAt: isDraft ? null : new Date(),
      createdBy: user.id,
    },
  });
  return NextResponse.json({ item });
}

export async function PATCH(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const scope = String(body.scope ?? "programme");
  const id = String(body.id ?? "");
  const action = String(body.action ?? "");
  if (!id) return NextResponse.json({ error: "Application id is required." }, { status: 400 });

  if (scope === "programme") {
    if (action === "PAY") {
      const item = await prisma.programmeAccreditation.update({
        where: { id },
        data: { paymentStatus: PaymentStatus.PAID, updatedBy: user.id },
      });
      return NextResponse.json({ item });
    }
    if (action === "SUBMIT") {
      const item = await prisma.programmeAccreditation.update({
        where: { id },
        data: { status: ApprovalStatus.APPROVED, submittedAt: new Date(), updatedBy: user.id },
      });
      return NextResponse.json({ item });
    }
  } else {
    if (action === "PAY") {
      const item = await prisma.institutionalAccreditation.update({
        where: { id },
        data: { paymentStatus: PaymentStatus.PAID, updatedBy: user.id },
      });
      return NextResponse.json({ item });
    }
    if (action === "SUBMIT") {
      const item = await prisma.institutionalAccreditation.update({
        where: { id },
        data: { status: ApprovalStatus.APPROVED, submittedAt: new Date(), updatedBy: user.id },
      });
      return NextResponse.json({ item });
    }
  }

  return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
}
