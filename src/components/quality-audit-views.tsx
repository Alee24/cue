"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Button, Card, Input, Label, Modal, Textarea } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { CreditCard, FileText } from "lucide-react";
import jsPDF from "jspdf";
import { formatCurrency, formatDate } from "@/lib/utils";
import { toast } from "sonner";

export const INSTITUTIONAL_CRITERIA = [
  "1. Vision, Mission & Strategic Governance",
  "2. Legal Authority & Charter Compliance",
  "3. Organizational Structure & Management",
  "4. Academic Board / Senate Effectiveness",
  "5. Financial Sustainability & Resource Allocation",
  "6. Physical Infrastructure & Campus Safety",
  "7. Library & Information Services",
  "8. ICT Infrastructure & Digital Learning",
  "9. Academic Staff Adequacy & Qualifications",
  "10. Staff Development & Appraisal Systems",
  "11. Student Admissions & Progression",
  "12. Student Support & Welfare Services",
  "13. Curriculum Design & Periodic Review",
  "14. Assessment Integrity & Examination Security",
  "15. Research, Innovation & Knowledge Transfer",
  "16. Community Engagement & Industry Linkages",
  "17. Internal Quality Assurance (IQA) Mechanisms",
];

export const PROGRAMME_CRITERIA = [
  "1. Programme Rationale & Needs Assessment",
  "2. Alignment with National Qualifications Framework",
  "3. Programme Learning Outcomes",
  "4. Curriculum Structure & Credit Hours",
  "5. Course Outlines & Reading Lists",
  "6. Teaching & Learning Methodologies",
  "7. Practical, Laboratory & Studio Facilities",
  "8. Industrial Attachment / Practicum",
  "9. Assessment & Grading Rubrics",
  "10. External Examiner Moderation",
  "11. Academic Staff-to-Student Ratios",
  "12. Core Faculty Specializations",
  "13. Programme Library & Journal Holdings",
  "14. ICT & Specialized Software Access",
  "15. Student Academic Advising",
  "16. Progression, Retention & Graduation Rates",
  "17. Stakeholder & Alumni Feedback",
  "18. Continuous Programme Improvement Plan",
];

