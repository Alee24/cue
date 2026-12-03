import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export const ROLE_LABELS: Record<Role, string> = {
  DATA_OFFICER: "Data Officer (Institution)",
  INSTITUTION_APPROVER: "Institution Approver (VC / Registrar)",
  COMMISSION_REVIEWER: "Commission Reviewer",
  FINANCE_OFFICER: "Finance Officer",
  SYSTEM_ADMIN: "System Administrator",
};

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  institutionId: string | null;
  institutionName: string;
  institutionCode: string;
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user) return null;
  return session.user as unknown as SessionUser;
}

export async function requireApiAuth(allowedRoles?: Role[]) {
  const user = await getCurrentUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: "Authentication required. Please sign in to continue." },
        { status: 401 }
      ),
      user: null,
    };
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      error: NextResponse.json(
        {
          error: `Access denied. Your role (${ROLE_LABELS[user.role]}) does not have permission to perform this action.`,
        },
        { status: 403 }
      ),
      user: null,
    };
  }
  return { error: null, user };
}
