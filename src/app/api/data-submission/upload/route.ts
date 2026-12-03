import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";
import { DATASET_SPECS, DatasetType, parseAndValidateExcel } from "@/lib/excel";
import { uploadObject } from "@/lib/storage";
import { getIngestionQueue } from "@/lib/redis";
import { ApprovalStatus } from "@prisma/client";

export async function POST(req: Request) {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const setting = await prisma.systemSetting.findUnique({ where: { id: "default" } });
  if (setting && !setting.allowDataSubmission) {
    return NextResponse.json(
      { error: "Data submission is currently closed by the System Administrator." },
      { status: 403 }
    );
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: "Multipart form required." }, { status: 400 });

  const type = formData.get("type") as DatasetType | null;
  const mode = String(formData.get("mode") ?? "preview");
  const file = formData.get("file") as File | null;

  if (!type || !DATASET_SPECS[type]) {
    return NextResponse.json({ error: "Invalid dataset type." }, { status: 400 });
  }
  if (!file || file.size === 0) {
    return NextResponse.json({ error: "Please select an .xlsx file to upload." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const validation = await parseAndValidateExcel(type, buffer);

  if (mode === "preview") {
    return NextResponse.json({
      fileName: file.name,
      totalRows: validation.rows.length,
      validCount: validation.validCount,
      errorCount: validation.errorCount,
      rows: validation.rows.slice(0, 100),
    });
  }

  if (validation.validCount === 0) {
    return NextResponse.json(
      { error: "No valid rows found in workbook. Please fix row errors before submitting." },
      { status: 400 }
    );
  }

  const instId =
    user.institutionId ??
    (await prisma.institution.findFirst({ where: { deletedAt: null } }))?.id;
  if (!instId) return NextResponse.json({ error: "Institution not found." }, { status: 404 });

  const fileKey = `batches/${instId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  await uploadObject(fileKey, buffer, file.type || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");

  const validRows = validation.rows.filter((r) => r.valid).map((r) => r.data);

  const batch = await prisma.dataBatch.create({
    data: {
      institutionId: instId,
      datasetType: type,
      fileName: file.name,
      fileKey,
      rowCount: validRows.length,
      status: ApprovalStatus.PENDING_APPROVAL,
      submittedBy: user.id,
      previewData: validRows.slice(0, 20) as unknown as import("@prisma/client").Prisma.InputJsonValue,
      createdBy: user.id,
    },
  });

  // Insert valid rows into target dataset table
  for (const r of validRows) {
    if (type === "STUDENTS") {
      await prisma.studentRecord.upsert({
        where: { institutionId_admissionNo: { institutionId: instId, admissionNo: String(r.admissionNo) } },
        update: {
          fullName: String(r.fullName),
          gender: String(r.gender),
          ethnicity: String(r.ethnicity),
          programmeCode: String(r.programmeCode),
          programmeLevel: String(r.programmeLevel),
          sponsorship: String(r.sponsorship),
          sponsorName: String(r.sponsorName),
          enrollmentYear: Number(r.enrollmentYear),
          campusCode: String(r.campusCode),
          updatedBy: user.id,
        },
        create: {
          institutionId: instId,
          admissionNo: String(r.admissionNo),
          fullName: String(r.fullName),
          gender: String(r.gender),
          ethnicity: String(r.ethnicity),
          programmeCode: String(r.programmeCode),
          programmeLevel: String(r.programmeLevel),
          sponsorship: String(r.sponsorship),
          sponsorName: String(r.sponsorName),
          enrollmentYear: Number(r.enrollmentYear),
          campusCode: String(r.campusCode),
          createdBy: user.id,
        },
      });
    } else if (type === "TEACHING_STAFF" || type === "NON_TEACHING_STAFF") {
      await prisma.staffRecord.upsert({
        where: { institutionId_payrollNo: { institutionId: instId, payrollNo: String(r.payrollNo) } },
        update: {
          isTeaching: type === "TEACHING_STAFF",
          fullName: String(r.fullName),
          campusCode: String(r.campusCode),
          appointmentDate: new Date(String(r.appointmentDate)),
          highestQualification: String(r.highestQualification),
          rankCode: String(r.rankCode),
          domainCode: r.domainCode ? String(r.domainCode) : null,
          disabilityCode: String(r.disabilityCode ?? "NONE"),
        },
        create: {
          institutionId: instId,
          isTeaching: type === "TEACHING_STAFF",
          payrollNo: String(r.payrollNo),
          fullName: String(r.fullName),
          campusCode: String(r.campusCode),
          appointmentDate: new Date(String(r.appointmentDate)),
          highestQualification: String(r.highestQualification),
          rankCode: String(r.rankCode),
          domainCode: r.domainCode ? String(r.domainCode) : null,
          disabilityCode: String(r.disabilityCode ?? "NONE"),
        },
      });
    } else if (
      type === "STAFF_PUBLICATIONS" ||
      type === "STAFF_INNOVATIONS" ||
      type === "STUDENT_PUBLICATIONS" ||
      type === "STUDENT_INNOVATIONS"
    ) {
      await prisma.publicationRecord.create({
        data: {
          institutionId: instId,
          ownerType: type.startsWith("STAFF") ? "STAFF" : "STUDENT",
          recordType: type.endsWith("PUBLICATIONS") ? "PUBLICATION" : "INNOVATION",
          title: String(r.title),
          author: String(r.author ?? "Student Author"),
          campusCode: String(r.campusCode ?? "CMP-MAIN"),
          publicationType: String(r.publicationType),
          publisher: String(r.publisher),
          year: Number(r.year),
          createdBy: user.id,
        },
      });
    } else if (type === "GRADUATION") {
      await prisma.graduationRecord.create({
        data: {
          institutionId: instId,
          admissionNo: String(r.admissionNo),
          studentName: String(r.studentName),
          programme: String(r.programme),
          award: String(r.award),
          graduationDate: new Date(String(r.graduationDate)),
          createdBy: user.id,
        },
      });
    } else if (type === "DISCIPLINE") {
      await prisma.disciplineRecord.create({
        data: {
          institutionId: instId,
          caseRefNo: String(r.caseRefNo),
          studentId: String(r.studentId),
          studentName: String(r.studentName),
          description: String(r.description),
          caseDate: new Date(String(r.caseDate)),
          verdict: String(r.verdict),
          verdictDate: new Date(String(r.verdictDate)),
          createdBy: user.id,
        },
      });
    } else if (type === "RESOURCES") {
      await prisma.resourceRecord.create({
        data: {
          institutionId: instId,
          resourceId: String(r.resourceId),
          name: String(r.name),
          resourceType: String(r.resourceType),
          location: String(r.location),
          capacity: Number(r.capacity),
          isShared: Boolean(r.isShared),
          createdBy: user.id,
        },
      });
    } else if (type === "APPEALS") {
      await prisma.appealRecord.create({
        data: {
          institutionId: instId,
          caseRefNo: String(r.caseRefNo),
          studentIdOrPassport: String(r.studentIdOrPassport),
          admissionNo: String(r.admissionNo),
          firstName: String(r.firstName),
          middleName: String(r.middleName ?? ""),
          lastName: String(r.lastName),
          caseDescription: String(r.caseDescription),
          caseDate: new Date(String(r.caseDate)),
          verdict: String(r.verdict),
          verdictDate: new Date(String(r.verdictDate)),
          createdBy: user.id,
        },
      });
    }
  }

  try {
    await getIngestionQueue().add("ingest-batch", { batchId: batch.id });
  } catch {
    // Redis optional during unit/local tests
  }

  return NextResponse.json({
    message: `Uploaded ${validRows.length} valid rows for approval.`,
    batch,
  });
}
