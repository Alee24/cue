import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";

export async function GET() {
  const { error } = await requireApiAuth();
  if (error) return error;

  const invitations = await prisma.dataInvitation.findMany({
    where: { deletedAt: null },
    include: { datasets: true },
    orderBy: { invitationDate: "desc" },
  });

  return NextResponse.json({ invitations });
}
