import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { Role, SponsorType } from "@prisma/client";

async function resolveInstitutionId(user: { institutionId: string | null }) {
  if (user.institutionId) return user.institutionId;
  const first = await prisma.institution.findFirst({ where: { deletedAt: null } });
  return first?.id ?? null;
}

export async function GET() {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const instId = await resolveInstitutionId(user);
  if (!instId) {
    return NextResponse.json({ error: "No institution profile configured." }, { status: 404 });
  }

  const [institution, studentCount, teachingStaffCount, programmeCount, campusCount] =
    await Promise.all([
      prisma.institution.findUnique({ where: { id: instId } }),
      prisma.studentRecord.count({ where: { institutionId: instId, deletedAt: null } }),
      prisma.staffRecord.count({ where: { institutionId: instId, isTeaching: true, deletedAt: null } }),
      prisma.programme.count({ where: { institutionId: instId, deletedAt: null } }),
      prisma.campus.count({ where: { institutionId: instId, deletedAt: null } }),
    ]);

  return NextResponse.json({
    institution,
    kpis: { studentCount, teachingStaffCount, programmeCount, campusCount },
  });
}

const patchSchema = z.object({
  section: z.enum(["institution", "vc", "vision-mission", "history", "niche"]),
  data: z.record(z.string(), z.unknown()),
});

export async function PATCH(req: Request) {
  const { error, user } = await requireApiAuth([
    Role.DATA_OFFICER,
    Role.INSTITUTION_APPROVER,
    Role.SYSTEM_ADMIN,
  ]);
  if (error || !user) return error!;

  const instId = await resolveInstitutionId(user);
  if (!instId) {
    return NextResponse.json({ error: "Institution not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const { section, data } = parsed.data;
  let updateData: Record<string, unknown> = { updatedBy: user.id };

  if (section === "institution") {
    const s = z
      .object({
        name: z.string().min(2),
        authorityStatus: z.string().min(2),
        sponsorType: z.nativeEnum(SponsorType),
        email: z.string().email(),
        phone: z.string().min(5),
        postalAddress: z.string().min(2),
        postalCode: z.string().min(2),
        countyCode: z.string().min(1),
        constituency: z.string().min(1),
        town: z.string().min(1),
      })
      .safeParse(data);
    if (!s.success) {
      return NextResponse.json({ error: s.error.issues[0]?.message ?? "Invalid institution fields." }, { status: 400 });
    }
    updateData = { ...updateData, ...s.data };
  } else if (section === "vc") {
    const s = z
      .object({
        vcName: z.string().min(2),
        vcQualification: z.string().min(2),
        vcDomain: z.string().min(2),
        vcEmail: z.string().email(),
        vcPhone: z.string().min(5),
      })
      .safeParse(data);
    if (!s.success) {
      return NextResponse.json({ error: s.error.issues[0]?.message ?? "Invalid VC fields." }, { status: 400 });
    }
    updateData = { ...updateData, ...s.data };
  } else if (section === "vision-mission") {
    updateData = {
      ...updateData,
      vision: String(data.vision ?? ""),
      mission: String(data.mission ?? ""),
      objectives: String(data.objectives ?? ""),
    };
  } else if (section === "history") {
    updateData = { ...updateData, history: String(data.history ?? "") };
  } else if (section === "niche") {
    updateData = { ...updateData, niche: String(data.niche ?? "") };
  }

  const updated = await prisma.institution.update({
    where: { id: instId },
    data: updateData,
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: `UPDATE_PROFILE_${section.toUpperCase()}`,
      entity: "Institution",
      entityId: instId,
    },
  });

  return NextResponse.json({ institution: updated });
}
