import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { ApprovalStatus, Role } from "@prisma/client";

export async function GET() {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const batches = await prisma.dataBatch.findMany({
    where: {
      deletedAt: null,
      ...(user.institutionId ? { institutionId: user.institutionId } : {}),
    },
    orderBy: { sentOn: "desc" },
  });

  return NextResponse.json({ batches });
}

export async function PATCH(req: Request) {
  const { error, user } = await requireApiAuth([
    Role.INSTITUTION_APPROVER,
    Role.DATA_OFFICER,
    Role.SYSTEM_ADMIN,
  ]);
  if (error || !user) return error!;

  const body = (await req.json().catch(() => ({}))) as {
    id?: string;
    action?: "APPROVE" | "REJECT" | "CANCEL";
    reason?: string;
  };

  if (!body.id || !body.action) {
    return NextResponse.json({ error: "Batch id and action are required." }, { status: 400 });
  }

  if (body.action === "APPROVE" || body.action === "REJECT") {
    if (user.role !== Role.INSTITUTION_APPROVER && user.role !== Role.SYSTEM_ADMIN) {
      return NextResponse.json(
        { error: "Only an Institution Approver (VC / Registrar) can approve or reject data batches." },
        { status: 403 }
      );
    }
  }

  const statusMap: Record<string, ApprovalStatus> = {
    APPROVE: ApprovalStatus.APPROVED,
    REJECT: ApprovalStatus.REJECTED,
    CANCEL: ApprovalStatus.CANCELLED,
  };

  const updated = await prisma.dataBatch.update({
    where: { id: body.id },
    data: {
      status: statusMap[body.action],
      rejectionReason: body.action === "REJECT" ? body.reason || "Rejected by approver" : null,
      approvedBy: body.action === "APPROVE" ? user.id : null,
      updatedBy: user.id,
    },
  });

  return NextResponse.json({ batch: updated });
}
