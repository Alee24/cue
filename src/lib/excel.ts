import ExcelJS from "exceljs";
import { z } from "zod";

export type DatasetType =
  | "STUDENTS"
  | "TEACHING_STAFF"
  | "NON_TEACHING_STAFF"
  | "STAFF_PUBLICATIONS"
  | "STAFF_INNOVATIONS"
  | "STUDENT_PUBLICATIONS"
  | "STUDENT_INNOVATIONS"
  | "GRADUATION"
  | "DISCIPLINE"
  | "RESOURCES"
  | "APPEALS";

export interface DatasetColumnSpec {
  key: string;
  header: string;
  width: number;
  required?: boolean;
  example: string;
}

export const DATASET_SPECS: Record<
  DatasetType,
  { title: string; columns: DatasetColumnSpec[]; schema: z.ZodObject<z.ZodRawShape> }
> = {
  STUDENTS: {
    title: "Student Enrollment Registry",
    columns: [
      { key: "admissionNo", header: "Admission Number", width: 20, required: true, example: "MU/2026/101" },
      { key: "fullName", header: "Student Name", width: 28, required: true, example: "Jane Doe" },
      { key: "gender", header: "Gender", width: 14, required: true, example: "Female" },
      { key: "ethnicity", header: "Ethnicity", width: 18, required: true, example: "Group Alpha" },
      { key: "programmeCode", header: "Programme Code", width: 18, required: true, example: "PRG-CS-01" },
      { key: "programmeLevel", header: "Programme Level", width: 18, required: true, example: "Bachelors" },
      { key: "sponsorship", header: "Sponsorship", width: 22, required: true, example: "Government Sponsored" },
      { key: "sponsorName", header: "Sponsor Name", width: 24, required: true, example: "Higher Education Board" },
      { key: "enrollmentYear", header: "Enrollment Year", width: 16, required: true, example: "2026" },
      { key: "campusCode", header: "Campus Code", width: 16, required: true, example: "CMP-MAIN" },
    ],
    schema: z.object({
      admissionNo: z.string().min(2, "Admission Number is required"),
      fullName: z.string().min(2, "Student Name is required"),
      gender: z.enum(["Male", "Female", "Other"], { message: "Gender must be Male, Female, or Other" }),
      ethnicity: z.string().min(1, "Ethnicity is required"),
      programmeCode: z.string().min(2, "Programme Code is required"),
      programmeLevel: z.string().min(2, "Programme Level is required"),
      sponsorship: z.string().min(2, "Sponsorship is required"),
      sponsorName: z.string().min(1, "Sponsor Name is required"),
      enrollmentYear: z.coerce.number().int().min(1990).max(2035),
      campusCode: z.string().min(2, "Campus Code is required"),
    }),
  },
  TEACHING_STAFF: {
    title: "Teaching Staff Registry",
    columns: [
      { key: "payrollNo", header: "Staff Payroll", width: 18, required: true, example: "STF-3001" },
      { key: "fullName", header: "Staff Name", width: 28, required: true, example: "Dr. Alex Rivera" },
      { key: "campusCode", header: "Campus Code", width: 16, required: true, example: "CMP-MAIN" },
      { key: "appointmentDate", header: "Appointment Date (YYYY-MM-DD)", width: 26, required: true, example: "2022-09-01" },
      { key: "highestQualification", header: "Highest Qualification", width: 22, required: true, example: "Doctorate" },
      { key: "rankCode", header: "Staff Rank", width: 20, required: true, example: "Senior Lecturer" },
      { key: "domainCode", header: "Domain", width: 24, required: true, example: "Computing & Informatics" },
      { key: "disabilityCode", header: "Disability Code", width: 16, required: false, example: "NONE" },
    ],
    schema: z.object({
      payrollNo: z.string().min(2, "Staff Payroll is required"),
      fullName: z.string().min(2, "Staff Name is required"),
      campusCode: z.string().min(2, "Campus Code is required"),
      appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
      highestQualification: z.string().min(2, "Highest Qualification is required"),
      rankCode: z.string().min(2, "Staff Rank is required"),
      domainCode: z.string().min(2, "Domain is required"),
      disabilityCode: z.string().optional().default("NONE"),
    }),
  },
  NON_TEACHING_STAFF: {
    title: "Non-Teaching Staff Registry",
    columns: [
      { key: "payrollNo", header: "Staff Payroll", width: 18, required: true, example: "STF-4001" },
      { key: "fullName", header: "Staff Name", width: 28, required: true, example: "Morgan Blake" },
      { key: "campusCode", header: "Campus Code", width: 16, required: true, example: "CMP-MAIN" },
      { key: "appointmentDate", header: "Appointment Date (YYYY-MM-DD)", width: 26, required: true, example: "2021-03-15" },
      { key: "highestQualification", header: "Highest Qualification", width: 22, required: true, example: "Masters" },
      { key: "rankCode", header: "Staff Rank", width: 20, required: true, example: "Senior Administrator" },
    ],
    schema: z.object({
      payrollNo: z.string().min(2),
      fullName: z.string().min(2),
      campusCode: z.string().min(2),
      appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
      highestQualification: z.string().min(2),
      rankCode: z.string().min(2),
    }),
  },
  STAFF_PUBLICATIONS: {
    title: "Staff Publications",
    columns: [
      { key: "title", header: "Title", width: 34, required: true, example: "Distributed Systems in Higher Education" },
      { key: "author", header: "Author", width: 24, required: true, example: "Prof. Samuel K. Grant" },
      { key: "campusCode", header: "Campus", width: 16, required: true, example: "CMP-MAIN" },
      { key: "publicationType", header: "Publication Type", width: 22, required: true, example: "Peer-Reviewed Journal" },
      { key: "publisher", header: "Publisher", width: 22, required: true, example: "Academic Press" },
      { key: "year", header: "Year", width: 12, required: true, example: "2026" },
    ],
    schema: z.object({
      title: z.string().min(3),
      author: z.string().min(2),
      campusCode: z.string().min(2),
      publicationType: z.string().min(2),
      publisher: z.string().min(2),
      year: z.coerce.number().int().min(1950).max(2035),
    }),
  },
  STAFF_INNOVATIONS: {
    title: "Staff Innovations",
    columns: [
      { key: "title", header: "Title", width: 34, required: true, example: "AI Curriculum Mapper" },
      { key: "author", header: "Author", width: 24, required: true, example: "Dr. Hannah L. Zhao" },
      { key: "campusCode", header: "Campus", width: 16, required: true, example: "CMP-TECH" },
      { key: "publicationType", header: "Publication Type", width: 22, required: true, example: "Patent / Utility Model" },
      { key: "publisher", header: "Publisher", width: 22, required: true, example: "IP Registry" },
      { key: "year", header: "Year", width: 12, required: true, example: "2026" },
    ],
    schema: z.object({
      title: z.string().min(3),
      author: z.string().min(2),
      campusCode: z.string().min(2),
      publicationType: z.string().min(2),
      publisher: z.string().min(2),
      year: z.coerce.number().int().min(1950).max(2035),
    }),
  },
  STUDENT_PUBLICATIONS: {
    title: "Student Publications",
    columns: [
      { key: "title", header: "Title", width: 34, required: true, example: "Edge Computing for Smart Campuses" },
      { key: "publicationType", header: "Publication Type", width: 22, required: true, example: "Conference Proceedings" },
      { key: "publisher", header: "Publisher", width: 22, required: true, example: "IEEE Student Forum" },
      { key: "year", header: "Patent Year", width: 14, required: true, example: "2026" },
    ],
    schema: z.object({
      title: z.string().min(3),
      publicationType: z.string().min(2),
      publisher: z.string().min(2),
      year: z.coerce.number().int().min(1950).max(2035),
    }),
  },
  STUDENT_INNOVATIONS: {
    title: "Student Innovations",
    columns: [
      { key: "title", header: "Title", width: 34, required: true, example: "Solar Water Purifier" },
      { key: "author", header: "Author", width: 24, required: true, example: "Alice M. Thornton" },
      { key: "campusCode", header: "Campus", width: 16, required: true, example: "CMP-MAIN" },
      { key: "publicationType", header: "Publication Type", width: 22, required: true, example: "Patent / Utility Model" },
      { key: "publisher", header: "Publisher", width: 22, required: true, example: "Innovation Hub" },
      { key: "year", header: "Year", width: 12, required: true, example: "2026" },
    ],
    schema: z.object({
      title: z.string().min(3),
      author: z.string().min(2),
      campusCode: z.string().min(2),
      publicationType: z.string().min(2),
      publisher: z.string().min(2),
      year: z.coerce.number().int().min(1950).max(2035),
    }),
  },
  GRADUATION: {
    title: "Graduation Records",
    columns: [
      { key: "admissionNo", header: "Admission No", width: 18, required: true, example: "MU/2022/044" },
      { key: "studentName", header: "Student Name", width: 28, required: true, example: "Clara Jenkins" },
      { key: "programme", header: "Programme", width: 28, required: true, example: "B.Sc. Computer Science" },
      { key: "award", header: "Award", width: 22, required: true, example: "First Class Honours" },
      { key: "graduationDate", header: "Graduation Date (YYYY-MM-DD)", width: 26, required: true, example: "2026-11-28" },
    ],
    schema: z.object({
      admissionNo: z.string().min(2),
      studentName: z.string().min(2),
      programme: z.string().min(2),
      award: z.string().min(2),
      graduationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format"),
    }),
  },
  DISCIPLINE: {
    title: "Student Discipline Cases",
    columns: [
      { key: "caseRefNo", header: "Case Ref No.", width: 18, required: true, example: "DISC-2026-01" },
      { key: "studentId", header: "Student ID", width: 18, required: true, example: "MU/2024/099" },
      { key: "studentName", header: "Student Name", width: 26, required: true, example: "John Smith" },
      { key: "description", header: "Description", width: 32, required: true, example: "Examination irregularity" },
      { key: "caseDate", header: "Date (YYYY-MM-DD)", width: 20, required: true, example: "2026-10-05" },
      { key: "verdict", header: "Verdict", width: 16, required: true, example: "Suspension" },
      { key: "verdictDate", header: "Verdict Date (YYYY-MM-DD)", width: 22, required: true, example: "2026-10-20" },
    ],
    schema: z.object({
      caseRefNo: z.string().min(2),
      studentId: z.string().min(2),
      studentName: z.string().min(2),
      description: z.string().min(3),
      caseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      verdict: z.string().min(2),
      verdictDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    }),
  },
  RESOURCES: {
    title: "Academic Resources & Facilities",
    columns: [
      { key: "resourceId", header: "Resource ID", width: 18, required: true, example: "RES-LAB-01" },
      { key: "name", header: "Resource Name", width: 28, required: true, example: "AI & Robotics Laboratory" },
      { key: "resourceType", header: "Resource Type", width: 20, required: true, example: "Computer Laboratory" },
      { key: "location", header: "Location / Access Point", width: 24, required: true, example: "Main Campus Block C" },
      { key: "capacity", header: "Capacity (Users)", width: 18, required: true, example: "60" },
      { key: "isShared", header: "Is Shared? (true/false)", width: 20, required: true, example: "true" },
    ],
    schema: z.object({
      resourceId: z.string().min(2),
      name: z.string().min(2),
      resourceType: z.string().min(2),
      location: z.string().min(2),
      capacity: z.coerce.number().int().min(1),
      isShared: z.union([z.boolean(), z.string()]).transform((v) => v === true || String(v).toLowerCase() === "true"),
    }),
  },
  APPEALS: {
    title: "Student Disciplinary Appeals",
    columns: [
      { key: "caseRefNo", header: "Case Ref No.", width: 18, required: true, example: "APL-2026-01" },
      { key: "studentIdOrPassport", header: "Student ID/Passport", width: 22, required: true, example: "ID-998877" },
      { key: "admissionNo", header: "Admission No", width: 18, required: true, example: "MU/2024/099" },
      { key: "firstName", header: "First Name", width: 18, required: true, example: "John" },
      { key: "middleName", header: "Middle Name", width: 18, required: false, example: "K." },
      { key: "lastName", header: "Last Name", width: 18, required: true, example: "Smith" },
      { key: "caseDescription", header: "Case Description", width: 32, required: true, example: "Appeal against suspension" },
      { key: "caseDate", header: "Case Date (YYYY-MM-DD)", width: 22, required: true, example: "2026-10-25" },
      { key: "verdict", header: "Verdict (Warning/Expulsion/Suspension)", width: 30, required: true, example: "Warning" },
      { key: "verdictDate", header: "Verdict Date (YYYY-MM-DD)", width: 22, required: true, example: "2026-11-05" },
    ],
    schema: z.object({
      caseRefNo: z.string().min(2),
      studentIdOrPassport: z.string().min(2),
      admissionNo: z.string().min(2),
      firstName: z.string().min(1),
      middleName: z.string().optional().default(""),
      lastName: z.string().min(1),
      caseDescription: z.string().min(3),
      caseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      verdict: z.enum(["Warning", "Expulsion", "Suspension"]),
      verdictDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    }),
  },
};

