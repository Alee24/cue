import Link from "next/link";
import { PortalShell } from "@/components/portal-shell";
import { Card } from "@/components/ui/primitives";
import {
  Award,
  Building2,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  LifeBuoy,
  ArrowRight,
} from "lucide-react";

const MODULES = [
  {
    title: "Data Submission",
    description:
      "Manage institutional data collection invitations, upload validated Excel datasets, track approvals, and explore 9 interactive analytics charts.",
    href: "/data-submission",
    icon: FileSpreadsheet,
    accent: "text-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-400",
  },
  {
    title: "Accreditation",
    description:
      "Submit programme and institutional accreditation applications, track 5-stage review progress, manage proforma invoices, and resolve pending actions.",
    href: "/accreditation",
    icon: Award,
    accent: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400",
  },
  {
    title: "Quality Audit",
    description:
      "Complete 17-point institutional and 18-point programme Self-Assessment Reports (SAR), address factual errors, and submit corrective action roadmaps.",
    href: "/quality-audit",
    icon: ClipboardCheck,
    accent: "text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400",
  },
];

const QUICK_LINKS = [
  { label: "Institution Profile", href: "/profile/general", icon: Building2 },
  { label: "System Reference Codes", href: "/codes/programmes", icon: Database },
  { label: "Help Desk & Support", href: "/helpdesk/new", icon: LifeBuoy },
];

export default function ServiceHubPage() {
  return (
    <PortalShell
      title="Service Hub"
      subtitle="Commission Portal — Unified Higher Education Regulatory Workspace"
    >
      <div className="space-y-8">
        <div className="grid gap-6 md:grid-cols-3">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <Link key={m.href} href={m.href} className="group">
                <Card className="h-full p-6 transition-all hover:border-sky-500 hover:shadow-md flex flex-col justify-between">
                  <div>
                    <div
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-xl ${m.accent}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400">
                      {m.title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {m.description}
                    </p>
                  </div>
                  <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-700 dark:text-sky-400">
                    Open Module <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
            Institutional Utilities
          </h3>
          <div className="grid gap-4 sm:grid-cols-3">
            {QUICK_LINKS.map((q) => {
              const Icon = q.icon;
              return (
                <Link key={q.href} href={q.href}>
                  <Card className="p-4 flex items-center gap-3 hover:border-sky-400 transition-colors">
                    <Icon className="h-5 w-5 text-sky-600 dark:text-sky-400" />
                    <span className="text-sm font-medium">{q.label}</span>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </PortalShell>
  );
}
