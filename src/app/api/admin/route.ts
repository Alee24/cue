import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { ApprovalStatus, Role } from "@prisma/client";

export async function GET() {
  const { error } = await requireApiAuth([Role.SYSTEM_ADMIN]);
  if (error) return error;

  const [users, accountRequests, invitations, institutions, auditLogs] = await Promise.all([
    prisma.user.findMany({
      where: { deletedAt: null },
      include: { institution: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.accountRequest.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" },
    }),
    prisma.dataInvitation.findMany({
      where: { deletedAt: null },
      orderBy: { invitationDate: "desc" },
    }),
    prisma.institution.findMany({
      where: { deletedAt: null },
      orderBy: { name: "asc" },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
      include: { user: true },
    }),
  ]);

  return NextResponse.json({ users, accountRequests, invitations, institutions, auditLogs });
}

export async function POST(req: Request) {
  const { error, user } = await requireApiAuth([Role.SYSTEM_ADMIN]);
  if (error || !user) return error!;

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const action = String(body.action ?? "");

  if (action === "BROADCAST") {
    const title = String(body.title ?? "").trim();
    const message = String(body.message ?? "").trim();
    const targetRole = body.targetRole ? (String(body.targetRole) as Role) : undefined;
    if (!title || !message) {
      return NextResponse.json({ error: "Title and message are required." }, { status: 400 });
    }
    const recipients = await prisma.user.findMany({
      where: { isActive: true, deletedAt: null, ...(targetRole ? { role: targetRole } : {}) },
      select: { id: true },
    });
    await prisma.notification.createMany({
      data: recipients.map((r) => ({
        userId: r.id,
        title,
        message,
        category: "COMMUNICATION",
        link: "/",
      })),
    });
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "BROADCAST_COMMUNICATION",
        entity: "Notification",
        details: { title, targetRole: targetRole ?? "ALL", count: recipients.length },
      },
    });
    return NextResponse.json({ sentCount: recipients.length });
  }

  if (action === "CREATE_INVITATION") {
    const noticeNo = String(body.noticeNo ?? "").trim();
    const description = String(body.description ?? "").trim();
    const startDate = new Date(String(body.startDate));
    const endDate = new Date(String(body.endDate));
    if (!noticeNo || !description) {
      return NextResponse.json({ error: "Notice No. and description are required." }, { status: 400 });
    }
    const inv = await prisma.dataInvitation.create({
      data: {
        noticeNo,
        description,
        invitationDate: new Date(),
        startDate,
        endDate,
        isActive: true,
        createdBy: user.id,
      },
    });
    return NextResponse.json({ invitation: inv });
  }

  return NextResponse.json({ error: "Unsupported admin action." }, { status: 400 });
}

export async function PATCH(req: Request) {
  const { error, user } = await requireApiAuth([Role.SYSTEM_ADMIN]);
  if (error || !user) return error!;

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const action = String(body.action ?? "");

  if (action === "TOGGLE_INVITATION") {
    const id = String(body.id ?? "");
    const isActive = Boolean(body.isActive);
    const inv = await prisma.dataInvitation.update({
      where: { id },
      data: { isActive, updatedBy: user.id },
    });
    return NextResponse.json({ invitation: inv });
  }

  if (action === "TOGGLE_USER") {
    const id = String(body.id ?? "");
    const isActive = Boolean(body.isActive);
    const updated = await prisma.user.update({
      where: { id },
      data: { isActive, updatedBy: user.id },
    });
    return NextResponse.json({ user: updated });
  }

  if (action === "REVIEW_ACCOUNT_REQUEST") {
    const id = String(body.id ?? "");
    const approve = Boolean(body.approve);
    const reqItem = await prisma.accountRequest.update({
      where: { id },
      data: {
        status: approve ? ApprovalStatus.APPROVED : ApprovalStatus.REJECTED,
        reviewedBy: user.id,
      },
    });
    if (approve) {
      const existing = await prisma.user.findUnique({ where: { email: reqItem.email.toLowerCase() } });
      if (!existing) {
        const inst = await prisma.institution.findFirst({
          where: { name: { contains: reqItem.institutionName, mode: "insensitive" } },
        });
        const passwordHash = await bcrypt.hash("Password123!", 10);
        await prisma.user.create({
          data: {
            email: reqItem.email.toLowerCase(),
            fullName: reqItem.fullName,
            role: reqItem.requestedRole,
            institutionId: inst?.id ?? null,
            passwordHash,
            createdBy: user.id,
          },
        });
      }
    }
    return NextResponse.json({ request: reqItem });
  }

  return NextResponse.json({ error: "Unsupported admin patch action." }, { status: 400 });
}