export async function generateDatasetTemplate(type: DatasetType): Promise<Buffer> {
  const spec = DATASET_SPECS[type];
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Commission Portal";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(spec.title.slice(0, 31));
  sheet.columns = spec.columns.map((c) => ({
    header: c.header,
    key: c.key,
    width: c.width,
  }));

  // Style header row
  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
  headerRow.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF0F172A" },
  };

  // Add sample row
  const sampleRow: Record<string, string> = {};
  for (const col of spec.columns) {
    sampleRow[col.key] = col.example;
  }
  sheet.addRow(sampleRow);

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

export interface ParsedRowValidation {
  rowNumber: number;
  data: Record<string, unknown>;
  valid: boolean;
  errors: string[];
}

export async function parseAndValidateExcel(
  type: DatasetType,
  buffer: Buffer
): Promise<{ rows: ParsedRowValidation[]; validCount: number; errorCount: number }> {
  const spec = DATASET_SPECS[type];
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as unknown as ArrayBuffer);

  const sheet = workbook.worksheets[0];
  if (!sheet) {
    return { rows: [], validCount: 0, errorCount: 0 };
  }

  const rows: ParsedRowValidation[] = [];
  let validCount = 0;
  let errorCount = 0;

  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return; // skip header
    const raw: Record<string, unknown> = {};
    let hasAnyValue = false;

    spec.columns.forEach((col, idx) => {
      const cellVal = row.getCell(idx + 1).text?.trim() ?? "";
      if (cellVal !== "") hasAnyValue = true;
      raw[col.key] = cellVal;
    });

    if (!hasAnyValue) return;

    const parsed = spec.schema.safeParse(raw);
    if (parsed.success) {
      validCount++;
      rows.push({ rowNumber, data: parsed.data, valid: true, errors: [] });
    } else {
      errorCount++;
      const errs = parsed.error.issues.map(
        (i) => `${i.path.join(".")}: ${i.message}`
      );
      rows.push({ rowNumber, data: raw, valid: false, errors: errs });
    }
  });

  return { rows, validCount, errorCount };
}
