"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { Button, Card, Label, Textarea } from "@/components/ui/primitives";
import { toast } from "sonner";

export default function VisionMissionPage() {
  const [vision, setVision] = React.useState("");
  const [mission, setMission] = React.useState("");
  const [objectives, setObjectives] = React.useState("");
  const [editing, setEditing] = React.useState(false);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d: { institution?: { vision?: string; mission?: string; objectives?: string } }) => {
        if (d.institution) {
          setVision(d.institution.vision ?? "");
          setMission(d.institution.mission ?? "");
          setObjectives(d.institution.objectives ?? "");
        }
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "vision-mission", data: { vision, mission, objectives } }),
      });
      if (res.ok) {
        toast.success("Vision, Mission & Objectives saved.");
        setEditing(false);
      } else {
        toast.error("Failed to save changes.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalShell title="Vision, Mission & Objectives" subtitle="Institutional strategic direction">
      <div className="space-y-6">
        <Card className="p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label>Vision</Label>
              <Textarea value={vision} onChange={(e) => setVision(e.target.value)} required />
            </div>
            <div>
              <Label>Mission</Label>
              <Textarea value={mission} onChange={(e) => setMission(e.target.value)} required />
            </div>
            <div>
              <Label>Objectives</Label>
              <Textarea value={objectives} onChange={(e) => setObjectives(e.target.value)} required />
            </div>
            <Button type="submit" loading={saving}>Save Vision, Mission &amp; Objectives</Button>
          </form>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">Recorded Statement</h2>
            <Button size="sm" variant="outline" onClick={() => setEditing(!editing)}>
              {editing ? "Close" : "Edit"}
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 dark:bg-slate-950 text-xs uppercase">
                <tr>
                  <th className="p-3">Section</th>
                  <th className="p-3">Content</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr><td className="p-3 font-medium">Vision</td><td className="p-3">{vision}</td></tr>
                <tr><td className="p-3 font-medium">Mission</td><td className="p-3">{mission}</td></tr>
                <tr><td className="p-3 font-medium">Objectives</td><td className="p-3 whitespace-pre-line">{objectives}</td></tr>
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </PortalShell>
  );
}
