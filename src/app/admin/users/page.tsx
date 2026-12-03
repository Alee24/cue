"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";

export default function AdminUsersPage() {
  const [users, setUsers] = React.useState<Record<string, unknown>[]>([]);
  const [requests, setRequests] = React.useState<Record<string, unknown>[]>([]);

  const load = React.useCallback(async () => {
    const res = await fetch("/api/admin");
    if (res.ok) {
      const json = (await res.json()) as {
        users: Record<string, unknown>[];
        accountRequests: Record<string, unknown>[];
      };
      setUsers(json.users ?? []);
      setRequests(json.accountRequests ?? []);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const toggleUser = async (id: string, isActive: boolean) => {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "TOGGLE_USER", id, isActive }),
    });
    if (res.ok) {
      toast.success("User status updated.");
      await load();
    }
  };

  const reviewRequest = async (id: string, approve: boolean) => {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "REVIEW_ACCOUNT_REQUEST", id, approve }),
    });
    if (res.ok) {
      toast.success(approve ? "Account request approved & user created." : "Account request rejected.");
      await load();
    }
  };

  const userCols: ColumnDef<Record<string, unknown>>[] = [
    { id: "fullName", header: "Name", accessorKey: "fullName" },
    { id: "email", header: "Email", accessorKey: "email" },
    { id: "role", header: "Role", accessorKey: "role" },
    { id: "institution", header: "Institution", accessorFn: (r) => (r.institution as { name?: string })?.name ?? "Commission HQ" },
    {
      id: "isActive",
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.isActive ? "success" : "danger"}>
          {row.original.isActive ? "Active" : "Disabled"}
        </Badge>
      ),
    },
    {
      id: "actions",
      header: "Action",
      cell: ({ row }) => (
        <Button size="sm" variant="outline" onClick={() => toggleUser(String(row.original.id), !row.original.isActive)}>
          {row.original.isActive ? "Disable" : "Enable"}
        </Button>
      ),
    },
  ];

  const reqCols: ColumnDef<Record<string, unknown>>[] = [
    { id: "institutionName", header: "Institution", accessorKey: "institutionName" },
    { id: "fullName", header: "Full Name", accessorKey: "fullName" },
    { id: "email", header: "Email", accessorKey: "email" },
    { id: "requestedRole", header: "Role", accessorKey: "requestedRole" },
    { id: "status", header: "Status", accessorKey: "status" },
    {
      id: "actions",
      header: "Review",
      cell: ({ row }) =>
        row.original.status === "PENDING_APPROVAL" ? (
          <div className="flex gap-1.5">
            <Button size="sm" onClick={() => reviewRequest(String(row.original.id), true)}>Approve</Button>
            <Button size="sm" variant="danger" onClick={() => reviewRequest(String(row.original.id), false)}>Reject</Button>
          </div>
        ) : null,
    },
  ];

  return (
    <PortalShell title="User & Account Request Management" subtitle="Approve institutional officers and manage portal access">
      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="text-base font-semibold mb-4">Pending Officer Account Requests</h2>
          <DataTable data={requests} columns={reqCols} title="Account Requests" />
        </Card>
        <Card className="p-6">
          <h2 className="text-base font-semibold mb-4">All System Users</h2>
          <DataTable data={users} columns={userCols} title="System Users" />
        </Card>
      </div>
    </PortalShell>
  );
}
