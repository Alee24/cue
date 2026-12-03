# Proposal: Development & System Upgrade of Commission Portal

**Subject:** Proposal for the Modernization, Development, and Upgrade of the Commission Portal  
**Prepared For:** Executive Leadership / Project Steering Committee  
**Prepared By:** Principal Engineering & Architecture Team  
**Date:** December 4, 2026  

---

## 1. Executive Summary

We are pleased to submit this proposal for the development, deployment, and phased upgrade of the **Commission Portal**—a unified, containerized Higher Education Regulatory & Institutional Management Web Application.

The upgraded platform replaces fragmented, manual, and legacy workflows with a high-performance, mobile-first, role-based web portal covering **Institutional Profiling**, **Bulk Data Submission & Analytics**, **Programme & Institutional Accreditation**, **Quality Audits**, **Reference Code Management**, and **Integrated Help Desk Support**.

---

## 2. Strategic Objectives

1. **Operational Speed & Self-Service:** Eliminate manual spreadsheet bottlenecks with automated `.xlsx` template generation, row-level validation previews, and background ingestion queues.
2. **End-to-End Regulatory Traceability:** Track every application, data batch, payment, factual error response, and corrective action roadmap with full audit logs and timestamps.
3. **Role-Based Governance (RBAC):** Enforce strict separation of duties across 5 distinct user roles (`DATA_OFFICER`, `INSTITUTION_APPROVER`, `COMMISSION_REVIEWER`, `FINANCE_OFFICER`, `SYSTEM_ADMIN`).
4. **Enterprise Reliability & Security:** Deploy a Docker-first architecture with PostgreSQL 16, Redis 7, S3-compatible object storage, bcrypt password hashing, and HTTPS/SSL termination.
5. **Accessibility & Responsiveness:** Deliver a WCAG 2.1 AA-aligned interface with Light/Dark mode support and full usability across desktops, tablets, and mobile phones.

---

## 3. Delivered Core Platform (Phase 1 Foundation)

The core **Commission Portal** codebase is architected and ready for production deployment at `https://comission.kkdes.co.ke` with the following modules:

### Module 0: Authentication, Service Hub & Global Utilities
- Secure credential-based authentication with role-based JWT sessions, token-based password reset (`/forgot-password`), institutional officer account requests with supporting letter uploads (`/register-request`), password management (`/settings`), and Commission HQ contact directory (`/help`).
- Central **Service Hub** (`/`) with global notification bell, theme switcher, and context-aware collapsible sidebar.

### Module 1: Institution Profile, Campuses & Programmes (14 Pages)
- Executive KPIs (`Students Enrolled`, `Teaching Staff`, `Teaching Programmes`, `University Campuses`), editable Institution & Chief Executive/VC details, Vision/Mission/Objectives, History, Milestones, Affiliations, Niche, Schools, Departments, Sponsors, Organogram document repository, Chancellors, Vice-Chancellors, Programmes, and Campuses.

### Module 2: Help Desk & System Reference Codes
- **Help Desk:** Ticket submission with evidence attachments, open ticket tracking, and resolved ticket archive.
- **Reference Codes (9 Pages / 17+ Lookup Tables):** Accredited/Unaccredited Programmes, Domains, Campuses, Counties, Disabilities, Staff Ranks, Nationalities, Ethnicities, and 9 supplementary tables—all with search, pagination, and `Copy / CSV / Excel / PDF / Print` exports.

### Module 3: Data Submission & Analytics
- **Executive Dashboard:** 4 KPI cards linking to searchable archives + **9 interactive charts** (Teaching Staff by Domain, Staff by Rank, Staff by Disability, Enrollment by Gender, Year, Sponsorship, Sponsors, Campus Summary, and Programme Level).
- **Workflow & Bulk Engine:** Collection invitations with PDF letters, approval queue (approve/reject with reason/preview), 2-step amendment requests, and 11 dataset sub-modules (Students, Teaching/Non-Teaching Staff, Staff/Student Publications & Innovations, Graduation, Discipline, Resources, Appeals) powered by ExcelJS validation.

