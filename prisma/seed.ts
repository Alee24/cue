import { PrismaClient, Role, SponsorType, ApprovalStatus, AccreditationStage, PaymentStatus, AuditScope, AuditStatus, TicketStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Commission Portal database...");

  // 1. Institution
  const institution = await prisma.institution.upsert({
    where: { code: "INST-001" },
    update: {},
    create: {
      code: "INST-001",
      name: "Meridian University",
      authorityStatus: "Chartered University",
      sponsorType: SponsorType.GOVERNMENT,
      email: "registry@meridian.edu.local",
      phone: "+254-700-100-200",
      postalAddress: "P.O. Box 1000",
      postalCode: "00100",
      countyCode: "047",
      constituency: "Central",
      town: "Metro City",
      vcName: "Prof. Elena Vance",
      vcQualification: "Doctorate",
      vcDomain: "STEM & Computing",
      vcEmail: "vc@meridian.edu.local",
      vcPhone: "+254-700-100-201",
      vision: "To be a globally recognized center of excellence in research, innovation, and transformative higher education.",
      mission: "Advancing knowledge, ethical leadership, and societal impact through rigorous scholarship and inclusive learning.",
      objectives: "1. Deliver accredited market-relevant programmes.\n2. Foster interdisciplinary research.\n3. Maintain highest standards of academic governance.",
      history: "Established as a constituent college in 1998 and awarded full charter in 2012, Meridian University serves over 12,000 learners across four campuses.",
      niche: "Applied Sciences, Digital Engineering, and Sustainable Governance.",
      createdBy: "system",
    },
  });

  // 2. Users for all 5 roles
  const passwordHash = await bcrypt.hash("Password123!", 10);

  const usersData = [
    {
      email: "officer@meridian.edu.local",
      fullName: "Daniel K. Mercer",
      role: Role.DATA_OFFICER,
      institutionId: institution.id,
    },
    {
      email: "approver@meridian.edu.local",
      fullName: "Prof. Elena Vance",
      role: Role.INSTITUTION_APPROVER,
      institutionId: institution.id,
    },
    {
      email: "reviewer@commissionportal.local",
      fullName: "Dr. Marcus Sterling",
      role: Role.COMMISSION_REVIEWER,
      institutionId: null,
    },
    {
      email: "finance@commissionportal.local",
      fullName: "Clara O. Bennett",
      role: Role.FINANCE_OFFICER,
      institutionId: null,
    },
    {
      email: "admin@commissionportal.local",
      fullName: "System Administrator",
      role: Role.SYSTEM_ADMIN,
      institutionId: null,
    },
  ];

  const createdUsers: Record<string, string> = {};
  for (const u of usersData) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { fullName: u.fullName, role: u.role, institutionId: u.institutionId },
      create: {
        email: u.email,
        fullName: u.fullName,
        passwordHash,
        role: u.role,
        institutionId: u.institutionId,
        createdBy: "system",
      },
    });
    createdUsers[u.role] = user.id;
  }

  // 3. Reference Codes (All 17+ lookup tables)
  const refCodes: Array<{ category: string; code: string; name: string; extra?: string; sortOrder?: number }> = [
    // Accredited Programmes
    { category: "PROGRAMME_ACCREDITED", code: "PRG-CS-01", name: "B.Sc. Computer Science", extra: "Bachelors" },
    { category: "PROGRAMME_ACCREDITED", code: "PRG-SE-02", name: "B.Sc. Software Engineering", extra: "Bachelors" },
    { category: "PROGRAMME_ACCREDITED", code: "PRG-MBA-03", name: "Master of Business Administration", extra: "Masters" },
    { category: "PROGRAMME_ACCREDITED", code: "PRG-PHD-04", name: "Ph.D. Data Science", extra: "Doctorate" },
    // Unaccredited Programmes
    { category: "PROGRAMME_UNACCREDITED", code: "PRG-AI-05", name: "B.Sc. Artificial Intelligence", extra: "Bachelors" },
    { category: "PROGRAMME_UNACCREDITED", code: "PRG-CYB-06", name: "M.Sc. Cybersecurity & Forensics", extra: "Masters" },
    // Domains
    { category: "DOMAIN", code: "DOM-01", name: "Computing & Informatics" },
    { category: "DOMAIN", code: "DOM-02", name: "Business & Economics" },
    { category: "DOMAIN", code: "DOM-03", name: "Engineering & Technology" },
    { category: "DOMAIN", code: "DOM-04", name: "Health & Medical Sciences" },
    { category: "DOMAIN", code: "DOM-05", name: "Education & Humanities" },
    // Campuses
    { category: "CAMPUS", code: "CMP-MAIN", name: "Main Campus", extra: "Metro City" },
    { category: "CAMPUS", code: "CMP-WEST", name: "Westside Campus", extra: "Westbrook" },
    { category: "CAMPUS", code: "CMP-TECH", name: "Innovation & Tech Park", extra: "North Valley" },
    // Counties
    { category: "COUNTY", code: "047", name: "Metro County", extra: "Central" },
    { category: "COUNTY", code: "001", name: "Coastal County", extra: "Harbor" },
    { category: "COUNTY", code: "032", name: "Highland County", extra: "Rift" },
    { category: "COUNTY", code: "042", name: "Lakeside County", extra: "West" },
    // Disabilities
    { category: "DISABILITY", code: "NONE", name: "None" },
    { category: "DISABILITY", code: "VIS", name: "Visual Impairment" },
    { category: "DISABILITY", code: "HEAR", name: "Hearing Impairment" },
    { category: "DISABILITY", code: "MOB", name: "Mobility / Physical" },
    // Staff Ranks
    { category: "STAFF_RANK", code: "RNK-PROF", name: "Professor", extra: "Academic" },
    { category: "STAFF_RANK", code: "RNK-APROF", name: "Associate Professor", extra: "Academic" },
    { category: "STAFF_RANK", code: "RNK-SL", name: "Senior Lecturer", extra: "Academic" },
    { category: "STAFF_RANK", code: "RNK-LEC", name: "Lecturer", extra: "Academic" },
    { category: "STAFF_RANK", code: "RNK-AL", name: "Assistant Lecturer", extra: "Academic" },
    { category: "STAFF_RANK", code: "RNK-ADM", name: "Senior Administrator", extra: "Administrative" },
    // Nationalities
    { category: "NATIONALITY", code: "LOCAL", name: "Domestic Citizen" },
    { category: "NATIONALITY", code: "INT-01", name: "Regional Partner State" },
    { category: "NATIONALITY", code: "INT-02", name: "International" },
    // Ethnicities
    { category: "ETHNICITY", code: "ETH-A", name: "Group Alpha" },
    { category: "ETHNICITY", code: "ETH-B", name: "Group Beta" },
    { category: "ETHNICITY", code: "ETH-C", name: "Group Gamma" },
    { category: "ETHNICITY", code: "ETH-D", name: "Group Delta" },
    // Sponsorship
    { category: "SPONSORSHIP", code: "GOV", name: "Government Sponsored" },
    { category: "SPONSORSHIP", code: "SELF", name: "Self Sponsored" },
    { category: "SPONSORSHIP", code: "SCHOL", name: "Merit Scholarship" },
    // Student Status
    { category: "STUDENT_STATUS", code: "ACT", name: "Active" },
    { category: "STUDENT_STATUS", code: "DEF", name: "Deferred" },
    { category: "STUDENT_STATUS", code: "GRAD", name: "Graduated" },
    // Student Residence
    { category: "STUDENT_RESIDENCE", code: "RES", name: "On-Campus Resident" },
    { category: "STUDENT_RESIDENCE", code: "NONRES", name: "Non-Resident" },
    // Publication Type
    { category: "PUBLICATION_TYPE", code: "JRN", name: "Peer-Reviewed Journal" },
    { category: "PUBLICATION_TYPE", code: "CONF", name: "Conference Proceedings" },
    { category: "PUBLICATION_TYPE", code: "BOOK", name: "Book / Monograph" },
    { category: "PUBLICATION_TYPE", code: "PAT", name: "Patent / Utility Model" },
    // Terms of Service
    { category: "TERMS_OF_SERVICE", code: "PERM", name: "Permanent & Pensionable" },
    { category: "TERMS_OF_SERVICE", code: "CONT", name: "Fixed-Term Contract" },
    { category: "TERMS_OF_SERVICE", code: "PART", name: "Part-Time / Adjunct" },
    // Gender
    { category: "GENDER", code: "M", name: "Male" },
    { category: "GENDER", code: "F", name: "Female" },
    { category: "GENDER", code: "O", name: "Other / Prefer not to say" },
    // Part-Time Staff Category
    { category: "PART_TIME_CATEGORY", code: "PT-VIS", name: "Visiting Scholar" },
    { category: "PART_TIME_CATEGORY", code: "PT-IND", name: "Industry Practitioner" },
    // Disciplinary Verdict
    { category: "DISCIPLINARY_VERDICT", code: "WARN", name: "Warning" },
    { category: "DISCIPLINARY_VERDICT", code: "SUSP", name: "Suspension" },
    { category: "DISCIPLINARY_VERDICT", code: "EXP", name: "Expulsion" },
    // Highest Academic Qualification
    { category: "HIGHEST_QUALIFICATION", code: "Q-CERT", name: "Certificate" },
    { category: "HIGHEST_QUALIFICATION", code: "Q-DIP", name: "Diploma" },
    { category: "HIGHEST_QUALIFICATION", code: "Q-BACH", name: "Bachelors" },
    { category: "HIGHEST_QUALIFICATION", code: "Q-PGD", name: "Postgraduate Diploma" },
    { category: "HIGHEST_QUALIFICATION", code: "Q-MAST", name: "Masters" },
    { category: "HIGHEST_QUALIFICATION", code: "Q-PHD", name: "Doctorate" },
  ];

  await prisma.referenceCode.createMany({
    data: refCodes.map((r, i) => ({ ...r, sortOrder: r.sortOrder ?? i + 1 })),
    skipDuplicates: true,
  });

  // 4. Campuses & Programmes
  await prisma.campus.createMany({
    data: [
      { institutionId: institution.id, code: "CMP-MAIN", name: "Main Campus", location: "Metro City" },
      { institutionId: institution.id, code: "CMP-WEST", name: "Westside Campus", location: "Westbrook" },
      { institutionId: institution.id, code: "CMP-TECH", name: "Innovation & Tech Park", location: "North Valley" },
    ],
    skipDuplicates: true,
  });

  await prisma.programme.createMany({
    data: [
      { institutionId: institution.id, code: "PRG-CS-01", description: "B.Sc. Computer Science", level: "Bachelors", domainCode: "DOM-01", isAccredited: true },
      { institutionId: institution.id, code: "PRG-SE-02", description: "B.Sc. Software Engineering", level: "Bachelors", domainCode: "DOM-01", isAccredited: true },
      { institutionId: institution.id, code: "PRG-MBA-03", description: "Master of Business Administration", level: "Masters", domainCode: "DOM-02", isAccredited: true },
      { institutionId: institution.id, code: "PRG-PHD-04", description: "Ph.D. Data Science", level: "Doctorate", domainCode: "DOM-01", isAccredited: true },
      { institutionId: institution.id, code: "PRG-OLD-99", description: "Diploma in Legacy Systems", level: "Diploma", domainCode: "DOM-01", isAccredited: false, isTerminated: true },
    ],
    skipDuplicates: true,
  });

  // 5. Schools & Departments
  const existingSchool = await prisma.school.findFirst({ where: { institutionId: institution.id } });
  if (!existingSchool) {
    const school1 = await prisma.school.create({ data: { institutionId: institution.id, name: "School of Computing & Informatics" } });
    const school2 = await prisma.school.create({ data: { institutionId: institution.id, name: "School of Business & Economics" } });
    await prisma.department.createMany({
      data: [
        { institutionId: institution.id, schoolId: school1.id, name: "Department of Computer Science" },
        { institutionId: institution.id, schoolId: school1.id, name: "Department of Software Engineering" },
        { institutionId: institution.id, schoolId: school2.id, name: "Department of Finance & Accounting" },
      ],
    });
    await prisma.milestone.createMany({
      data: [
        { institutionId: institution.id, year: 1998, milestone: "Founded as Meridian Technical College" },
        { institutionId: institution.id, year: 2012, milestone: "Awarded Full University Charter" },
        { institutionId: institution.id, year: 2023, milestone: "Commissioned Innovation & Tech Park Campus" },
      ],
    });
    await prisma.affiliation.createMany({
      data: [
        { institutionId: institution.id, organisationName: "Global Higher Education Quality Network", country: "Switzerland", description: "Quality assurance & mutual recognition partnership" },
        { institutionId: institution.id, organisationName: "International Computing Consortium", country: "United Kingdom", description: "Joint curriculum benchmarking & faculty exchange" },
      ],
    });
    await prisma.sponsor.createMany({
      data: [
        { institutionId: institution.id, name: "Ministry of Higher Education" },
        { institutionId: institution.id, name: "Meridian Endowment Trust" },
      ],
    });
    await prisma.chancellor.create({
      data: {
        institutionId: institution.id,
        name: "Dr. Arthur Pendelton",
        highestQualification: "Doctorate",
        appointmentDate: new Date("2020-03-15"),
        nationality: "Domestic Citizen",
      },
    });
    await prisma.viceChancellor.create({
      data: {
        institutionId: institution.id,
        name: "Prof. Elena Vance",
        highestQualification: "Doctorate",
        firstAppointmentDate: new Date("2021-09-01"),
        yearsServed: 5,
        nationality: "Domestic Citizen",
      },
    });
  }

  // 6. Data Invitation
  const invitation = await prisma.dataInvitation.upsert({
    where: { noticeNo: "NOT-2026-001" },
    update: {},
    create: {
      noticeNo: "NOT-2026-001",
      description: "Annual Academic Year 2026/2027 Institutional Data Submission",
      invitationDate: new Date("2026-09-01"),
      startDate: new Date("2026-09-15"),
      endDate: new Date("2026-12-31"),
      isActive: true,
      datasets: {
        create: [
          { datasetId: "DS-01", description: "Student Enrollment Registry" },
          { datasetId: "DS-02", description: "Teaching Staff & Qualifications" },
          { datasetId: "DS-03", description: "Non-Teaching Staff Registry" },
          { datasetId: "DS-04", description: "Staff & Student Research Publications" },
          { datasetId: "DS-05", description: "Academic Resources & Facilities" },
        ],
      },
    },
  });

  // 7. Sample Students, Staff, Publications, Graduation, Discipline, Resources, Appeals
  await prisma.studentRecord.createMany({
    data: [
      { institutionId: institution.id, admissionNo: "MU/2024/001", fullName: "Alice M. Thornton", gender: "Female", ethnicity: "Group Alpha", programmeCode: "PRG-CS-01", programmeLevel: "Bachelors", sponsorship: "Government Sponsored", sponsorName: "Higher Education Board", enrollmentYear: 2024, campusCode: "CMP-MAIN" },
      { institutionId: institution.id, admissionNo: "MU/2024/002", fullName: "Brian K. Osei", gender: "Male", ethnicity: "Group Beta", programmeCode: "PRG-SE-02", programmeLevel: "Bachelors", sponsorship: "Self Sponsored", sponsorName: "Private", enrollmentYear: 2024, campusCode: "CMP-MAIN" },
      { institutionId: institution.id, admissionNo: "MU/2025/003", fullName: "Catherine N. Park", gender: "Female", ethnicity: "Group Gamma", programmeCode: "PRG-MBA-03", programmeLevel: "Masters", sponsorship: "Merit Scholarship", sponsorName: "Meridian Endowment", enrollmentYear: 2025, campusCode: "CMP-WEST" },
      { institutionId: institution.id, admissionNo: "MU/2025/004", fullName: "David R. Morales", gender: "Male", ethnicity: "Group Delta", programmeCode: "PRG-PHD-04", programmeLevel: "Doctorate", sponsorship: "Government Sponsored", sponsorName: "Research Council", enrollmentYear: 2025, campusCode: "CMP-TECH" },
      { institutionId: institution.id, admissionNo: "MU/2026/005", fullName: "Evelyn S. Patel", gender: "Female", ethnicity: "Group Alpha", programmeCode: "PRG-CS-01", programmeLevel: "Bachelors", sponsorship: "Self Sponsored", sponsorName: "Private", enrollmentYear: 2026, campusCode: "CMP-MAIN" },
      { institutionId: institution.id, admissionNo: "MU/2026/006", fullName: "Felix T. Lindqvist", gender: "Male", ethnicity: "Group Beta", programmeCode: "PRG-SE-02", programmeLevel: "Bachelors", sponsorship: "Government Sponsored", sponsorName: "Higher Education Board", enrollmentYear: 2026, campusCode: "CMP-TECH" },
    ],
    skipDuplicates: true,
  });

  await prisma.staffRecord.createMany({
    data: [
      { institutionId: institution.id, isTeaching: true, payrollNo: "STF-1001", fullName: "Prof. Samuel K. Grant", campusCode: "CMP-MAIN", appointmentDate: new Date("2016-01-10"), highestQualification: "Doctorate", rankCode: "Professor", domainCode: "Computing & Informatics", disabilityCode: "NONE" },
      { institutionId: institution.id, isTeaching: true, payrollNo: "STF-1002", fullName: "Dr. Hannah L. Zhao", campusCode: "CMP-TECH", appointmentDate: new Date("2019-05-15"), highestQualification: "Doctorate", rankCode: "Associate Professor", domainCode: "Computing & Informatics", disabilityCode: "NONE" },
      { institutionId: institution.id, isTeaching: true, payrollNo: "STF-1003", fullName: "Dr. Peter O. Mensah", campusCode: "CMP-WEST", appointmentDate: new Date("2021-08-01"), highestQualification: "Doctorate", rankCode: "Senior Lecturer", domainCode: "Business & Economics", disabilityCode: "VIS" },
      { institutionId: institution.id, isTeaching: true, payrollNo: "STF-1004", fullName: "Grace W. Kimani", campusCode: "CMP-MAIN", appointmentDate: new Date("2022-02-14"), highestQualification: "Masters", rankCode: "Lecturer", domainCode: "Engineering & Technology", disabilityCode: "NONE" },
      { institutionId: institution.id, isTeaching: false, payrollNo: "STF-2001", fullName: "Victor M. Alvarez", campusCode: "CMP-MAIN", appointmentDate: new Date("2018-04-01"), highestQualification: "Masters", rankCode: "Senior Administrator", domainCode: null, disabilityCode: "NONE" },
    ],
    skipDuplicates: true,
  });

  const existingBatch = await prisma.dataBatch.findFirst({ where: { institutionId: institution.id } });
  if (!existingBatch) {
    await prisma.dataBatch.create({
      data: {
        institutionId: institution.id,
        invitationId: invitation.id,
        datasetType: "STUDENTS",
        fileName: "meridian_students_2026_q4.xlsx",
        fileKey: "batches/meridian_students_2026_q4.xlsx",
        rowCount: 125,
        status: ApprovalStatus.PENDING_APPROVAL,
        submittedBy: createdUsers[Role.DATA_OFFICER],
        previewData: [
          { admissionNo: "MU/2026/010", fullName: "Liam O. Hayes", gender: "Male", ethnicity: "Group Alpha" },
          { admissionNo: "MU/2026/011", fullName: "Maya R. Verma", gender: "Female", ethnicity: "Group Beta" },
        ],
      },
    });
  }

  // 8. Accreditation Seed
  await prisma.programmeAccreditation.upsert({
    where: { accreditationNo: "ACC-PRG-2026-001" },
    update: {},
    create: {
      institutionId: institution.id,
      accreditationNo: "ACC-PRG-2026-001",
      campusCode: "CMP-MAIN",
      programmeName: "B.Sc. Artificial Intelligence",
      domainCode: "DOM-01",
      level: "Bachelors",
      stage: AccreditationStage.PEER_REVIEW,
      status: ApprovalStatus.APPROVED,
      paymentStatus: PaymentStatus.PAID,
      feeAmount: 320000,
      needsAssessmentDone: true,
      senateMinutesAttached: true,
      professionalBodyAttached: true,
      resourceAppendixAttached: true,
      feeProofAttached: true,
      submittedAt: new Date("2026-10-12"),
    },
  });

  await prisma.programmeAccreditation.upsert({
    where: { accreditationNo: "ACC-PRG-2026-002" },
    update: {},
    create: {
      institutionId: institution.id,
      accreditationNo: "ACC-PRG-2026-002",
      campusCode: "CMP-TECH",
      programmeName: "M.Sc. Cybersecurity & Forensics",
      domainCode: "DOM-01",
      level: "Masters",
      stage: AccreditationStage.COMPLETENESS,
      status: ApprovalStatus.DRAFT,
      paymentStatus: PaymentStatus.INVOICED,
      feeAmount: 320000,
    },
  });

  await prisma.programmeAccreditation.upsert({
    where: { accreditationNo: "ACC-PRG-2025-009" },
    update: {},
    create: {
      institutionId: institution.id,
      accreditationNo: "ACC-PRG-2025-009",
      campusCode: "CMP-MAIN",
      programmeName: "B.Sc. Computer Science",
      domainCode: "DOM-01",
      level: "Bachelors",
      stage: AccreditationStage.COMPLETED,
      status: ApprovalStatus.APPROVED,
      paymentStatus: PaymentStatus.PAID,
      feeAmount: 320000,
      submittedAt: new Date("2025-03-10"),
      completedAt: new Date("2025-11-20"),
    },
  });

  await prisma.institutionalAccreditation.upsert({
    where: { accreditationNo: "ACC-INS-2026-001" },
    update: {},
    create: {
      institutionId: institution.id,
      accreditationNo: "ACC-INS-2026-001",
      accreditationCode: "CHARTER-REV-01",
      institutionType: "Public Chartered University",
      institutionName: "Meridian University",
      location: "Metro City",
      sponsor: "Government",
      tierName: "Chartered University Inspection",
      feeAmount: 480000,
      stage: AccreditationStage.VERIFICATION,
      status: ApprovalStatus.APPROVED,
      paymentStatus: PaymentStatus.PAID,
      technicalReportNo: "TR-2026-041",
      recommendation: "Recommended for renewal of full institutional accreditation.",
      isAnnualReview: true,
      submittedAt: new Date("2026-08-05"),
    },
  });

  // 9. Quality Audit Seed
  await prisma.qualityAudit.upsert({
    where: { sarNo: "SAR-INS-2026-001" },
    update: {},
    create: {
      institutionId: institution.id,
      scope: AuditScope.INSTITUTIONAL,
      sarNo: "SAR-INS-2026-001",
      engagementNo: "ENG-QA-2026-101",
      description: "2026 Institutional Quality Audit",
      auditType: "Comprehensive Institutional Audit",
      plannedStartDate: new Date("2026-11-01"),
      plannedEndDate: new Date("2026-11-14"),
      enrolledStudents: 250,
      baseFee: 900000,
      perStudentFee: 1000,
      totalFee: 1150000,
      paymentStatus: PaymentStatus.INVOICED,
      status: AuditStatus.SUBMITTED,
      approvalStatus: ApprovalStatus.APPROVED,
    },
  });

  await prisma.qualityAudit.upsert({
    where: { sarNo: "SAR-PRG-2025-008" },
    update: {},
    create: {
      institutionId: institution.id,
      scope: AuditScope.PROGRAMME,
      sarNo: "SAR-PRG-2025-008",
      engagementNo: "ENG-QA-2025-088",
      description: "B.Sc. Computer Science Periodic Quality Audit",
      auditType: "Programme Quality Audit",
      plannedStartDate: new Date("2025-06-01"),
      plannedEndDate: new Date("2025-06-07"),
      auditStartDate: new Date("2025-06-02"),
      auditEndDate: new Date("2025-06-06"),
      enrolledStudents: 120,
      baseFee: 320000,
      perStudentFee: 1000,
      totalFee: 440000,
      paymentStatus: PaymentStatus.PAID,
      status: AuditStatus.COMPLETED,
      approvalStatus: ApprovalStatus.APPROVED,
    },
  });

  // 10. Help Desk Tickets & Notifications
  const existingTicket = await prisma.helpDeskTicket.findFirst({ where: { institutionId: institution.id } });
  if (!existingTicket) {
    await prisma.helpDeskTicket.createMany({
      data: [
        {
          institutionId: institution.id,
          userId: createdUsers[Role.DATA_OFFICER],
          module: "GLOBAL",
          senderName: "Daniel K. Mercer",
          senderEmail: "officer@meridian.edu.local",
          ticketDate: "2026-12-01",
          ticketTime: "10:15",
          category: "Data Collection",
          description: "Requesting clarification on campus code mapping for Innovation & Tech Park.",
          status: TicketStatus.SUBMITTED,
        },
        {
          institutionId: institution.id,
          userId: createdUsers[Role.DATA_OFFICER],
          module: "GLOBAL",
          senderName: "Daniel K. Mercer",
          senderEmail: "officer@meridian.edu.local",
          ticketDate: "2026-11-18",
          ticketTime: "14:30",
          category: "Finance",
          description: "Proforma invoice confirmation for ACC-PRG-2026-001.",
          resolution: "Payment verified and receipt issued by Finance Officer.",
          status: TicketStatus.RESOLVED,
        },
      ],
    });

    await prisma.notification.createMany({
      data: [
        {
          userId: createdUsers[Role.DATA_OFFICER],
          title: "Data Collection Deadline",
          message: "Notice NOT-2026-001 closes on 2026-12-31. Ensure all datasets are approved.",
          link: "/data-submission/invitations",
          category: "DEADLINE",
        },
        {
          userId: createdUsers[Role.INSTITUTION_APPROVER],
          title: "Batch Awaiting Approval",
          message: "Student enrollment batch (125 rows) is pending your sign-off.",
          link: "/data-submission/approvals",
          category: "APPROVAL",
        },
        {
          userId: createdUsers[Role.COMMISSION_REVIEWER],
          title: "Programme Accreditation Peer Review",
          message: "ACC-PRG-2026-001 (B.Sc. Artificial Intelligence) is ready for Peer Review.",
          link: "/accreditation/programme/status",
          category: "ACCREDITATION",
        },
      ],
    });
  }

  await prisma.systemSetting.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      systemName: "Commission Portal",
      iconLetter: "C",
      iconBgColor: "#16a34a",
      primaryColor: "#0f4c81",
      accentColor: "#0ea5e9",
      defaultTheme: "light",
      allowDataSubmission: true,
    },
  });

  console.log("Commission Portal seed completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