export function SarSubmissionWizard({ scope }: { scope: "INSTITUTIONAL" | "PROGRAMME" }) {
  const router = useRouter();
  const criteria = scope === "INSTITUTIONAL" ? INSTITUTIONAL_CRITERIA : PROGRAMME_CRITERIA;
  const baseFee = scope === "INSTITUTIONAL" ? 900000 : 320000;

  const [description, setDescription] = React.useState("");
  const [auditType, setAuditType] = React.useState(
    scope === "INSTITUTIONAL" ? "Comprehensive Institutional Audit" : "Programme Quality Audit"
  );
  const [plannedStartDate, setPlannedStartDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [plannedEndDate, setPlannedEndDate] = React.useState(new Date().toISOString().slice(0, 10));
  const [enrolledStudents, setEnrolledStudents] = React.useState(100);
  const [responses, setResponses] = React.useState<Record<string, string>>({});
  const [saving, setSaving] = React.useState(false);

  const totalFee = baseFee + enrolledStudents * 1000;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/quality-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope,
          description,
          auditType,
          plannedStartDate,
          plannedEndDate,
          enrolledStudents,
          criteriaResponses: responses,
        }),
      });
      if (res.ok) {
        toast.success("Self-Assessment Report (SAR) submitted.");
        router.push(`/quality-audit/${scope === "INSTITUTIONAL" ? "institution" : "programme"}/sar/submitted`);
      } else {
        toast.error("Failed to submit SAR.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalShell
      title={`New ${scope === "INSTITUTIONAL" ? "Institutional" : "Programme"} Quality Audit SAR`}
      subtitle={`${criteria.length} Quality Criteria & Fee Schedule`}
    >
      <div className="space-y-6">
        <Card className="p-6 space-y-3">
          <h2 className="text-base font-semibold">
            Fee Schedule &amp; {criteria.length} Quality Criteria
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Base Audit Fee: <strong>{formatCurrency(baseFee)}</strong> + <strong>1,000</strong> per enrolled student.
            Estimated Total: <strong className="text-sky-700 dark:text-sky-400">{formatCurrency(totalFee)}</strong>
          </p>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {criteria.map((c) => (
              <div key={c} className="rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800">
                {c}
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label>SAR Description *</Label>
                <Input value={description} onChange={(e) => setDescription(e.target.value)} required placeholder="e.g., 2026 Periodic Quality Audit SAR" />
              </div>
              <div>
                <Label>Audit Type *</Label>
                <Input value={auditType} onChange={(e) => setAuditType(e.target.value)} required />
              </div>
              <div>
                <Label>Enrolled Students *</Label>
                <Input type="number" min={0} value={enrolledStudents} onChange={(e) => setEnrolledStudents(Number(e.target.value))} required />
              </div>
              <div>
                <Label>Planned Start Date *</Label>
                <Input type="date" value={plannedStartDate} onChange={(e) => setPlannedStartDate(e.target.value)} required />
              </div>
              <div>
                <Label>Planned End Date *</Label>
                <Input type="date" value={plannedEndDate} onChange={(e) => setPlannedEndDate(e.target.value)} required />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h3 className="text-sm font-semibold">Self-Assessment Criteria Notes (Optional Summary)</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {criteria.slice(0, 4).map((c) => (
                  <div key={c}>
                    <Label>{c}</Label>
                    <Textarea
                      rows={2}
                      value={responses[c] ?? ""}
                      onChange={(e) => setResponses((prev) => ({ ...prev, [c]: e.target.value }))}
                      placeholder="Compliance summary..."
                    />
                  </div>
                ))}
              </div>
            </div>

            <Button type="submit" loading={saving}>Submit SAR</Button>
          </form>
        </Card>
      </div>
    </PortalShell>
  );
}

export function SarTablePage({
  scope,
  mode,
  title,
}: {
  scope: "INSTITUTIONAL" | "PROGRAMME";
  mode: "SUBMITTED" | "RESUBMIT";
  title: string;
}) {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  const load = React.useCallback(async () => {
    const res = await fetch(`/api/quality-audit?scope=${scope}`);
    if (res.ok) {
      const json = (await res.json()) as { items: Record<string, unknown>[] };
      const all = json.items ?? [];
      setItems(
        mode === "RESUBMIT"
          ? all.filter((i) => i.status === "RESUBMIT")
          : all.filter((i) => i.status !== "RESUBMIT")
      );
    }
  }, [scope, mode]);

  React.useEffect(() => {
    load();
  }, [load]);

  const confirmPay = async (id: string) => {
    const res = await fetch("/api/quality-audit", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action: "PAY" }),
    });
    if (res.ok) {
      toast.success("Audit payment confirmed.");
      await load();
    }
  };

  const downloadSarDoc = (row: Record<string, unknown>) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("COMMISSION PORTAL — SELF-ASSESSMENT REPORT", 14, 20);
    doc.setFontSize(11);
    doc.text(`SAR No: ${String(row.sarNo)}`, 14, 34);
    doc.text(`Engagement No: ${String(row.engagementNo)}`, 14, 42);
    doc.text(`Description: ${String(row.description)}`, 14, 50);
    doc.text(`Total Fee: ${formatCurrency(Number(row.totalFee ?? 0))}`, 14, 58);
    doc.save(`${String(row.sarNo)}.pdf`);
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "sarNo", header: "SAR No.", accessorKey: "sarNo" },
    { id: "engagementNo", header: "Engagement No.", accessorKey: "engagementNo" },
    { id: "description", header: "Description", accessorKey: "description" },
    { id: "auditType", header: "Audit Type", accessorKey: "auditType" },
    { id: "plannedStartDate", header: "Planned Start", accessorFn: (r) => formatDate(String(r.plannedStartDate)) },
    { id: "plannedEndDate", header: "Planned End", accessorFn: (r) => formatDate(String(r.plannedEndDate)) },
    {
      id: "paymentStatus",
      header: "Payment",
      cell: ({ row }) => (
        <Badge variant={row.original.paymentStatus === "PAID" ? "success" : "warning"}>
          {String(row.original.paymentStatus)}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "SAR Documents & Payment",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="outline" onClick={() => downloadSarDoc(row.original)}>
            <FileText className="h-3.5 w-3.5" /> SAR PDF
          </Button>
          {row.original.paymentStatus !== "PAID" && (
            <Button size="sm" onClick={() => confirmPay(String(row.original.id))}>
              <CreditCard className="h-3.5 w-3.5" /> Pay
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <PortalShell title={title} subtitle="Quality Audit Self-Assessment Reports">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title={title} />
      </Card>
    </PortalShell>
  );
}

export function FactualErrorsPage({
  scope,
  title,
  showSubmittedOnly,
}: {
  scope: "INSTITUTIONAL" | "PROGRAMME";
  title: string;
  showSubmittedOnly?: boolean;
}) {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);
  const [activeAudit, setActiveAudit] = React.useState<Record<string, unknown> | null>(null);
  const [notes, setNotes] = React.useState("");

  const load = React.useCallback(async () => {
    const res = await fetch(`/api/quality-audit?scope=${scope}`);
    if (res.ok) {
      const json = (await res.json()) as { items: Record<string, unknown>[] };
      const list = json.items ?? [];
      setItems(
        showSubmittedOnly
          ? list.filter((i) => i.factualErrors != null)
          : list
      );
    }
  }, [scope, showSubmittedOnly]);

  React.useEffect(() => {
    load();
  }, [load]);

  const submitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAudit) return;
    const res = await fetch("/api/quality-audit", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: activeAudit.id,
        action: "FACTUAL_ERROR_RESPONSE",
        factualErrors: { notes, submittedAt: new Date().toISOString() },
      }),
    });
    if (res.ok) {
      toast.success("Factual error correction submitted.");
      setActiveAudit(null);
      setNotes("");
      await load();
    }
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "sarNo", header: "SAR No.", accessorKey: "sarNo" },
    { id: "engagementNo", header: "Engagement No.", accessorKey: "engagementNo" },
    { id: "description", header: "Description", accessorKey: "description" },
    { id: "status", header: "Status", cell: ({ row }) => <Badge variant="info">{String(row.original.status)}</Badge> },
    {
      id: "actions",
      header: "Action",
      cell: ({ row }) => (
        <Button size="sm" variant="outline" onClick={() => setActiveAudit(row.original)}>
          Respond to Factual Errors
        </Button>
      ),
    },
  ];

  return (
    <PortalShell title={title} subtitle="Review and respond to draft audit factual error findings">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title={title} />
      </Card>
      <Modal open={Boolean(activeAudit)} onClose={() => setActiveAudit(null)} title="Correction of Factual Errors">
        <form onSubmit={submitCorrection} className="space-y-4">
          <div>
            <Label>Factual Error Corrections / Clarifications *</Label>
            <Textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} required />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setActiveAudit(null)}>Cancel</Button>
            <Button type="submit">Submit Corrections</Button>
          </div>
        </form>
      </Modal>
    </PortalShell>
  );
}

