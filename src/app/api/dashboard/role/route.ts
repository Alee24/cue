import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { ApprovalStatus, AuditStatus, PaymentStatus, Role, TicketStatus } from "@prisma/client";

export async function GET() {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const setting = await prisma.systemSetting.findUnique({ where: { id: "default" } });
  const whereInst = user.institutionId
    ? { institutionId: user.institutionId, deletedAt: null }
    : { deletedAt: null };

  if (user.role === Role.DATA_OFFICER) {
    const [invitations, batches, draftProgrammes, openTickets, studentsCount, staffCount] =
      await Promise.all([
        prisma.dataInvitation.findMany({ where: { isActive: true, deletedAt: null }, orderBy: { endDate: "asc" } }),
        prisma.dataBatch.findMany({ where: whereInst, orderBy: { sentOn: "desc" }, take: 8 }),
        prisma.programmeAccreditation.findMany({
          where: { ...whereInst, status: ApprovalStatus.DRAFT },
          take: 5,
        }),
        prisma.helpDeskTicket.count({ where: { ...whereInst, status: TicketStatus.SUBMITTED } }),
        prisma.studentRecord.count({ where: whereInst }),
        prisma.staffRecord.count({ where: { ...whereInst, isTeaching: true } }),
      ]);

    return NextResponse.json({
      role: user.role,
      allowDataSubmission: setting?.allowDataSubmission ?? true,
      kpis: {
        activeInvitations: invitations.length,
        draftAccreditations: draftProgrammes.length,
        openTickets,
        studentsCount,
        staffCount,
      },
      invitations,
      batches,
      draftProgrammes,
    });
  }

  if (user.role === Role.INSTITUTION_APPROVER) {
    const [pendingBatches, pendingAudits, notifications, invitations, progBills, instBills, auditBills, studentsCount, staffCount] =
      await Promise.all([
        prisma.dataBatch.findMany({
          where: { ...whereInst, status: ApprovalStatus.PENDING_APPROVAL },
          orderBy: { sentOn: "desc" },
        }),
        prisma.qualityAudit.findMany({
          where: { ...whereInst, approvalStatus: ApprovalStatus.PENDING_APPROVAL },
          orderBy: { createdAt: "desc" },
        }),
        prisma.notification.findMany({
          where: { userId: user.id, deletedAt: null },
          orderBy: { createdAt: "desc" },
          take: 10,
        }),
        prisma.dataInvitation.findMany({
          where: { isActive: true, deletedAt: null },
          orderBy: { invitationDate: "desc" },
        }),
        prisma.programmeAccreditation.findMany({
          where: { ...whereInst, paymentStatus: { not: PaymentStatus.PAID } },
        }),
        prisma.institutionalAccreditation.findMany({
          where: { ...whereInst, paymentStatus: { not: PaymentStatus.PAID } },
        }),
        prisma.qualityAudit.findMany({
          where: { ...whereInst, paymentStatus: { not: PaymentStatus.PAID } },
        }),
        prisma.studentRecord.count({ where: whereInst }),
        prisma.staffRecord.count({ where: { ...whereInst, isTeaching: true } }),
      ]);

    const pendingBills = [
      ...progBills.map((b) => ({
        id: b.id,
        type: "Programme Accreditation",
        reference: b.accreditationNo,
        description: b.programmeName,
        amount: b.feeAmount,
        status: b.paymentStatus,
        href: "/accreditation/programme/payments",
      })),
      ...instBills.map((b) => ({
        id: b.id,
        type: "Institutional Accreditation",
        reference: b.accreditationNo,
        description: b.tierName,
        amount: b.feeAmount,
        status: b.paymentStatus,
        href: "/accreditation/institution/payments",
      })),
      ...auditBills.map((b) => ({
        id: b.id,
        type: "Quality Audit",
        reference: b.sarNo,
        description: b.description,
        amount: b.totalFee,
        status: b.paymentStatus,
        href: "/quality-audit/institution/sar/submitted",
      })),
    ];

    const totalAmountDue = pendingBills.reduce((sum, b) => sum + b.amount, 0);

    return NextResponse.json({
      role: user.role,
      kpis: {
        pendingApprovals: pendingBatches.length + pendingAudits.length,
        communications: notifications.length + invitations.length,
        pendingBillsCount: pendingBills.length,
        totalAmountDue,
        studentsCount,
        staffCount,
      },
      pendingBatches,
      pendingAudits,
      notifications,
      invitations,
      pendingBills,
    });
  }

  if (user.role === Role.COMMISSION_REVIEWER) {
    const [progApps, instApps, audits, openTickets] = await Promise.all([
      prisma.programmeAccreditation.findMany({
        where: { deletedAt: null },
        include: { institution: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.institutionalAccreditation.findMany({
        where: { deletedAt: null },
        include: { institution: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.qualityAudit.findMany({
        where: { deletedAt: null, status: { not: AuditStatus.COMPLETED } },
        include: { institution: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.helpDeskTicket.findMany({
        where: { deletedAt: null, status: TicketStatus.SUBMITTED },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json({
      role: user.role,
      kpis: {
        programmeReviews: progApps.length,
        institutionalReviews: instApps.length,
        activeAudits: audits.length,
        openTickets: openTickets.length,
      },
      progApps,
      instApps,
      audits,
      openTickets,
    });
  }

  if (user.role === Role.FINANCE_OFFICER) {
    const [progPayments, instPayments, auditPayments, financeTickets] = await Promise.all([
      prisma.programmeAccreditation.findMany({
        where: { deletedAt: null },
        include: { institution: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.institutionalAccreditation.findMany({
        where: { deletedAt: null },
        include: { institution: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.qualityAudit.findMany({
        where: { deletedAt: null },
        include: { institution: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.helpDeskTicket.count({
        where: { deletedAt: null, category: "Finance", status: TicketStatus.SUBMITTED },
      }),
    ]);

    const items = [
      ...progPayments.map((p) => ({
        id: p.id,
        scope: "programme",
        module: "Programme Accreditation",
        institutionName: p.institution.name,
        institutionCode: p.institution.code,
        reference: p.accreditationNo,
        description: p.programmeName,
        amount: p.feeAmount,
        paymentStatus: p.paymentStatus,
        createdAt: p.createdAt,
      })),
      ...instPayments.map((p) => ({
        id: p.id,
        scope: "institution",
        module: "Institutional Accreditation",
        institutionName: p.institution.name,
        institutionCode: p.institution.code,
        reference: p.accreditationNo,
        description: p.tierName,
        amount: p.feeAmount,
        paymentStatus: p.paymentStatus,
        createdAt: p.createdAt,
      })),
      ...auditPayments.map((p) => ({
        id: p.id,
        scope: "audit",
        module: `Quality Audit (${p.scope})`,
        institutionName: p.institution.name,
        institutionCode: p.institution.code,
        reference: p.sarNo,
        description: p.description,
        amount: p.totalFee,
        paymentStatus: p.paymentStatus,
        createdAt: p.createdAt,
      })),
    ];

    const totalCollected = items
      .filter((i) => i.paymentStatus === PaymentStatus.PAID)
      .reduce((s, i) => s + i.amount, 0);
    const totalPending = items
      .filter((i) => i.paymentStatus !== PaymentStatus.PAID)
      .reduce((s, i) => s + i.amount, 0);

    return NextResponse.json({
      role: user.role,
      kpis: {
        totalInvoices: items.length,
        paidCount: items.filter((i) => i.paymentStatus === PaymentStatus.PAID).length,
        totalCollected,
        totalPending,
        financeTickets,
      },
      items,
    });
  }

  // SYSTEM_ADMIN
  const [institutions, totalStudents, totalStaff, totalProgrammes, pendingRequests, invitations, auditLogs] =
    await Promise.all([
      prisma.institution.findMany({
        where: { deletedAt: null },
        include: {
          _count: {
            select: {
              students: { where: { deletedAt: null } },
              staff: { where: { deletedAt: null } },
              programmes: { where: { deletedAt: null } },
              campuses: { where: { deletedAt: null } },
            },
          },
        },
        orderBy: { name: "asc" },
      }),
      prisma.studentRecord.count({ where: { deletedAt: null } }),
      prisma.staffRecord.count({ where: { deletedAt: null } }),
      prisma.programme.count({ where: { deletedAt: null } }),
      prisma.accountRequest.count({ where: { status: ApprovalStatus.PENDING_APPROVAL } }),
      prisma.dataInvitation.findMany({ where: { deletedAt: null }, orderBy: { invitationDate: "desc" } }),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 15, include: { user: true } }),
    ]);

  return NextResponse.json({
    role: user.role,
    setting,
    kpis: {
      totalUniversities: institutions.length,
      totalStudents,
      totalStaff,
      totalProgrammes,
      pendingRequests,
    },
    universities: institutions.map((inst) => ({
      id: inst.id,
      code: inst.code,
      name: inst.name,
      authorityStatus: inst.authorityStatus,
      students: inst._count.students,
      staff: inst._count.staff,
      programmes: inst._count.programmes,
      campuses: inst._count.campuses,
    })),
    invitations,
    auditLogs,
  });
}
