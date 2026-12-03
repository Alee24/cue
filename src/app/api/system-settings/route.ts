import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { Role } from "@prisma/client";

export async function GET() {
  const setting = await prisma.systemSetting.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });
  return NextResponse.json({ setting });
}

export async function PATCH(req: Request) {
  const { error, user } = await requireApiAuth([Role.SYSTEM_ADMIN]);
  if (error || !user) return error!;

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const updated = await prisma.systemSetting.upsert({
    where: { id: "default" },
    update: {
      ...(body.systemName !== undefined ? { systemName: String(body.systemName) } : {}),
      ...(body.iconLetter !== undefined ? { iconLetter: String(body.iconLetter).slice(0, 3) } : {}),
      ...(body.iconBgColor !== undefined ? { iconBgColor: String(body.iconBgColor) } : {}),
      ...(body.primaryColor !== undefined ? { primaryColor: String(body.primaryColor) } : {}),
      ...(body.accentColor !== undefined ? { accentColor: String(body.accentColor) } : {}),
      ...(body.defaultTheme !== undefined ? { defaultTheme: String(body.defaultTheme) } : {}),
      ...(body.allowDataSubmission !== undefined
        ? { allowDataSubmission: Boolean(body.allowDataSubmission) }
        : {}),
      updatedBy: user.id,
    },
    create: { id: "default", updatedBy: user.id },
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: "UPDATE_SYSTEM_SETTINGS",
      entity: "SystemSetting",
      entityId: "default",
      details: body as import("@prisma/client").Prisma.InputJsonValue,
    },
  });

  return NextResponse.json({ setting: updated });
}
