"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { Button, Card, Label, Textarea } from "@/components/ui/primitives";
import { toast } from "sonner";

export default function NichePage() {
  const [niche, setNiche] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d: { institution?: { niche?: string } }) => {
        if (d.institution) setNiche(d.institution.niche ?? "");
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "niche", data: { niche } }),
      });
      if (res.ok) toast.success("Philosophical Basis / Niche updated.");
      else toast.error("Failed to save niche.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalShell title="Philosophical Basis / Niche" subtitle="Institutional academic focus and differentiators">
      <div className="space-y-6">
        <Card className="p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label>Philosophical Basis / Niche</Label>
              <Textarea rows={4} value={niche} onChange={(e) => setNiche(e.target.value)} required />
            </div>
            <Button type="submit" loading={saving}>Save Niche</Button>
          </form>
        </Card>
        <Card className="p-6">
          <h2 className="font-semibold mb-2">Recorded Niche</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">{niche || "No niche recorded yet."}</p>
        </Card>
      </div>
    </PortalShell>
  );
}
