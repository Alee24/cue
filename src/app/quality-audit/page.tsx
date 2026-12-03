"use client";

import * as React from "react";
import Link from "next/link";
import { PortalShell, KpiCard } from "@/components/portal-shell";
import { Card } from "@/components/ui/primitives";
import { Award, ClipboardCheck, MapPin, UserCheck, XCircle } from "lucide-react";

export default function QualityAuditDashboardPage() {
  const [kpis, setKpis] = React.useState({
    accreditedProgrammes: 0,
    teachingStaff: 0,
    campuses: 0,
    terminatedProgrammes: 0,
  });

  React.useEffect(() => {
    fetch("/api/quality-audit")
      .then((r) => r.json())
      .then((d: { kpis?: typeof kpis }) => d.kpis && setKpis(d.kpis));
  }, []);

  return (
    <PortalShell title="Quality Audit Dashboard" subtitle="Institutional & Programme Self-Assessment & Corrective Roadmaps">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Accredited Programmes" value={kpis.accreditedProgrammes} icon={<Award className="h-5 w-5" />} />
          <KpiCard label="Teaching Staff" value={kpis.teachingStaff} icon={<UserCheck className="h-5 w-5" />} />
          <KpiCard label="Campuses" value={kpis.campuses} icon={<MapPin className="h-5 w-5" />} />
          <KpiCard label="Terminated Programmes" value={kpis.terminatedProgrammes} icon={<XCircle className="h-5 w-5 text-red-500" />} />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="p-6 space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-amber-600" />
              Institutional Quality Audit (17 Criteria)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Submit Institutional SARs, respond to factual errors, and manage corrective action roadmaps.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link href="/quality-audit/institution/sar/new" className="rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-amber-700">
                New Institutional SAR
              </Link>
              <Link href="/quality-audit/institution/sar/submitted" className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                Submitted SARs
              </Link>
            </div>
          </Card>

          <Card className="p-6 space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-sky-600" />
              Programme Quality Audit (18 Criteria)
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Submit Programme SARs, address factual error findings, and track completed audit reports.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link href="/quality-audit/programme/sar/new" className="rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-800">
                New Programme SAR
              </Link>
              <Link href="/quality-audit/completed" className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                Completed Audits
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </PortalShell>
  );
}
