"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { CreditCard, FileText } from "lucide-react";
import jsPDF from "jspdf";
import { formatCurrency, formatDate } from "@/lib/utils";
import { toast } from "sonner";

export default function ProgrammePaymentsPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  const load = React.useCallback(async () => {
    const res = await fetch("/api/accreditation?scope=programme");
    if (res.ok) {
      const json = (await res.json()) as { items: Record<string, unknown>[] };
      setItems(json.items ?? []);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const downloadProforma = (row: Record<string, unknown>) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("COMMISSION PORTAL — PROFORMA INVOICE", 14, 20);
    doc.setFontSize(11);
    doc.text(`Reference: ${String(row.accreditationNo)}`, 14, 34);
    doc.text(`Programme: ${String(row.programmeName)}`, 14, 42);
    doc.text(`Amount Due: ${formatCurrency(Number(row.feeAmount ?? 320000))}`, 14, 50);
    doc.text(`Status: ${String(row.paymentStatus)}`, 14, 58);
    doc.save(`${String(row.accreditationNo)}-proforma.pdf`);
  };

  const confirmPayment = async (id: string) => {
    const res = await fetch("/api/accreditation", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: "programme", id, action: "PAY" }),
    });
    if (res.ok) {
      toast.success("Payment confirmed.");
      await load();
    }
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "accreditationNo", header: "Accreditation No", accessorKey: "accreditationNo" },
    { id: "programmeName", header: "Programme Name", accessorKey: "programmeName" },
    { id: "createdAt", header: "Date", accessorFn: (r) => formatDate(String(r.createdAt)) },
    { id: "status", header: "Status", accessorKey: "status" },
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
      header: "Invoice & Payment",
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1.5">
          <Button size="sm" variant="outline" onClick={() => downloadProforma(row.original)}>
            <FileText className="h-3.5 w-3.5" /> Proforma Invoice
          </Button>
          {row.original.paymentStatus !== "PAID" && (
            <Button size="sm" onClick={() => confirmPayment(String(row.original.id))}>
              <CreditCard className="h-3.5 w-3.5" /> Pay / Confirm
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <PortalShell title="Programme Accreditation Payments" subtitle="Proforma invoices and fee confirmations">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title="Programme Payments" />
      </Card>
    </PortalShell>
  );
}
