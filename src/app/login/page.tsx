"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { ShieldCheck, Lock, Mail, ArrowRight } from "lucide-react";
import { Button, Card, Input, Label } from "@/components/ui/primitives";
import { toast } from "sonner";

const DEMO_ACCOUNTS = [
  { label: "Data Officer (INST-001)", email: "officer@meridian.edu.local" },
  { label: "Institution Approver (VC)", email: "approver@meridian.edu.local" },
  { label: "Commission Reviewer", email: "reviewer@commissionportal.local" },
  { label: "Finance Officer", email: "finance@commissionportal.local" },
  { label: "System Admin", email: "admin@commissionportal.local" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (res?.error) {
        const healthRes = await fetch("/api/health").catch(() => null);
        if (healthRes && healthRes.status === 503) {
          toast.error("Database service is offline. Start PostgreSQL / Docker Compose and retry.");
        } else {
          toast.error("Invalid email or password. Please verify your credentials and try again.");
        }
      } else {
        toast.success("Signed in to Commission Portal.");
        router.push("/");
        router.refresh();
      }
    } catch {
      toast.error("Unable to reach authentication service. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-sky-700 text-white shadow-md dark:bg-sky-500 dark:text-slate-950">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Commission Portal
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Higher Education Regulatory &amp; Institutional Management
          </p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="email">Official Email</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="officer@meridian.edu.local"
                  className="pl-9"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-9"
                />
              </div>
            </div>

            <Button type="submit" className="w-full" loading={loading}>
              Sign In
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
            <Link href="/forgot-password" className="text-sky-700 hover:underline dark:text-sky-400">
              Forgot Password?
            </Link>
            <Link href="/register-request" className="text-sky-700 hover:underline dark:text-sky-400">
              Request Officer Account
            </Link>
            <Link href="/help" className="text-slate-600 hover:underline dark:text-slate-400">
              HQ Help
            </Link>
          </div>
        </Card>

        <Card className="p-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Quick Fill Demo Accounts (Password: Password123!)
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword("Password123!");
                }}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-1.5 text-left text-xs hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800 cursor-pointer"
              >
                <span className="font-medium text-slate-800 dark:text-slate-200">{acc.label}</span>
                <span className="text-slate-500">{acc.email}</span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