export function RoadmapPage({
  scope,
  title,
  mode,
}: {
  scope: "INSTITUTIONAL" | "PROGRAMME";
  title: string;
  mode: "OPEN" | "SUBMITTED";
}) {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);
  const [activeAudit, setActiveAudit] = React.useState<Record<string, unknown> | null>(null);
  const [actionPlan, setActionPlan] = React.useState("");

  const load = React.useCallback(async () => {
    const res = await fetch(`/api/quality-audit?scope=${scope}`);
    if (res.ok) {
      const json = (await res.json()) as { items: Record<string, unknown>[] };
      const list = json.items ?? [];
      setItems(
        mode === "SUBMITTED"
          ? list.filter((i) => i.roadmapResponses != null || i.status === "COMPLETED")
          : list.filter((i) => i.status !== "COMPLETED")
      );
    }
  }, [scope, mode]);

  React.useEffect(() => {
    load();
  }, [load]);

  const submitRoadmap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAudit) return;
    const res = await fetch("/api/quality-audit", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: activeAudit.id,
        action: "ROADMAP_RESPONSE",
        roadmapResponses: { actionPlan, submittedAt: new Date().toISOString() },
      }),
    });
    if (res.ok) {
      toast.success("Corrective Action Roadmap submitted.");
      setActiveAudit(null);
      setActionPlan("");
      await load();
    }
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "sarNo", header: "SAR No.", accessorKey: "sarNo" },
    { id: "engagementNo", header: "Engagement No.", accessorKey: "engagementNo" },
    { id: "description", header: "Description", accessorKey: "description" },
    { id: "status", header: "Status", cell: ({ row }) => <Badge variant="warning">{String(row.original.status)}</Badge> },
    {
      id: "actions",
      header: "Action",
      cell: ({ row }) =>
        mode === "OPEN" ? (
          <Button size="sm" onClick={() => setActiveAudit(row.original)}>
            Respond to Audit Questions
          </Button>
        ) : (
          <Badge variant="success">Submitted</Badge>
        ),
    },
  ];

  return (
    <PortalShell title={title} subtitle="Corrective action plans & audit follow-up">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title={title} />
      </Card>
      <Modal open={Boolean(activeAudit)} onClose={() => setActiveAudit(null)} title="Respond to Audit Questions">
        <form onSubmit={submitRoadmap} className="space-y-4">
          <div>
            <Label>Corrective Action Plan &amp; Timeline *</Label>
            <Textarea rows={4} value={actionPlan} onChange={(e) => setActionPlan(e.target.value)} required />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setActiveAudit(null)}>Cancel</Button>
            <Button type="submit">Submit Roadmap</Button>
          </div>
        </form>
      </Modal>
    </PortalShell>
  );
}
