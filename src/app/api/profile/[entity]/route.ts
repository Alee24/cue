import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { Role } from "@prisma/client";

async function resolveInstId(user: { institutionId: string | null }) {
  if (user.institutionId) return user.institutionId;
  const first = await prisma.institution.findFirst({ where: { deletedAt: null } });
  return first?.id ?? "";
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ entity: string }> }
) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const { entity } = await context.params;
  const institutionId = await resolveInstId(user);

  switch (entity) {
    case "milestones":
      return NextResponse.json({
        items: await prisma.milestone.findMany({
          where: { institutionId, deletedAt: null },
          orderBy: { year: "desc" },
        }),
      });
    case "affiliations":
      return NextResponse.json({
        items: await prisma.affiliation.findMany({
          where: { institutionId, deletedAt: null },
          orderBy: { createdAt: "desc" },
        }),
      });
    case "schools":
      return NextResponse.json({
        items: await prisma.school.findMany({
          where: { institutionId, deletedAt: null },
          orderBy: { name: "asc" },
        }),
      });
    case "departments":
      return NextResponse.json({
        items: await prisma.department.findMany({
          where: { institutionId, deletedAt: null },
          include: { school: true },
          orderBy: { name: "asc" },
        }),
      });
    case "sponsors":
      return NextResponse.json({
        items: await prisma.sponsor.findMany({
          where: { institutionId, deletedAt: null },
          orderBy: { name: "asc" },
        }),
      });
    case "organograms":
      return NextResponse.json({
        items: await prisma.organogram.findMany({
          where: { institutionId, deletedAt: null },
          orderBy: { createdAt: "desc" },
        }),
      });
    case "chancellors":
      return NextResponse.json({
        items: await prisma.chancellor.findMany({
          where: { institutionId, deletedAt: null },
          orderBy: { appointmentDate: "desc" },
        }),
      });
    case "vice-chancellors":
      return NextResponse.json({
        items: await prisma.viceChancellor.findMany({
          where: { institutionId, deletedAt: null },
          orderBy: { firstAppointmentDate: "desc" },
        }),
      });
    case "programmes":
      return NextResponse.json({
        items: await prisma.programme.findMany({
          where: { institutionId, deletedAt: null },
          orderBy: { code: "asc" },
        }),
      });
    case "campuses":
      return NextResponse.json({
        items: await prisma.campus.findMany({
          where: { institutionId, deletedAt: null },
          orderBy: { code: "asc" },
        }),
      });
    default:
      return NextResponse.json({ error: `Unknown profile entity: ${entity}` }, { status: 404 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ entity: string }> }
) {
  const { error, user } = await requireApiAuth([
    Role.DATA_OFFICER,
    Role.INSTITUTION_APPROVER,
    Role.SYSTEM_ADMIN,
  ]);
  if (error || !user) return error!;

  const { entity } = await context.params;
  const institutionId = await resolveInstId(user);
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  switch (entity) {
    case "milestones":
      return NextResponse.json({
        item: await prisma.milestone.create({
          data: {
            institutionId,
            year: Number(body.year),
            milestone: String(body.milestone ?? ""),
            createdBy: user.id,
          },
        }),
      });
    case "affiliations":
      return NextResponse.json({
        item: await prisma.affiliation.create({
          data: {
            institutionId,
            organisationName: String(body.organisationName ?? ""),
            country: String(body.country ?? ""),
            description: String(body.description ?? ""),
            createdBy: user.id,
          },
        }),
      });
    case "schools":
      return NextResponse.json({
        item: await prisma.school.create({
          data: { institutionId, name: String(body.name ?? ""), createdBy: user.id },
        }),
      });
    case "departments":
      return NextResponse.json({
        item: await prisma.department.create({
          data: {
            institutionId,
            schoolId: String(body.schoolId ?? ""),
            name: String(body.name ?? ""),
            createdBy: user.id,
          },
        }),
      });
    case "sponsors":
      return NextResponse.json({
        item: await prisma.sponsor.create({
          data: { institutionId, name: String(body.name ?? ""), createdBy: user.id },
        }),
      });
    case "chancellors":
      return NextResponse.json({
        item: await prisma.chancellor.create({
          data: {
            institutionId,
            name: String(body.name ?? ""),
            highestQualification: String(body.highestQualification ?? ""),
            appointmentDate: new Date(String(body.appointmentDate)),
            nationality: String(body.nationality ?? ""),
            createdBy: user.id,
          },
        }),
      });
    case "vice-chancellors":
      return NextResponse.json({
        item: await prisma.viceChancellor.create({
          data: {
            institutionId,
            name: String(body.name ?? ""),
            highestQualification: String(body.highestQualification ?? ""),
            firstAppointmentDate: new Date(String(body.firstAppointmentDate)),
            yearsServed: Number(body.yearsServed ?? 0),
            nationality: String(body.nationality ?? ""),
            createdBy: user.id,
          },
        }),
      });
    default:
      return NextResponse.json({ error: `Unsupported POST entity: ${entity}` }, { status: 400 });
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ entity: string }> }
) {
  const { error, user } = await requireApiAuth([
    Role.DATA_OFFICER,
    Role.INSTITUTION_APPROVER,
    Role.SYSTEM_ADMIN,
  ]);
  if (error || !user) return error!;

  const { entity } = await context.params;
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = String(body.id ?? "");
  if (!id) return NextResponse.json({ error: "Record id is required." }, { status: 400 });

  switch (entity) {
    case "milestones":
      return NextResponse.json({
        item: await prisma.milestone.update({
          where: { id },
          data: { year: Number(body.year), milestone: String(body.milestone ?? ""), updatedBy: user.id },
        }),
      });
    case "affiliations":
      return NextResponse.json({
        item: await prisma.affiliation.update({
          where: { id },
          data: {
            organisationName: String(body.organisationName ?? ""),
            country: String(body.country ?? ""),
            description: String(body.description ?? ""),
            updatedBy: user.id,
          },
        }),
      });
    case "schools":
      return NextResponse.json({
        item: await prisma.school.update({
          where: { id },
          data: { name: String(body.name ?? ""), updatedBy: user.id },
        }),
      });
    case "departments":
      return NextResponse.json({
        item: await prisma.department.update({
          where: { id },
          data: { schoolId: String(body.schoolId ?? ""), name: String(body.name ?? ""), updatedBy: user.id },
        }),
      });
    case "sponsors":
      return NextResponse.json({
        item: await prisma.sponsor.update({
          where: { id },
          data: { name: String(body.name ?? ""), updatedBy: user.id },
        }),
      });
    case "chancellors":
      return NextResponse.json({
        item: await prisma.chancellor.update({
          where: { id },
          data: {
            name: String(body.name ?? ""),
            highestQualification: String(body.highestQualification ?? ""),
            appointmentDate: new Date(String(body.appointmentDate)),
            nationality: String(body.nationality ?? ""),
            updatedBy: user.id,
          },
        }),
      });
    case "vice-chancellors":
      return NextResponse.json({
        item: await prisma.viceChancellor.update({
          where: { id },
          data: {
            name: String(body.name ?? ""),
            highestQualification: String(body.highestQualification ?? ""),
            firstAppointmentDate: new Date(String(body.firstAppointmentDate)),
            yearsServed: Number(body.yearsServed ?? 0),
            nationality: String(body.nationality ?? ""),
            updatedBy: user.id,
          },
        }),
      });
    default:
      return NextResponse.json({ error: `Unsupported PATCH entity: ${entity}` }, { status: 400 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ entity: string }> }
) {
  const { error, user } = await requireApiAuth([
    Role.DATA_OFFICER,
    Role.INSTITUTION_APPROVER,
    Role.SYSTEM_ADMIN,
  ]);
  if (error || !user) return error!;

  const { entity } = await context.params;
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Record id is required." }, { status: 400 });

  const now = new Date();
  const data = { deletedAt: now, updatedBy: user.id };

  switch (entity) {
    case "milestones":
      await prisma.milestone.update({ where: { id }, data });
      break;
    case "affiliations":
      await prisma.affiliation.update({ where: { id }, data });
      break;
    case "schools":
      await prisma.school.update({ where: { id }, data });
      break;
    case "departments":
      await prisma.department.update({ where: { id }, data });
      break;
    case "sponsors":
      await prisma.sponsor.update({ where: { id }, data });
      break;
    case "organograms":
      await prisma.organogram.update({ where: { id }, data });
      break;
    case "chancellors":
      await prisma.chancellor.update({ where: { id }, data });
      break;
    case "vice-chancellors":
      await prisma.viceChancellor.update({ where: { id }, data });
      break;
    default:
      return NextResponse.json({ error: `Unsupported DELETE entity: ${entity}` }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
