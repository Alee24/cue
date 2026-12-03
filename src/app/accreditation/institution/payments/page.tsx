"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { DataTable } from "@/components/data-table";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { ColumnDef } from "@tanstack/react-table";
import { CreditCard, FileText } from "lucide-react";
import jsPDF from "jspdf";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";

export default function InstitutionalPaymentsPage() {
  const [items, setItems] = React.useState<Record<string, unknown>[]>([]);

  const load = React.useCallback(async () => {
    const res = await fetch("/api/accreditation?scope=institution");
    if (res.ok) {
      const json = (await res.json()) as { items: Record<string, unknown>[] };
      setItems(json.items ?? []);
    }
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  const downloadInvoice = (row: Record<string, unknown>) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("COMMISSION PORTAL — INSTITUTIONAL PROFORMA INVOICE", 14, 20);
    doc.setFontSize(11);
    doc.text(`Accreditation No: ${String(row.accreditationNo)}`, 14, 34);
    doc.text(`Tier: ${String(row.tierName)}`, 14, 42);
    doc.text(`Amount: ${formatCurrency(Number(row.feeAmount ?? 0))}`, 14, 50);
    doc.save(`${String(row.accreditationNo)}-invoice.pdf`);
  };

  const confirmPay = async (id: string) => {
    const res = await fetch("/api/accreditation", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ scope: "institution", id, action: "PAY" }),
    });
    if (res.ok) {
      toast.success("Institutional payment confirmed.");
      await load();
    }
  };

  const cols: ColumnDef<Record<string, unknown>>[] = [
    { id: "accreditationNo", header: "Accreditation No", accessorKey: "accreditationNo" },
    { id: "tierName", header: "Tier", accessorKey: "tierName" },
    { id: "feeAmount", header: "Fee", accessorFn: (r) => formatCurrency(Number(r.feeAmount ?? 0)) },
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
        <div className="flex gap-1.5">
          <Button size="sm" variant="outline" onClick={() => downloadInvoice(row.original)}>
            <FileText className="h-3.5 w-3.5" /> Proforma
          </Button>
          {row.original.paymentStatus !== "PAID" && (
            <Button size="sm" onClick={() => confirmPay(String(row.original.id))}>
              <CreditCard className="h-3.5 w-3.5" /> Confirm Payment
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <PortalShell title="Institutional Accreditation Payments" subtitle="Proforma invoices and payment confirmation">
      <Card className="p-6">
        <DataTable data={items} columns={cols} title="Institutional Payments" />
      </Card>
    </PortalShell>
  );
}
