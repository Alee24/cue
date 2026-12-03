"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import {
  Award,
  Bell,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  HelpCircle,
  Home,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  Wallet,
  Shield,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ROLE_LABELS } from "@/lib/rbac";
import { Role } from "@prisma/client";

interface NavItem {
  label: string;
  href: string;
}

interface NavGroup {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Role[];
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    id: "hub",
    label: "Dashboard & Hub",
    icon: Home,
    items: [
      { label: "Role Dashboard", href: "/" },
      { label: "Commission HQ Help", href: "/help" },
      { label: "Account Settings", href: "/settings" },
    ],
  },
  {
    id: "admin",
    label: "System Admin",
    icon: Shield,
    roles: [Role.SYSTEM_ADMIN],
    items: [
      { label: "Admin Overview", href: "/admin" },
      { label: "Branding & Theme", href: "/admin/settings" },
      { label: "Allow/Deny Submissions", href: "/admin/submissions" },
      { label: "Broadcast Communication", href: "/admin/communications" },
      { label: "Users & Account Requests", href: "/admin/users" },
    ],
  },
  {
    id: "finance",
    label: "Finance & Billing",
    icon: Wallet,
    roles: [Role.FINANCE_OFFICER, Role.SYSTEM_ADMIN],
    items: [
      { label: "All Payment Details", href: "/finance" },
      { label: "Programme Payments", href: "/accreditation/programme/payments" },
      { label: "Institutional Payments", href: "/accreditation/institution/payments" },
      { label: "Audit Payments (Inst)", href: "/quality-audit/institution/sar/submitted" },
      { label: "Audit Payments (Prog)", href: "/quality-audit/programme/sar/submitted" },
    ],
  },
  {
    id: "approver",
    label: "VC / Approver",
    icon: ClipboardCheck,
    roles: [Role.INSTITUTION_APPROVER],
    items: [
      { label: "Data Batch Approvals", href: "/data-submission/approvals" },
      { label: "Quality Audit Approvals", href: "/quality-audit/approvals" },
      { label: "University Communications", href: "/data-submission/invitations" },
      { label: "Programme Bills", href: "/accreditation/programme/payments" },
      { label: "Institutional Bills", href: "/accreditation/institution/payments" },
      { label: "Audit Bills", href: "/quality-audit/institution/sar/submitted" },
    ],
  },
  {
    id: "profile",
    label: "Institution Profile",
    icon: Building2,
    roles: [Role.DATA_OFFICER, Role.INSTITUTION_APPROVER, Role.SYSTEM_ADMIN],
    items: [
      { label: "General & VC Details", href: "/profile/general" },
      { label: "Vision, Mission & Objectives", href: "/profile/vision-mission" },
      { label: "Brief History", href: "/profile/history" },
      { label: "Milestones", href: "/profile/milestones" },
      { label: "Affiliations & Linkages", href: "/profile/affiliations" },
      { label: "Philosophical Niche", href: "/profile/niche" },
      { label: "Schools & Faculties", href: "/profile/schools" },
      { label: "Departments", href: "/profile/departments" },
      { label: "Sponsors", href: "/profile/sponsors" },
      { label: "Organogram", href: "/profile/organogram" },
      { label: "Chancellors", href: "/profile/chancellors" },
      { label: "Vice-Chancellors", href: "/profile/vice-chancellors" },
      { label: "Programmes", href: "/programmes" },
      { label: "Campuses", href: "/campuses" },
    ],
  },
  {
    id: "data",
    label: "Data Submission",
    icon: FileSpreadsheet,
    roles: [Role.DATA_OFFICER, Role.SYSTEM_ADMIN],
    items: [
      { label: "Data Dashboard", href: "/data-submission" },
      { label: "Approval Requests", href: "/data-submission/approvals" },
      { label: "Collection Invitations", href: "/data-submission/invitations" },
      { label: "New Amendment Request", href: "/data-submission/amendments/new" },
      { label: "Open Amendments", href: "/data-submission/amendments" },
      { label: "Students", href: "/data-submission/students" },
      { label: "Teaching Staff", href: "/data-submission/teaching-staff" },
      { label: "Non-Teaching Staff", href: "/data-submission/non-teaching-staff" },
      { label: "Staff Publications", href: "/data-submission/staff-publications" },
      { label: "Staff Innovations", href: "/data-submission/staff-innovations" },
      { label: "Student Publications", href: "/data-submission/student-publications" },
      { label: "Student Innovations", href: "/data-submission/student-innovations" },
      { label: "Graduation", href: "/data-submission/graduation" },
      { label: "Discipline", href: "/data-submission/discipline" },
      { label: "Academic Resources", href: "/data-submission/resources" },
      { label: "Appeals", href: "/data-submission/appeals" },
    ],
  },
  {
    id: "accreditation",
    label: "Accreditation",
    icon: Award,
    roles: [Role.DATA_OFFICER, Role.COMMISSION_REVIEWER, Role.SYSTEM_ADMIN],
    items: [
      { label: "Accreditation Dashboard", href: "/accreditation" },
      { label: "Prog: Apply", href: "/accreditation/programme/apply" },
      { label: "Prog: Drafts", href: "/accreditation/programme/drafts" },
      { label: "Prog: Submitted", href: "/accreditation/programme/submitted" },
      { label: "Prog: Resubmit", href: "/accreditation/programme/resubmit" },
      { label: "Prog: Payments", href: "/accreditation/programme/payments" },
      { label: "Prog: 5-Stage Status", href: "/accreditation/programme/status" },
      { label: "Prog: Pending Actions", href: "/accreditation/programme/pending-actions" },
      { label: "Prog: Completed", href: "/accreditation/programme/completed" },
      { label: "Inst: Apply", href: "/accreditation/institution/apply" },
      { label: "Inst: Drafts", href: "/accreditation/institution/drafts" },
      { label: "Inst: Resubmit", href: "/accreditation/institution/resubmit" },
      { label: "Inst: Annual Reviews", href: "/accreditation/institution/annual-reviews" },
      { label: "Inst: Payments", href: "/accreditation/institution/payments" },
      { label: "Inst: 5-Stage Status", href: "/accreditation/institution/status" },
      { label: "Inst: Technical Reports", href: "/accreditation/institution/technical-reports" },
      { label: "Inst: Revisit & Templates", href: "/accreditation/institution/revisit" },
      { label: "Inst: Pending Actions", href: "/accreditation/institution/pending-actions" },
      { label: "Accreditation Help Desk", href: "/accreditation/helpdesk" },
      { label: "Feedback", href: "/accreditation/feedback" },
    ],
  },
  {
    id: "audit",
    label: "Quality Audit",
    icon: ClipboardCheck,
    roles: [Role.DATA_OFFICER, Role.COMMISSION_REVIEWER, Role.SYSTEM_ADMIN],
    items: [
      { label: "Audit Dashboard", href: "/quality-audit" },
      { label: "Internal Approvals", href: "/quality-audit/approvals" },
      { label: "Inst: New SAR", href: "/quality-audit/institution/sar/new" },
      { label: "Inst: Resubmit SAR", href: "/quality-audit/institution/sar/resubmit" },
      { label: "Inst: Submitted SARs", href: "/quality-audit/institution/sar/submitted" },
      { label: "Inst: Factual Errors", href: "/quality-audit/institution/factual-errors" },
      { label: "Inst: Open Roadmap", href: "/quality-audit/institution/roadmap/open" },
      { label: "Inst: Submitted Roadmap", href: "/quality-audit/institution/roadmap/submitted" },
      { label: "Prog: New SAR", href: "/quality-audit/programme/sar/new" },
      { label: "Prog: Resubmit SAR", href: "/quality-audit/programme/sar/resubmit" },
      { label: "Prog: Submitted SARs", href: "/quality-audit/programme/sar/submitted" },
      { label: "Prog: Open Factual Errors", href: "/quality-audit/programme/factual-errors/open" },
      { label: "Prog: Submitted Factual Errors", href: "/quality-audit/programme/factual-errors/submitted" },
      { label: "Prog: Open Roadmap", href: "/quality-audit/programme/roadmap/open" },
      { label: "Prog: Submitted Roadmap", href: "/quality-audit/programme/roadmap/submitted" },
      { label: "Completed Audits", href: "/quality-audit/completed" },
    ],
  },
  {
    id: "codes",
    label: "Reference Codes",
    icon: Database,
    roles: [Role.DATA_OFFICER, Role.COMMISSION_REVIEWER, Role.SYSTEM_ADMIN],
    items: [
      { label: "Programmes", href: "/codes/programmes" },
      { label: "Programme Domains", href: "/codes/domains" },
      { label: "Campuses", href: "/codes/campuses" },
      { label: "Counties", href: "/codes/counties" },
      { label: "Disabilities", href: "/codes/disabilities" },
      { label: "Staff Ranks", href: "/codes/staff-ranks" },
      { label: "Nationalities", href: "/codes/nationalities" },
      { label: "Ethnicities", href: "/codes/ethnicities" },
      { label: "Other Lookup Tables", href: "/codes/other" },
    ],
  },
  {
    id: "helpdesk",
    label: "Help Desk",
    icon: LifeBuoy,
    items: [
      { label: "New Support Ticket", href: "/helpdesk/new" },
      { label: "Submitted Tickets", href: "/helpdesk/submitted" },
      { label: "Resolved Tickets", href: "/helpdesk/resolved" },
    ],
  },
];

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export function PortalShell({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [bellOpen, setBellOpen] = React.useState(false);
  const [notifications, setNotifications] = React.useState<NotificationItem[]>([]);
  const [branding, setBranding] = React.useState({
    systemName: "Commission Portal",
    iconLetter: "C",
    iconBgColor: "#16a34a",
    primaryColor: "#0f4c81",
    accentColor: "#0ea5e9",
  });

  const user = session?.user as
    | {
        name?: string;
        email?: string;
        role?: Role;
        institutionName?: string;
        institutionCode?: string;
      }
    | undefined;

  const visibleGroups = React.useMemo(() => {
    if (!user?.role) return NAV_GROUPS;
    return NAV_GROUPS.filter((g) => !g.roles || g.roles.includes(user.role!));
  }, [user?.role]);

  const activeGroupId = React.useMemo(() => {
    for (const g of visibleGroups) {
      if (g.items.some((item) => item.href === pathname)) return g.id;
    }
    if (pathname.startsWith("/admin")) return "admin";
    if (pathname.startsWith("/finance")) return "finance";
    if (pathname.startsWith("/profile") || pathname === "/programmes" || pathname === "/campuses") return "profile";
    if (pathname.startsWith("/data-submission")) return "data";
    if (pathname.startsWith("/accreditation")) return "accreditation";
    if (pathname.startsWith("/quality-audit")) return "audit";
    if (pathname.startsWith("/codes")) return "codes";
    if (pathname.startsWith("/helpdesk")) return "helpdesk";
    return "hub";
  }, [pathname, visibleGroups]);

  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>({
    [activeGroupId]: true,
  });

  React.useEffect(() => {
    setOpenGroups((prev) => ({ ...prev, [activeGroupId]: true }));
  }, [activeGroupId]);

  const fetchNotifications = React.useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const json = (await res.json()) as { notifications: NotificationItem[] };
        setNotifications(json.notifications ?? []);
      }
    } catch {
      // ignore transient network errors
    }
  }, []);

  React.useEffect(() => {
    if (session?.user) {
      fetchNotifications();
    }
    fetch("/api/system-settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { setting?: typeof branding } | null) => {
        if (d?.setting) {
          setBranding(d.setting);
          document.documentElement.style.setProperty("--primary", d.setting.primaryColor);
          document.documentElement.style.setProperty("--accent", d.setting.accentColor);
        }
      })
      .catch(() => {});
  }, [session?.user, fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllRead = async () => {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-100">
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
        <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white text-lg font-bold shadow-sm"
            style={{ backgroundColor: branding.iconBgColor }}
          >
            {branding.iconLetter}
          </div>
          {!collapsed && (
            <div className="truncate">
              <div className="text-sm font-bold tracking-tight text-white">{branding.systemName}</div>
              <div className="text-[11px] text-slate-400">Regulatory Hub</div>
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label="Toggle sidebar"
          className="hidden lg:inline-flex rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
          className="lg:hidden rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {!collapsed && user && (
        <div className="border-b border-slate-800 bg-slate-900/70 px-4 py-3 text-xs">
          <div className="font-semibold text-white truncate">{user.name}</div>
          <div className="mt-0.5 text-sky-400 font-medium truncate">
            {user.institutionName || "Commission HQ"} ({user.institutionCode || "HQ-000"})
          </div>
          <div className="mt-1 inline-block rounded bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
            {user.role ? ROLE_LABELS[user.role] : "User"}
          </div>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-1" aria-label="Sidebar navigation">
        {visibleGroups.map((group) => {
          const Icon = group.icon;
          const isOpen = openGroups[group.id] ?? false;
          return (
            <div key={group.id}>
              <button
                type="button"
                onClick={() =>
                  setOpenGroups((prev) => ({ ...prev, [group.id]: !isOpen }))
                }
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer",
                  activeGroupId === group.id
                    ? "bg-slate-800 text-sky-400"
                    : "text-slate-300 hover:bg-slate-900 hover:text-white"
                )}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{group.label}</span>}
                </span>
                {!collapsed && (
                  <ChevronDown
                    className={cn("h-3.5 w-3.5 transition-transform", isOpen && "rotate-180")}
                  />
                )}
              </button>
              {!collapsed && isOpen && (
                <div className="mt-1 space-y-0.5 pl-6">
                  {group.items.map((item) => {
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "block rounded-md px-3 py-1.5 text-xs transition-colors",
                          active
                            ? "bg-sky-600/20 text-sky-300 font-medium border-l-2 border-sky-400"
                            : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-3">
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-950/50 hover:text-red-200 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 border-r border-slate-200 dark:border-slate-800 transition-all duration-200 no-print",
          collapsed ? "w-16" : "w-68"
        )}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Area */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 sm:px-6 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="truncate">
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 truncate">
                {title || "Commission Portal"}
              </h1>
              {subtitle && (
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/help"
              aria-label="Help"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <HelpCircle className="h-5 w-5" />
            </Link>
            <Link
              href="/settings"
              aria-label="Settings"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Settings className="h-5 w-5" />
            </Link>
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle color theme"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Sun className="h-5 w-5 hidden dark:block" />
              <Moon className="h-5 w-5 block dark:hidden" />
            </button>

            <div className="relative">
              <button
                type="button"
                onClick={() => setBellOpen((o) => !o)}
                aria-label="Notifications"
                className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900 z-50">
                  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-xs font-medium text-sky-600 hover:underline dark:text-sky-400 cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-500">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={n.link || "/"}
                          onClick={() => setBellOpen(false)}
                          className={cn(
                            "block px-4 py-3 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/50",
                            !n.isRead && "bg-sky-50/50 dark:bg-sky-950/20"
                          )}
                        >
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {n.title}
                          </div>
                          <div className="mt-0.5 text-slate-600 dark:text-slate-400">
                            {n.message}
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>

        <footer className="border-t border-slate-200 bg-white px-6 py-3 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2 no-print">
          <span>Commission Portal &copy; {new Date().getFullYear()} — Higher Education Regulatory Platform</span>
          <span>Support: support@commissionportal.local</span>
        </footer>
      </div>
    </div>
  );
}

export function KpiCard({
  label,
  value,
  href,
  icon,
}: {
  label: string;
  value: number | string;
  href?: string;
  icon?: React.ReactNode;
}) {
  const content = (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-sky-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </span>
        <span className="text-sky-600 dark:text-sky-400">
          {icon ?? <LayoutDashboard className="h-5 w-5" />}
        </span>
      </div>
      <div className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">{value}</div>
    </div>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

export { BookOpen };
