-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('DATA_OFFICER', 'INSTITUTION_APPROVER', 'COMMISSION_REVIEWER', 'FINANCE_OFFICER', 'SYSTEM_ADMIN');

-- CreateEnum
CREATE TYPE "SponsorType" AS ENUM ('GOVERNMENT', 'INDIVIDUAL', 'NON_GOVERNMENT_ORGANIZATION', 'RELIGIOUS_ORGANIZATION');

-- CreateEnum
CREATE TYPE "ApprovalStatus" AS ENUM ('DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TicketStatus" AS ENUM ('SUBMITTED', 'IN_REVIEW', 'RESOLVED');

-- CreateEnum
CREATE TYPE "AccreditationStage" AS ENUM ('COMPLETENESS', 'PEER_REVIEW', 'VERIFICATION', 'BOARD_APPROVAL', 'COMPLETED', 'RETURNED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'INVOICED', 'PAID');

-- CreateEnum
CREATE TYPE "AuditScope" AS ENUM ('INSTITUTIONAL', 'PROGRAMME');

-- CreateEnum
CREATE TYPE "AuditStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'FACTUAL_ERRORS', 'ROADMAP_OPEN', 'COMPLETED', 'RESUBMIT');

-- CreateTable
CREATE TABLE "Institution" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "authorityStatus" TEXT NOT NULL DEFAULT 'Chartered University',
    "sponsorType" "SponsorType" NOT NULL DEFAULT 'GOVERNMENT',
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "postalAddress" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "countyCode" TEXT NOT NULL,
    "constituency" TEXT NOT NULL,
    "town" TEXT NOT NULL,
    "vcName" TEXT NOT NULL,
    "vcQualification" TEXT NOT NULL,
    "vcDomain" TEXT NOT NULL,
    "vcEmail" TEXT NOT NULL,
    "vcPhone" TEXT NOT NULL,
    "vision" TEXT,
    "mission" TEXT,
    "objectives" TEXT,
    "history" TEXT,
    "niche" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Institution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'DATA_OFFICER',
    "institutionId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "resetToken" TEXT,
    "resetExpiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AccountRequest" (
    "id" TEXT NOT NULL,
    "institutionName" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "requestedRole" "Role" NOT NULL,
    "letterFileKey" TEXT,
    "letterFileName" TEXT,
    "status" "ApprovalStatus" NOT NULL DEFAULT 'PENDING_APPROVAL',
    "reviewedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "AccountRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "link" TEXT,
    "category" TEXT NOT NULL DEFAULT 'SYSTEM',
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT,
    "details" JSONB,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Milestone" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "milestone" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Milestone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Affiliation" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "organisationName" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Affiliation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "School" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "School_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Department" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "schoolId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Department_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Sponsor" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Sponsor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Organogram" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "fileKey" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Organogram_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Chancellor" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "highestQualification" TEXT NOT NULL,
    "appointmentDate" TIMESTAMP(3) NOT NULL,
    "nationality" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Chancellor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ViceChancellor" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "highestQualification" TEXT NOT NULL,
    "firstAppointmentDate" TIMESTAMP(3) NOT NULL,
    "yearsServed" INTEGER NOT NULL,
    "nationality" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "ViceChancellor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Campus" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "location" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Campus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Programme" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "domainCode" TEXT,
    "isAccredited" BOOLEAN NOT NULL DEFAULT true,
    "isTerminated" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Programme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HelpDeskTicket" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT,
    "userId" TEXT,
    "module" TEXT NOT NULL DEFAULT 'GLOBAL',
    "senderName" TEXT NOT NULL,
    "senderEmail" TEXT NOT NULL,
    "ticketDate" TEXT NOT NULL,
    "ticketTime" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "evidenceFileKey" TEXT,
    "evidenceFileName" TEXT,
    "resolution" TEXT,
    "status" "TicketStatus" NOT NULL DEFAULT 'SUBMITTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "HelpDeskTicket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReferenceCode" (
    "id" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "extra" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "ReferenceCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DataInvitation" (
    "id" TEXT NOT NULL,
    "noticeNo" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "invitationDate" TIMESTAMP(3) NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "letterFileKey" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "DataInvitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InvitationDataset" (
    "id" TEXT NOT NULL,
    "invitationId" TEXT NOT NULL,
    "datasetId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InvitationDataset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DataBatch" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "invitationId" TEXT,
    "datasetType" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileKey" TEXT NOT NULL,
    "rowCount" INTEGER NOT NULL DEFAULT 0,
    "status" "ApprovalStatus" NOT NULL DEFAULT 'PENDING_APPROVAL',
    "rejectionReason" TEXT,
    "submittedBy" TEXT,
    "approvedBy" TEXT,
    "sentOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "previewData" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "DataBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DataAmendmentRequest" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "invitationId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "datasets" JSONB NOT NULL,
    "justification" TEXT NOT NULL,
    "status" "ApprovalStatus" NOT NULL DEFAULT 'PENDING_APPROVAL',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "DataAmendmentRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentRecord" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "admissionNo" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "gender" TEXT NOT NULL,
    "ethnicity" TEXT NOT NULL,
    "programmeCode" TEXT NOT NULL,
    "programmeLevel" TEXT NOT NULL,
    "sponsorship" TEXT NOT NULL,
    "sponsorName" TEXT NOT NULL,
    "enrollmentYear" INTEGER NOT NULL,
    "campusCode" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'Active',
    "residence" TEXT NOT NULL DEFAULT 'Non-Resident',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "StudentRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StaffRecord" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "isTeaching" BOOLEAN NOT NULL DEFAULT true,
    "payrollNo" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "campusCode" TEXT NOT NULL,
    "appointmentDate" TIMESTAMP(3) NOT NULL,
    "highestQualification" TEXT NOT NULL,
    "rankCode" TEXT NOT NULL,
    "domainCode" TEXT,
    "disabilityCode" TEXT NOT NULL DEFAULT 'NONE',
    "termsOfService" TEXT NOT NULL DEFAULT 'Permanent',
    "partTimeCategory" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "StaffRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PublicationRecord" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "ownerType" TEXT NOT NULL,
    "recordType" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "campusCode" TEXT NOT NULL,
    "publicationType" TEXT NOT NULL,
    "publisher" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "PublicationRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GraduationRecord" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "admissionNo" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "programme" TEXT NOT NULL,
    "award" TEXT NOT NULL,
    "graduationDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "GraduationRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DisciplineRecord" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "caseRefNo" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "caseDate" TIMESTAMP(3) NOT NULL,
    "verdict" TEXT NOT NULL,
    "verdictDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "DisciplineRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResourceRecord" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "resourceType" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL,
    "isShared" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "ResourceRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AppealRecord" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "caseRefNo" TEXT NOT NULL,
    "studentIdOrPassport" TEXT NOT NULL,
    "admissionNo" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "middleName" TEXT,
    "lastName" TEXT NOT NULL,
    "caseDescription" TEXT NOT NULL,
    "caseDate" TIMESTAMP(3) NOT NULL,
    "verdict" TEXT NOT NULL,
    "verdictDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "AppealRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProgrammeAccreditation" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "accreditationNo" TEXT NOT NULL,
    "campusCode" TEXT NOT NULL,
    "programmeName" TEXT NOT NULL,
    "domainCode" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "stage" "AccreditationStage" NOT NULL DEFAULT 'COMPLETENESS',
    "status" "ApprovalStatus" NOT NULL DEFAULT 'DRAFT',
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "feeAmount" INTEGER NOT NULL DEFAULT 320000,
    "proformaFileKey" TEXT,
    "feedbackReport" TEXT,
    "pendingActionTab" TEXT,
    "needsAssessmentDone" BOOLEAN NOT NULL DEFAULT false,
    "senateMinutesAttached" BOOLEAN NOT NULL DEFAULT false,
    "professionalBodyAttached" BOOLEAN NOT NULL DEFAULT false,
    "resourceAppendixAttached" BOOLEAN NOT NULL DEFAULT false,
    "feeProofAttached" BOOLEAN NOT NULL DEFAULT false,
    "submittedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "ProgrammeAccreditation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InstitutionalAccreditation" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "accreditationNo" TEXT NOT NULL,
    "accreditationCode" TEXT NOT NULL,
    "institutionType" TEXT NOT NULL,
    "institutionName" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "sponsor" TEXT NOT NULL,
    "tierName" TEXT NOT NULL,
    "feeAmount" INTEGER NOT NULL,
    "stage" "AccreditationStage" NOT NULL DEFAULT 'COMPLETENESS',
    "status" "ApprovalStatus" NOT NULL DEFAULT 'DRAFT',
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "proformaFileKey" TEXT,
    "feedbackReport" TEXT,
    "pendingActionTab" TEXT,
    "technicalReportNo" TEXT,
    "technicalReportKey" TEXT,
    "recommendation" TEXT,
    "isAnnualReview" BOOLEAN NOT NULL DEFAULT false,
    "isRevisit" BOOLEAN NOT NULL DEFAULT false,
    "submittedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "InstitutionalAccreditation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QualityAudit" (
    "id" TEXT NOT NULL,
    "institutionId" TEXT NOT NULL,
    "scope" "AuditScope" NOT NULL,
    "sarNo" TEXT NOT NULL,
    "engagementNo" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "auditType" TEXT NOT NULL,
    "plannedStartDate" TIMESTAMP(3) NOT NULL,
    "plannedEndDate" TIMESTAMP(3) NOT NULL,
    "auditStartDate" TIMESTAMP(3),
    "auditEndDate" TIMESTAMP(3),
    "enrolledStudents" INTEGER NOT NULL DEFAULT 0,
    "baseFee" INTEGER NOT NULL,
    "perStudentFee" INTEGER NOT NULL DEFAULT 1000,
    "totalFee" INTEGER NOT NULL,
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "status" "AuditStatus" NOT NULL DEFAULT 'DRAFT',
    "approvalStatus" "ApprovalStatus" NOT NULL DEFAULT 'PENDING_APPROVAL',
    "criteriaResponses" JSONB,
    "sarFileKey" TEXT,
    "finalReportKey" TEXT,
    "factualErrors" JSONB,
    "roadmapResponses" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" TEXT,
    "updatedBy" TEXT,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "QualityAudit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Institution_code_key" ON "Institution"("code");

-- CreateIndex
CREATE INDEX "Institution_code_idx" ON "Institution"("code");

-- CreateIndex
CREATE INDEX "Institution_deletedAt_idx" ON "Institution"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_institutionId_role_idx" ON "User"("institutionId", "role");

-- CreateIndex
CREATE INDEX "Notification_userId_isRead_idx" ON "Notification"("userId", "isRead");

-- CreateIndex
CREATE INDEX "AuditLog_entity_entityId_idx" ON "AuditLog"("entity", "entityId");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- CreateIndex
CREATE INDEX "Milestone_institutionId_year_idx" ON "Milestone"("institutionId", "year");

-- CreateIndex
CREATE INDEX "Affiliation_institutionId_idx" ON "Affiliation"("institutionId");

-- CreateIndex
CREATE INDEX "School_institutionId_idx" ON "School"("institutionId");

-- CreateIndex
CREATE INDEX "Department_institutionId_schoolId_idx" ON "Department"("institutionId", "schoolId");

-- CreateIndex
CREATE INDEX "Sponsor_institutionId_idx" ON "Sponsor"("institutionId");

-- CreateIndex
CREATE INDEX "Organogram_institutionId_idx" ON "Organogram"("institutionId");

-- CreateIndex
CREATE INDEX "Chancellor_institutionId_idx" ON "Chancellor"("institutionId");

-- CreateIndex
CREATE INDEX "ViceChancellor_institutionId_idx" ON "ViceChancellor"("institutionId");

-- CreateIndex
CREATE INDEX "Campus_institutionId_idx" ON "Campus"("institutionId");

-- CreateIndex
CREATE UNIQUE INDEX "Campus_institutionId_code_key" ON "Campus"("institutionId", "code");

-- CreateIndex
CREATE INDEX "Programme_institutionId_isAccredited_isTerminated_idx" ON "Programme"("institutionId", "isAccredited", "isTerminated");

-- CreateIndex
CREATE UNIQUE INDEX "Programme_institutionId_code_key" ON "Programme"("institutionId", "code");

-- CreateIndex
CREATE INDEX "HelpDeskTicket_institutionId_status_module_idx" ON "HelpDeskTicket"("institutionId", "status", "module");

-- CreateIndex
CREATE INDEX "ReferenceCode_category_idx" ON "ReferenceCode"("category");

-- CreateIndex
CREATE UNIQUE INDEX "ReferenceCode_category_code_key" ON "ReferenceCode"("category", "code");

-- CreateIndex
CREATE UNIQUE INDEX "DataInvitation_noticeNo_key" ON "DataInvitation"("noticeNo");

-- CreateIndex
CREATE INDEX "InvitationDataset_invitationId_idx" ON "InvitationDataset"("invitationId");

-- CreateIndex
CREATE INDEX "DataBatch_institutionId_status_datasetType_idx" ON "DataBatch"("institutionId", "status", "datasetType");

-- CreateIndex
CREATE INDEX "DataAmendmentRequest_institutionId_status_idx" ON "DataAmendmentRequest"("institutionId", "status");

-- CreateIndex
CREATE INDEX "StudentRecord_institutionId_enrollmentYear_gender_idx" ON "StudentRecord"("institutionId", "enrollmentYear", "gender");

-- CreateIndex
CREATE UNIQUE INDEX "StudentRecord_institutionId_admissionNo_key" ON "StudentRecord"("institutionId", "admissionNo");

-- CreateIndex
CREATE INDEX "StaffRecord_institutionId_isTeaching_idx" ON "StaffRecord"("institutionId", "isTeaching");

-- CreateIndex
CREATE UNIQUE INDEX "StaffRecord_institutionId_payrollNo_key" ON "StaffRecord"("institutionId", "payrollNo");

-- CreateIndex
CREATE INDEX "PublicationRecord_institutionId_ownerType_recordType_idx" ON "PublicationRecord"("institutionId", "ownerType", "recordType");

-- CreateIndex
CREATE INDEX "GraduationRecord_institutionId_idx" ON "GraduationRecord"("institutionId");

-- CreateIndex
CREATE INDEX "DisciplineRecord_institutionId_caseRefNo_idx" ON "DisciplineRecord"("institutionId", "caseRefNo");

-- CreateIndex
CREATE INDEX "ResourceRecord_institutionId_resourceId_idx" ON "ResourceRecord"("institutionId", "resourceId");

-- CreateIndex
CREATE INDEX "AppealRecord_institutionId_caseRefNo_idx" ON "AppealRecord"("institutionId", "caseRefNo");

-- CreateIndex
CREATE UNIQUE INDEX "ProgrammeAccreditation_accreditationNo_key" ON "ProgrammeAccreditation"("accreditationNo");

-- CreateIndex
CREATE INDEX "ProgrammeAccreditation_institutionId_status_stage_idx" ON "ProgrammeAccreditation"("institutionId", "status", "stage");

-- CreateIndex
CREATE UNIQUE INDEX "InstitutionalAccreditation_accreditationNo_key" ON "InstitutionalAccreditation"("accreditationNo");

-- CreateIndex
CREATE INDEX "InstitutionalAccreditation_institutionId_status_stage_idx" ON "InstitutionalAccreditation"("institutionId", "status", "stage");

-- CreateIndex
CREATE UNIQUE INDEX "QualityAudit_sarNo_key" ON "QualityAudit"("sarNo");

-- CreateIndex
CREATE INDEX "QualityAudit_institutionId_scope_status_idx" ON "QualityAudit"("institutionId", "scope", "status");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Milestone" ADD CONSTRAINT "Milestone_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Affiliation" ADD CONSTRAINT "Affiliation_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "School" ADD CONSTRAINT "School_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Department" ADD CONSTRAINT "Department_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Department" ADD CONSTRAINT "Department_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sponsor" ADD CONSTRAINT "Sponsor_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Organogram" ADD CONSTRAINT "Organogram_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chancellor" ADD CONSTRAINT "Chancellor_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ViceChancellor" ADD CONSTRAINT "ViceChancellor_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Campus" ADD CONSTRAINT "Campus_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Programme" ADD CONSTRAINT "Programme_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HelpDeskTicket" ADD CONSTRAINT "HelpDeskTicket_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HelpDeskTicket" ADD CONSTRAINT "HelpDeskTicket_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InvitationDataset" ADD CONSTRAINT "InvitationDataset_invitationId_fkey" FOREIGN KEY ("invitationId") REFERENCES "DataInvitation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataBatch" ADD CONSTRAINT "DataBatch_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataBatch" ADD CONSTRAINT "DataBatch_invitationId_fkey" FOREIGN KEY ("invitationId") REFERENCES "DataInvitation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataAmendmentRequest" ADD CONSTRAINT "DataAmendmentRequest_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DataAmendmentRequest" ADD CONSTRAINT "DataAmendmentRequest_invitationId_fkey" FOREIGN KEY ("invitationId") REFERENCES "DataInvitation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentRecord" ADD CONSTRAINT "StudentRecord_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StaffRecord" ADD CONSTRAINT "StaffRecord_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PublicationRecord" ADD CONSTRAINT "PublicationRecord_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GraduationRecord" ADD CONSTRAINT "GraduationRecord_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DisciplineRecord" ADD CONSTRAINT "DisciplineRecord_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResourceRecord" ADD CONSTRAINT "ResourceRecord_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppealRecord" ADD CONSTRAINT "AppealRecord_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgrammeAccreditation" ADD CONSTRAINT "ProgrammeAccreditation_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InstitutionalAccreditation" ADD CONSTRAINT "InstitutionalAccreditation_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QualityAudit" ADD CONSTRAINT "QualityAudit_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "Institution"("id") ON DELETE CASCADE ON UPDATE CASCADE;

