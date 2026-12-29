"use client";

import { useState } from "react";
import {
  Building2,
  FilePlus2,
  LayoutDashboard,
  MapPin,
  PenLine,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/DashboardShell";
import { ModulePlaceholderCard } from "@/components/dashboard/ModulePlaceholderCard";
import { useAuth } from "@/context/AuthContext";

const NAV_ITEMS: readonly DashboardNavItem[] = [
  { id: "overview", label: "Field Overview", icon: LayoutDashboard },
  { id: "session", label: "Session & Branch", icon: ShieldCheck },
];

export function FieldOfficerDashboard() {
  const { session } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <DashboardShell
      workspaceLabel="Field Workspace"
      accentBadge="Field Operations"
      heading="Field Officer Dashboard"
      subtitle="Mobile-ready workspace prepared for client onboarding, loan applications, guarantor records, and electronic signatures."
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)] sm:p-6">
            <h2 className="text-base font-semibold text-navy-900">
              Field Session Ready
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
              You are signed in as a{" "}
              <strong className="text-navy-900">Field Officer</strong> for{" "}
              <strong className="text-navy-900">{session?.branch.name}</strong>.
              Your authentication session is verified server-side via secure
              cookie.
            </p>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.06em] text-text-muted">
              Upcoming Field Modules
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <ModulePlaceholderCard
                icon={UserPlus}
                title="Client Registration"
                description="Register new clients and capture verified identification details directly from the field."
              />
              <ModulePlaceholderCard
                icon={FilePlus2}
                title="Loan Application Forms"
                description="Complete and submit structured loan applications tied to your assigned branch."
              />
              <ModulePlaceholderCard
                icon={PenLine}
                title="Guarantor & E-Signatures"
                description="Record guarantor details and capture electronic signatures cleanly on mobile or tablet."
              />
              <ModulePlaceholderCard
                icon={MapPin}
                title="Field Follow-Up Log"
                description="Track scheduled client visits and supporting documentation status."
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === "session" && (
        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)] sm:p-6">
          <div className="flex items-center gap-2.5">
            <Building2
              className="h-5 w-5 text-emerald-600"
              aria-hidden="true"
            />
            <h2 className="text-base font-semibold text-navy-900">
              Branch &amp; Security Details
            </h2>
          </div>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border-subtle bg-surface-page p-4">
              <dt className="text-xs font-medium uppercase tracking-[0.05em] text-text-muted">
                Active Branch
              </dt>
              <dd className="mt-1 text-sm font-semibold text-navy-900">
                {session?.branch.name} ({session?.branch.code})
              </dd>
            </div>
            <div className="rounded-xl border border-border-subtle bg-surface-page p-4">
              <dt className="text-xs font-medium uppercase tracking-[0.05em] text-text-muted">
                Staff Code
              </dt>
              <dd className="mt-1 text-sm font-semibold text-navy-900">
                {session?.employee.employeeCode ?? "—"}
              </dd>
            </div>
            <div className="rounded-xl border border-border-subtle bg-surface-page p-4">
              <dt className="text-xs font-medium uppercase tracking-[0.05em] text-text-muted">
                Signed In At
              </dt>
              <dd className="mt-1 text-sm font-semibold text-navy-900">
                {session?.authenticatedAt
                  ? new Date(session.authenticatedAt).toLocaleString()
                  : "—"}
              </dd>
            </div>
            <div className="rounded-xl border border-border-subtle bg-surface-page p-4">
              <dt className="text-xs font-medium uppercase tracking-[0.05em] text-text-muted">
                Access Scope
              </dt>
              <dd className="mt-1 text-sm font-semibold text-navy-900">
                Field Officer — Onboarding &amp; Documentation
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-text-muted">
            Always sign out when finishing field work on a shared device. For
            PIN resets or branch access changes, contact your Supervisor.
          </p>
        </div>
      )}
    </DashboardShell>
  );
}
