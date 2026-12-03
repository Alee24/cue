import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireApiAuth } from "@/lib/rbac";

function groupCount(items: Array<Record<string, unknown>>, key: string) {
  const counts: Record<string, number> = {};
  for (const item of items) {
    const val = String(item[key] ?? "Unspecified");
    counts[val] = (counts[val] ?? 0) + 1;
  }
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
}

export async function GET() {
  const { error, user } = await requireApiAuth();
  if (error || !user) return error!;

  const whereInst = user.institutionId ? { institutionId: user.institutionId, deletedAt: null } : { deletedAt: null };

  const [students, staff, programmesCount, campusesCount] = await Promise.all([
    prisma.studentRecord.findMany({ where: whereInst }),
    prisma.staffRecord.findMany({ where: whereInst }),
    prisma.programme.count({ where: whereInst }),
    prisma.campus.count({ where: whereInst }),
  ]);

  const teachingStaff = staff.filter((s) => s.isTeaching);

  return NextResponse.json({
    kpis: {
      studentsEnrolled: students.length,
      teachingStaff: teachingStaff.length,
      allProgrammes: programmesCount,
      campuses: campusesCount,
    },
    charts: {
      staffByDomain: groupCount(teachingStaff, "domainCode"),
      staffByRank: groupCount(staff, "rankCode"),
      staffByDisability: groupCount(staff, "disabilityCode"),
      studentsByGender: groupCount(students, "gender"),
      enrollmentByYear: groupCount(students, "enrollmentYear").sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
      enrollmentBySponsorship: groupCount(students, "sponsorship"),
      enrollmentBySponsors: groupCount(students, "sponsorName"),
      enrollmentSummary: groupCount(students, "campusCode"),
      studentsByLevel: groupCount(students, "programmeLevel"),
    },
  });
}
