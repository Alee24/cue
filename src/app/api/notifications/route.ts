import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";

export async function GET() {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id, deletedAt: null },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return NextResponse.json({ notifications });
}

export async function PATCH(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const body = (await req.json().catch(() => ({}))) as { id?: string; markAll?: boolean };

  if (body.markAll) {
    await prisma.notification.updateMany({
      where: { userId: user.id, isRead: false },
      data: { isRead: true },
    });
  } else if (body.id) {
    await prisma.notification.updateMany({
      where: { id: body.id, userId: user.id },
      data: { isRead: true },
    });
  }

  return NextResponse.json({ ok: true });
}
