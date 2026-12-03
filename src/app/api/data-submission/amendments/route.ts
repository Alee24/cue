import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";

export async function GET() {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const amendments = await prisma.dataAmendmentRequest.findMany({
    where: {
      deletedAt: null,
      ...(user.institutionId ? { institutionId: user.institutionId } : {}),
    },
    include: { invitation: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ amendments });
}

export async function POST(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const body = (await req.json().catch(() => ({}))) as {
    invitationId?: string;
    description?: string;
    datasets?: string[];
    justification?: string;
  };

  if (!body.invitationId || !body.description || !body.datasets?.length || !body.justification) {
    return NextResponse.json(
      { error: "Invitation, description, at least one dataset, and justification are required." },
      { status: 400 }
    );
  }

  const instId =
    user.institutionId ??
    (await prisma.institution.findFirst({ where: { deletedAt: null } }))?.id;

  if (!instId) {
    return NextResponse.json({ error: "Institution not found." }, { status: 404 });
  }

  const amendment = await prisma.dataAmendmentRequest.create({
    data: {
      institutionId: instId,
      invitationId: body.invitationId,
      description: body.description,
      datasets: body.datasets,
      justification: body.justification,
      createdBy: user.id,
    },
  });

  return NextResponse.json({ amendment });
}
