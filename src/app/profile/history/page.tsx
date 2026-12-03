"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { Button, Card, Label, Textarea } from "@/components/ui/primitives";
import { toast } from "sonner";

export default function HistoryPage() {
  const [history, setHistory] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d: { institution?: { history?: string } }) => {
        if (d.institution) setHistory(d.institution.history ?? "");
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "history", data: { history } }),
      });
      if (res.ok) toast.success("Brief history updated.");
      else toast.error("Failed to save brief history.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalShell title="Brief History" subtitle="Institutional heritage and founding narrative">
      <div className="space-y-6">
        <Card className="p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label>Brief History</Label>
              <Textarea rows={5} value={history} onChange={(e) => setHistory(e.target.value)} required />
            </div>
            <Button type="submit" loading={saving}>Save Brief History</Button>
          </form>
        </Card>
        <Card className="p-6">
          <h2 className="font-semibold mb-2">Current History Record</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line">{history || "No history recorded yet."}</p>
        </Card>
      </div>
    </PortalShell>
  );
}
