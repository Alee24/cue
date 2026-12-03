"use client";

import * as React from "react";
import { PortalShell } from "@/components/portal-shell";
import { Button, Card, Input, Label, Select } from "@/components/ui/primitives";
import { toast } from "sonner";

export default function AdminSettingsPage() {
  const [systemName, setSystemName] = React.useState("Commission Portal");
  const [iconLetter, setIconLetter] = React.useState("C");
  const [iconBgColor, setIconBgColor] = React.useState("#16a34a");
  const [primaryColor, setPrimaryColor] = React.useState("#0f4c81");
  const [accentColor, setAccentColor] = React.useState("#0ea5e9");
  const [defaultTheme, setDefaultTheme] = React.useState("light");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/system-settings")
      .then((r) => r.json())
      .then((d: { setting?: Record<string, string> }) => {
        if (d.setting) {
          setSystemName(d.setting.systemName ?? "Commission Portal");
          setIconLetter(d.setting.iconLetter ?? "C");
          setIconBgColor(d.setting.iconBgColor ?? "#16a34a");
          setPrimaryColor(d.setting.primaryColor ?? "#0f4c81");
          setAccentColor(d.setting.accentColor ?? "#0ea5e9");
          setDefaultTheme(d.setting.defaultTheme ?? "light");
        }
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/system-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemName,
          iconLetter,
          iconBgColor,
          primaryColor,
          accentColor,
          defaultTheme,
        }),
      });
      if (res.ok) {
        toast.success("System branding and theme settings saved.");
      } else {
        toast.error("Failed to update system settings.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <PortalShell title="System Branding & Theme Control" subtitle="Configure system icon, color codes, and default theme">
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <Label>System Name</Label>
              <Input value={systemName} onChange={(e) => setSystemName(e.target.value)} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Icon Letter (1–2 chars)</Label>
                <Input maxLength={2} value={iconLetter} onChange={(e) => setIconLetter(e.target.value)} required />
              </div>
              <div>
                <Label>Icon Circle Color</Label>
                <div className="flex gap-2">
                  <Input type="color" className="w-14 p-1" value={iconBgColor} onChange={(e) => setIconBgColor(e.target.value)} />
                  <Input value={iconBgColor} onChange={(e) => setIconBgColor(e.target.value)} />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Primary Color Code</Label>
                <div className="flex gap-2">
                  <Input type="color" className="w-14 p-1" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} />
                  <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} />
                </div>
              </div>
              <div>
                <Label>Accent Color Code</Label>
                <div className="flex gap-2">
                  <Input type="color" className="w-14 p-1" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} />
                  <Input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} />
                </div>
              </div>
            </div>
            <div>
              <Label>Default Theme Mode</Label>
              <Select value={defaultTheme} onChange={(e) => setDefaultTheme(e.target.value)}>
                <option value="light">Light Mode</option>
                <option value="dark">Dark Mode</option>
                <option value="system">System Preference</option>
              </Select>
            </div>
            <Button type="submit" loading={saving}>Save Branding &amp; Theme</Button>
          </form>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-base font-semibold">Live Icon &amp; Color Preview</h2>
          <div className="flex items-center gap-4 rounded-xl bg-slate-950 p-6 text-white">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-full text-2xl font-bold text-white shadow-md"
              style={{ backgroundColor: iconBgColor }}
            >
              {iconLetter}
            </div>
            <div>
              <div className="text-lg font-bold">{systemName}</div>
              <div className="text-xs text-slate-400">Primary: {primaryColor} • Accent: {accentColor}</div>
            </div>
          </div>
        </Card>
      </div>
    </PortalShell>
  );
}
