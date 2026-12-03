"use client";

import * as React from "react";
import { PortalShell, KpiCard } from "@/components/portal-shell";
import { Card } from "@/components/ui/primitives";
import { Award, GraduationCap, MapPin, UserCheck, XCircle } from "lucide-react";
import Link from "next/link";

export default function AccreditationDashboardPage() {
  const [kpis, setKpis] = React.useState({
    accreditedProgrammes: 0,
    teachingStaff: 0,
    campuses: 0,
    terminatedProgrammes: 0,
  });

  React.useEffect(() => {
    fetch("/api/accreditation")
      .then((r) => r.json())
      .then((d: { kpis?: typeof kpis }) => d.kpis && setKpis(d.kpis));
  }, []);

  return (
    <PortalShell title="Accreditation Dashboard" subtitle="Programme & Institutional Accreditation Management">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Accredited Programmes" value={kpis.accreditedProgrammes} href="/accreditation/programme/completed" icon={<Award className="h-5 w-5" />} />
          <KpiCard label="Teaching Staff" value={kpis.teachingStaff} href="/data-submission/teaching-staff" icon={<UserCheck className="h-5 w-5" />} />
          <KpiCard label="Campuses" value={kpis.campuses} href="/campuses" icon={<MapPin className="h-5 w-5" />} />
          <KpiCard label="Terminated Programmes" value={kpis.terminatedProgrammes} href="/programmes" icon={<XCircle className="h-5 w-5 text-red-500" />} />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="p-6 space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-sky-600" />
              Programme Accreditation
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Apply for new academic programme accreditation, track 5-stage peer review, and manage proforma invoices.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link href="/accreditation/programme/apply" className="rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-sky-800">
                New Programme Application
              </Link>
              <Link href="/accreditation/programme/status" className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                5-Stage Status Tracker
              </Link>
            </div>
          </Card>

          <Card className="p-6 space-y-3">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Award className="h-5 w-5 text-emerald-600" />
              Institutional Accreditation
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Submit institutional charter applications, annual reviews, technical reports, and revisit requests.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link href="/accreditation/institution/apply" className="rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-800">
                New Institutional Application
              </Link>
              <Link href="/accreditation/institution/status" className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                5-Stage Status Tracker
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </PortalShell>
  );
}
