"use client";

import * as React from "react";
import { PortalShell, KpiCard } from "@/components/portal-shell";
import { Card, Skeleton } from "@/components/ui/primitives";
import { GraduationCap, MapPin, UserCheck, Users } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

const COLORS = ["#0284c7", "#10b981", "#f59e0b", "#6366f1", "#ec4899", "#14b8a6"];

interface ChartPoint {
  name: string;
  value: number;
}

interface DashboardResponse {
  kpis: {
    studentsEnrolled: number;
    teachingStaff: number;
    allProgrammes: number;
    campuses: number;
  };
  charts: {
    staffByDomain: ChartPoint[];
    staffByRank: ChartPoint[];
    staffByDisability: ChartPoint[];
    studentsByGender: ChartPoint[];
    enrollmentByYear: ChartPoint[];
    enrollmentBySponsorship: ChartPoint[];
    enrollmentBySponsors: ChartPoint[];
    enrollmentSummary: ChartPoint[];
    studentsByLevel: ChartPoint[];
  };
}

export default function DataSubmissionDashboardPage() {
  const [data, setData] = React.useState<DashboardResponse | null>(null);

  React.useEffect(() => {
    fetch("/api/data-submission/dashboard")
      .then((r) => r.json())
      .then((d: DashboardResponse) => setData(d));
  }, []);

  const renderBarCard = (title: string, items: ChartPoint[], color = "#0284c7") => (
    <Card className="p-5">
      <h3 className="text-sm font-semibold mb-4">{title}</h3>
      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={items}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );

  const renderPieCard = (title: string, items: ChartPoint[]) => (
    <Card className="p-5">
      <h3 className="text-sm font-semibold mb-4">{title}</h3>
      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={items} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} label>
              {items.map((_, idx) => (
                <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );

  return (
    <PortalShell title="Data Submission Dashboard" subtitle="Institutional data analytics, KPIs & submission overview">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Students Enrolled" value={data?.kpis.studentsEnrolled ?? 0} href="/data-submission/students/archive" icon={<Users className="h-5 w-5" />} />
          <KpiCard label="Teaching Staff" value={data?.kpis.teachingStaff ?? 0} href="/data-submission/teaching-staff/archive" icon={<UserCheck className="h-5 w-5" />} />
          <KpiCard label="All Programmes" value={data?.kpis.allProgrammes ?? 0} href="/programmes" icon={<GraduationCap className="h-5 w-5" />} />
          <KpiCard label="Campuses" value={data?.kpis.campuses ?? 0} href="/campuses" icon={<MapPin className="h-5 w-5" />} />
        </div>

        {!data ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} className="h-72 w-full" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {renderBarCard("1. Teaching Staff by Domain", data.charts.staffByDomain, "#0284c7")}
            {renderBarCard("2. Staff by Rank", data.charts.staffByRank, "#10b981")}
            {renderPieCard("3. Staff by Disability", data.charts.staffByDisability)}
            {renderPieCard("4. Student Enrollment by Gender", data.charts.studentsByGender)}
            <Card className="p-5">
              <h3 className="text-sm font-semibold mb-4">5. Enrollment by Year</h3>
              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.charts.enrollmentByYear}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
            {renderBarCard("6. Enrollment by Sponsorship", data.charts.enrollmentBySponsorship, "#f59e0b")}
            {renderBarCard("7. Enrollment by Sponsors", data.charts.enrollmentBySponsors, "#ec4899")}
            {renderBarCard("8. Enrollment Summary (by Campus)", data.charts.enrollmentSummary, "#14b8a6")}
            {renderPieCard("9. Students by Programme Level", data.charts.studentsByLevel)}
          </div>
        )}
      </div>
    </PortalShell>
  );
}