### Module 4: Programme & Institutional Accreditation
- **Programme Accreditation (9 Pages):** Guidelines PDF, document checklist, 320,000 fee schedule, multi-step wizard, drafts, submitted PDFs, re-submissions, proforma invoices & payment confirmation, **5-stage progress tracker (`20%`–`100%`)**, 3-tab pending actions, completed analytics, and dedicated accreditation help desk.
- **Institutional Accreditation (9 Pages + Feedback):** 10-tier fee schedule (`150,000`–`480,000`), drafts, re-submissions, annual reviews, payments, 5-stage tracker, technical reports, downloadable DOCX templates, and pending actions.

### Module 5: Quality Audit
- **Institutional (17 Criteria) & Programme (18 Criteria) Audits:** Automated fee calculation (`900,000` or `320,000` base + `1,000` per enrolled student), SAR submission wizards, internal approval queue, factual error correction workflows, corrective action roadmaps, and final audit reports.

---

## 4. Proposed System Upgrade Roadmap (Phase 2)

To elevate the platform from core operational readiness to full enterprise scale, we propose the following **Phase 2 Upgrades**:

| Workstream | Upgrade Scope | Business Impact |
| :--- | :--- | :--- |
| **1. Automated Comms** | Transactional Email (SMTP/SendGrid) & SMS alerts for approval requests, deadline reminders, and password resets | Reduces turnaround time on pending actions and approvals |
| **2. Payment Gateway** | Direct integration with mobile money / bank payment APIs for instant proforma invoice settlement | Eliminates manual receipt verification delays |
| **3. Security Hardening** | Two-Factor Authentication (2FA/TOTP), IP rate-limiting via Redis, and automated daily off-site PostgreSQL & S3 backups | Protects sensitive institutional & student records |
| **4. Reviewer Workspace** | Dedicated Commission Reviewer & Finance Officer queues for batch stage transitions, scoring rubrics, and bulk invoicing | Streamlines internal Commission operations |
| **5. CI/CD & Monitoring** | Automated GitHub Actions test pipeline (Playwright E2E + typecheck) and uptime/error observability | Guarantees zero-regression releases |

---

## 5. Technical Architecture & Infrastructure

- **Frontend & API:** Next.js 15 (App Router), TypeScript (strict), Tailwind CSS, TanStack Table v8, Recharts, React Hook Form + Zod.
- **Database & Cache:** PostgreSQL 16 + Prisma ORM (soft deletes, audit columns, composite indexes) + Redis 7 + BullMQ worker.
- **Storage & Proxy:** S3-compatible object storage (`rustfs`), Docker Compose orchestration, and Apache2 reverse proxy with Let's Encrypt SSL on `comission.kkdes.co.ke` (ports `443` & `52142`).

---

## 6. Proposed Implementation Timeline (Phase 2)

- **Week 1–2:** Production UAT on `comission.kkdes.co.ke`, stakeholder feedback collection, and automated backup setup.
- **Week 3–4:** Transactional email/SMS notifications and Reviewer/Finance Officer workflow enhancements.
- **Week 5–6:** Payment gateway integration, 2FA security hardening, and Playwright E2E regression sign-off.
- **Week 7:** Staff training, documentation handover, and Phase 2 Go-Live.

---

## 7. Next Steps

1. Confirm approval of the Phase 2 upgrade priorities and target go-live date.
2. Provide SMTP credentials and preferred payment gateway API documentation (if included in Phase 2).
3. Schedule a 30-minute UAT walkthrough of the live staging portal (`https://comission.kkdes.co.ke`) with key institutional and Commission stakeholders.

---

*Ready to copy directly into your email client. Please let us know if you would like to adjust the timeline, add budget figures, or tailor recipient names before sending.*
