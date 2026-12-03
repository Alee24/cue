"use client";

import * as React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { PortalShell, KpiCard } from "@/components/portal-shell";
import { Badge, Button, Card, Skeleton } from "@/components/ui/primitives";
import { DataTable } from "@/components/data-table";
import { ColumnDef } from "@tanstack/react-table";
import {
  Award,
  Bell,
  Building2,
  Check,
  ClipboardCheck,
  CreditCard,
  FileSpreadsheet,
  FileText,
  GraduationCap,
  LifeBuoy,
  Palette,
  Send,
  Shield,
  ToggleLeft,
  UserCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { toast } from "sonner";
import jsPDF from "jspdf";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type RoleDashData = Record<string, unknown> & {
  role: string;
  kpis: Record<string, number>;
};

export default function RoleDashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = React.useState<RoleDashData | null>(null);
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard/role");
      if (res.ok) {
        const json = (await res.json()) as RoleDashData;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (session?.user) load();
  }, [session?.user, load]);

  const role = (session?.user as { role?: string } | undefined)?.role ?? data?.role;

  const approveBatch = async (id: string, action: "APPROVE" | "REJECT") => {
    const res = await fetch("/api/data-submission/approvals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action, reason: action === "REJECT" ? "Returned by VC/Approver" : undefined }),
    });
    if (res.ok) {
      toast.success(`Batch ${action.toLowerCase()}d.`);
      await load();
    } else {
      toast.error("Unable to update batch status.");
    }
  };

  const confirmFinancePayment = async (row: Record<string, unknown>) => {
    const scope = String(row.scope);
    const id = String(row.id);
    const url = scope === "audit" ? "/api/quality-audit" : "/api/accreditation";
    const body = scope === "audit" ? { id, action: "PAY" } : { scope, id, action: "PAY" };
    const res = await fetch(url, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      toast.success(`Payment confirmed for ${String(row.reference)}.`);
      await load();
    }
  };

  const downloadInvoicePdf = (row: Record<string, unknown>) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("COMMISSION PORTAL — PROFORMA INVOICE", 14, 20);
    doc.setFontSize(11);
    doc.text(`Institution: ${String(row.institutionName)} (${String(row.institutionCode)})`, 14, 34);
    doc.text(`Reference: ${String(row.reference)}`, 14, 42);
    doc.text(`Module: ${String(row.module)}`, 14, 50);
    doc.text(`Description: ${String(row.description)}`, 14, 58);
    doc.text(`Amount: ${formatCurrency(Number(row.amount ?? 0))}`, 14, 66);
    doc.text(`Status: ${String(row.paymentStatus)}`, 14, 74);
    doc.save(`${String(row.reference)}-invoice.pdf`);
  };

  if (loading || !data) {
    return (
      <PortalShell title="Dashboard" subtitle="Loading your role workspace...">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      </PortalShell>
    );
  }

  // 1. INSTITUTION_APPROVER (VC / Registrar)
  if (role === "INSTITUTION_APPROVER") {
    const pendingBatches = (data.pendingBatches as Record<string, unknown>[]) ?? [];
    const notifications = (data.notifications as Record<string, unknown>[]) ?? [];
    const invitations = (data.invitations as Record<string, unknown>[]) ?? [];
    const pendingBills = (data.pendingBills as Record<string, unknown>[]) ?? [];

    const billCols: ColumnDef<Record<string, unknown>>[] = [
      { id: "type", header: "Category", accessorKey: "type" },
      { id: "reference", header: "Reference", accessorKey: "reference" },
      { id: "description", header: "Description", accessorKey: "description" },
      { id: "amount", header: "Amount Due", accessorFn: (r) => formatCurrency(Number(r.amount ?? 0)) },
      { id: "status", header: "Status", cell: ({ row }) => <Badge variant="warning">{String(row.original.status)}</Badge> },
      {
        id: "actions",
        header: "View",
        cell: ({ row }) => (
          <Link href={String(row.original.href)} className="text-xs font-semibold text-sky-600 hover:underline">
            Open Billing
          </Link>
        ),
      },
    ];

    return (
      <PortalShell title="VC / Institutional Approver Dashboard" subtitle="Pending Approvals, Commission Communications & Institutional Bills">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Pending Approvals" value={data.kpis.pendingApprovals ?? 0} href="/data-submission/approvals" icon={<ClipboardCheck className="h-5 w-5" />} />
            <KpiCard label="Commission Comms" value={data.kpis.communications ?? 0} href="/data-submission/invitations" icon={<Bell className="h-5 w-5" />} />
            <KpiCard label="Pending Bills" value={data.kpis.pendingBillsCount ?? 0} href="/accreditation/programme/payments" icon={<Wallet className="h-5 w-5" />} />
            <KpiCard label="Total Amount Due" value={formatCurrency(data.kpis.totalAmountDue ?? 0)} icon={<CreditCard className="h-5 w-5 text-amber-600" />} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold">Pending Data &amp; Audit Approvals</h2>
                <Link href="/data-submission/approvals" className="text-xs font-medium text-sky-600 hover:underline">View All</Link>
              </div>
              {pendingBatches.length === 0 ? (
                <p className="text-sm text-slate-500">No data batches awaiting your approval.</p>
              ) : (
                <div className="space-y-3">
                  {pendingBatches.map((b) => (
                    <div key={String(b.id)} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                      <div>
                        <div className="text-sm font-semibold">{String(b.datasetType)} — {String(b.fileName)}</div>
                        <div className="text-xs text-slate-500">{String(b.rowCount)} rows • Sent {formatDate(String(b.sentOn))}</div>
                      </div>
                      <div className="flex gap-1.5">
                        <Button size="sm" onClick={() => approveBatch(String(b.id), "APPROVE")}><Check className="h-3.5 w-3.5" /> Approve</Button>
                        <Button size="sm" variant="danger" onClick={() => approveBatch(String(b.id), "REJECT")}><X className="h-3.5 w-3.5" /> Reject</Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-6 space-y-4">
              <h2 className="text-base font-semibold">Official Commission Communication</h2>
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {invitations.map((inv) => (
                  <div key={String(inv.id)} className="rounded-lg border border-sky-200 bg-sky-50/50 p-3 dark:border-sky-900 dark:bg-sky-950/30">
                    <div className="text-xs font-bold text-sky-700 dark:text-sky-400">Notice {String(inv.noticeNo)}</div>
                    <div className="text-sm font-medium">{String(inv.description)}</div>
                    <div className="text-xs text-slate-500">Deadline: {formatDate(String(inv.endDate))}</div>
                  </div>
                ))}
                {notifications.map((n) => (
                  <div key={String(n.id)} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <div className="text-sm font-semibold">{String(n.title)}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-400">{String(n.message)}</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <h2 className="text-base font-semibold mb-4">Pending Institutional Bills &amp; Invoices</h2>
            <DataTable data={pendingBills} columns={billCols} title="Pending Institutional Bills" />
          </Card>
        </div>
      </PortalShell>
    );
  }

  // 2. FINANCE_OFFICER
  if (role === "FINANCE_OFFICER") {
    const items = (data.items as Record<string, unknown>[]) ?? [];
    const cols: ColumnDef<Record<string, unknown>>[] = [
      { id: "institutionName", header: "University", accessorFn: (r) => `${r.institutionName} (${r.institutionCode})` },
      { id: "module", header: "Module", accessorKey: "module" },
      { id: "reference", header: "Reference No", accessorKey: "reference" },
      { id: "description", header: "Programme / Item", accessorKey: "description" },
      { id: "amount", header: "Fee Amount", accessorFn: (r) => formatCurrency(Number(r.amount ?? 0)) },
      {
        id: "paymentStatus",
        header: "Payment Status",
        cell: ({ row }) => (
          <Badge variant={row.original.paymentStatus === "PAID" ? "success" : "warning"}>
            {String(row.original.paymentStatus)}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1.5">
            <Button size="sm" variant="outline" onClick={() => downloadInvoicePdf(row.original)}>
              <FileText className="h-3.5 w-3.5" /> Proforma
            </Button>
            {row.original.paymentStatus !== "PAID" && (
              <Button size="sm" onClick={() => confirmFinancePayment(row.original)}>
                <CreditCard className="h-3.5 w-3.5" /> Confirm Paid
              </Button>
            )}
          </div>
        ),
      },
    ];

    return (
      <PortalShell title="Finance Officer Dashboard" subtitle="Institutional Accreditation & Quality Audit Payment Ledger">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Total Invoices" value={data.kpis.totalInvoices ?? 0} icon={<FileText className="h-5 w-5" />} />
            <KpiCard label="Paid Invoices" value={data.kpis.paidCount ?? 0} icon={<Check className="h-5 w-5 text-emerald-600" />} />
            <KpiCard label="Total Collected" value={formatCurrency(data.kpis.totalCollected ?? 0)} icon={<Wallet className="h-5 w-5 text-emerald-600" />} />
            <KpiCard label="Pending Receivables" value={formatCurrency(data.kpis.totalPending ?? 0)} icon={<CreditCard className="h-5 w-5 text-amber-600" />} />
          </div>

          <Card className="p-6">
            <h2 className="text-base font-semibold mb-4">All Programme, Institutional &amp; Quality Audit Payments</h2>
            <DataTable data={items} columns={cols} title="Commission Payment Ledger" />
          </Card>
        </div>
      </PortalShell>
    );
  }

  // 3. COMMISSION_REVIEWER
  if (role === "COMMISSION_REVIEWER") {
    const progApps = (data.progApps as Record<string, unknown>[]) ?? [];
    const audits = (data.audits as Record<string, unknown>[]) ?? [];
    const cols: ColumnDef<Record<string, unknown>>[] = [
      { id: "accreditationNo", header: "Accreditation No", accessorKey: "accreditationNo" },
      { id: "institution", header: "University", accessorFn: (r) => (r.institution as { name?: string })?.name ?? "" },
      { id: "programmeName", header: "Programme", accessorKey: "programmeName" },
      { id: "level", header: "Level", accessorKey: "level" },
      { id: "stage", header: "Stage", cell: ({ row }) => <Badge variant="info">{String(row.original.stage)}</Badge> },
    ];

    return (
      <PortalShell title="Commission Reviewer Dashboard" subtitle="Accreditation Peer Reviews, Resource Verification & Quality Audits">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard label="Programme Reviews" value={data.kpis.programmeReviews ?? 0} href="/accreditation/programme/status" icon={<GraduationCap className="h-5 w-5" />} />
            <KpiCard label="Institutional Reviews" value={data.kpis.institutionalReviews ?? 0} href="/accreditation/institution/status" icon={<Award className="h-5 w-5" />} />
            <KpiCard label="Active Quality Audits" value={data.kpis.activeAudits ?? 0} href="/quality-audit/institution/sar/submitted" icon={<ClipboardCheck className="h-5 w-5" />} />
            <KpiCard label="Open Support Tickets" value={data.kpis.openTickets ?? 0} href="/helpdesk/submitted" icon={<LifeBuoy className="h-5 w-5" />} />
          </div>

          <Card className="p-6">
            <h2 className="text-base font-semibold mb-4">Programme Accreditation Queue ({progApps.length}) • Active Audits ({audits.length})</h2>
            <DataTable data={progApps} columns={cols} title="Programme Review Queue" />
          </Card>
        </div>
      </PortalShell>
    );
  }

  // 4. SYSTEM_ADMIN
  if (role === "SYSTEM_ADMIN") {
    const universities = (data.universities as Record<string, unknown>[]) ?? [];
    const uniCols: ColumnDef<Record<string, unknown>>[] = [
      { id: "code", header: "Code", accessorKey: "code" },
      { id: "name", header: "University Name", accessorKey: "name" },
      { id: "authorityStatus", header: "Authority Status", accessorKey: "authorityStatus" },
      { id: "students", header: "Total Students", accessorKey: "students" },
      { id: "staff", header: "Total Staff", accessorKey: "staff" },
      { id: "programmes", header: "Programmes", accessorKey: "programmes" },
      { id: "campuses", header: "Campuses", accessorKey: "campuses" },
    ];

    return (
      <PortalShell title="System Administrator Control Center" subtitle="System-wide analytics, university registries, branding, submissions & communications">
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <KpiCard label="Total Universities" value={data.kpis.totalUniversities ?? 0} icon={<Building2 className="h-5 w-5" />} />
            <KpiCard label="Total Students" value={data.kpis.totalStudents ?? 0} icon={<Users className="h-5 w-5" />} />
            <KpiCard label="Total Staff" value={data.kpis.totalStaff ?? 0} icon={<UserCheck className="h-5 w-5" />} />
            <KpiCard label="Total Programmes" value={data.kpis.totalProgrammes ?? 0} icon={<GraduationCap className="h-5 w-5" />} />
            <KpiCard label="Pending Requests" value={data.kpis.pendingRequests ?? 0} href="/admin/users" icon={<Shield className="h-5 w-5 text-amber-600" />} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/admin/settings">
              <Card className="p-4 hover:border-sky-400 transition-colors flex items-center gap-3">
                <Palette className="h-6 w-6 text-sky-600" />
                <div>
                  <div className="text-sm font-semibold">System Icon &amp; Theme</div>
                  <div className="text-xs text-slate-500">Set icon, colors &amp; theme</div>
                </div>
              </Card>
            </Link>
            <Link href="/admin/submissions">
              <Card className="p-4 hover:border-sky-400 transition-colors flex items-center gap-3">
                <ToggleLeft className="h-6 w-6 text-emerald-600" />
                <div>
                  <div className="text-sm font-semibold">Allow / Deny Submissions</div>
                  <div className="text-xs text-slate-500">Control data collection windows</div>
                </div>
              </Card>
            </Link>
            <Link href="/admin/communications">
              <Card className="p-4 hover:border-sky-400 transition-colors flex items-center gap-3">
                <Send className="h-6 w-6 text-amber-600" />
                <div>
                  <div className="text-sm font-semibold">Send Communication</div>
                  <div className="text-xs text-slate-500">Broadcast to universities/roles</div>
                </div>
              </Card>
            </Link>
            <Link href="/admin/users">
              <Card className="p-4 hover:border-sky-400 transition-colors flex items-center gap-3">
                <Shield className="h-6 w-6 text-indigo-600" />
                <div>
                  <div className="text-sm font-semibold">Users &amp; Approvals</div>
                  <div className="text-xs text-slate-500">Manage accounts &amp; audit logs</div>
                </div>
              </Card>
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card className="p-6">
              <h2 className="text-base font-semibold mb-4">Students per University</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={universities}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="students" fill="#16a34a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
            <Card className="p-6">
              <h2 className="text-base font-semibold mb-4">University Registry Breakdown</h2>
              <DataTable data={universities} columns={uniCols} title="Universities Overview" />
            </Card>
          </div>
        </div>
      </PortalShell>
    );
  }

  // 5. DATA_OFFICER (Default Institutional Data Entry Workspace)
  const invitations = (data.invitations as Record<string, unknown>[]) ?? [];
  const batches = (data.batches as Record<string, unknown>[]) ?? [];
  const allowDataSubmission = Boolean(data.allowDataSubmission ?? true);

  const batchCols: ColumnDef<Record<string, unknown>>[] = [
    { id: "datasetType", header: "Dataset", accessorKey: "datasetType" },
    { id: "fileName", header: "File", accessorKey: "fileName" },
    { id: "rowCount", header: "Rows", accessorKey: "rowCount" },
    { id: "status", header: "Status", cell: ({ row }) => <Badge variant={row.original.status === "APPROVED" ? "success" : "warning"}>{String(row.original.status)}</Badge> },
  ];

  return (
    <PortalShell title="Data Officer Workspace" subtitle="Institutional Data Entry, Bulk Excel Submissions, Accreditation & Audit Drafting">
      <div className="space-y-6">
        <div
          className={`rounded-xl border px-4 py-3 text-sm font-medium flex items-center justify-between ${
            allowDataSubmission
              ? "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
              : "border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
          }`}
        >
          <span>
            Data Submission Window:{" "}
            <strong>{allowDataSubmission ? "OPEN — You may upload and submit datasets." : "CLOSED by System Administrator."}</strong>
          </span>
          <Link href="/data-submission/invitations" className="text-xs underline">
            View Invitations ({invitations.length})
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Students Enrolled" value={data.kpis.studentsCount ?? 0} href="/data-submission/students" icon={<Users className="h-5 w-5" />} />
          <KpiCard label="Teaching Staff" value={data.kpis.staffCount ?? 0} href="/data-submission/teaching-staff" icon={<UserCheck className="h-5 w-5" />} />
          <KpiCard label="Draft Accreditations" value={data.kpis.draftAccreditations ?? 0} href="/accreditation/programme/drafts" icon={<Award className="h-5 w-5" />} />
          <KpiCard label="Open Help Tickets" value={data.kpis.openTickets ?? 0} href="/helpdesk/submitted" icon={<LifeBuoy className="h-5 w-5" />} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/data-submission/students">
            <Card className="p-5 hover:border-sky-400 transition-colors flex items-center gap-3">
              <FileSpreadsheet className="h-6 w-6 text-sky-600" />
              <div>
                <div className="font-semibold text-sm">Upload Student &amp; Staff Data</div>
                <div className="text-xs text-slate-500">11 Excel templates with row validation</div>
              </div>
            </Card>
          </Link>
          <Link href="/accreditation/programme/apply">
            <Card className="p-5 hover:border-sky-400 transition-colors flex items-center gap-3">
              <Award className="h-6 w-6 text-emerald-600" />
              <div>
                <div className="font-semibold text-sm">Apply Programme Accreditation</div>
                <div className="text-xs text-slate-500">Submit curriculum &amp; resource checklist</div>
              </div>
            </Card>
          </Link>
          <Link href="/quality-audit/institution/sar/new">
            <Card className="p-5 hover:border-sky-400 transition-colors flex items-center gap-3">
              <ClipboardCheck className="h-6 w-6 text-amber-600" />
              <div>
                <div className="font-semibold text-sm">Submit Quality Audit SAR</div>
                <div className="text-xs text-slate-500">17 Institutional / 18 Programme criteria</div>
              </div>
            </Card>
          </Link>
        </div>

        <Card className="p-6">
          <h2 className="text-base font-semibold mb-4">Your Recent Data Batches</h2>
          <DataTable data={batches} columns={batchCols} title="Recent Data Batches" />
        </Card>
      </div>
    </PortalShell>
  );
}
