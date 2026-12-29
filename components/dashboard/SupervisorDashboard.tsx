"use client";

import { useState } from "react";
import {
  Building2,
  ClipboardCheck,
  FileSearch,
  KeyRound,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/DashboardShell";
import { ModulePlaceholderCard } from "@/components/dashboard/ModulePlaceholderCard";
import { StaffAccessTools } from "@/components/dashboard/StaffAccessTools";
import { useAuth } from "@/context/AuthContext";

const NAV_ITEMS: readonly DashboardNavItem[] = [
  { id: "overview", label: "Branch Overview", icon: LayoutDashboard },
  { id: "access", label: "Staff PIN & Unlock", icon: KeyRound },
];

export function SupervisorDashboard() {
  const { session } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <DashboardShell
      workspaceLabel="Supervisor Desk"
      accentBadge="Branch Supervision"
      heading="Supervisor Dashboard"
      subtitle="Oversee branch operations and assist Cashiers and Field Officers with PIN resets and account unlocks."
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)]">
              <div className="flex items-center gap-2.5">
                <Building2
                  className="h-5 w-5 text-emerald-600"
                  aria-hidden="true"
                />
                <h2 className="text-sm font-semibold text-navy-900">
                  Supervised Branch
                </h2>
              </div>
              <p className="mt-3 text-lg font-semibold text-navy-900">
                {session?.branch.name}
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                Authorised branch access verified server-side (
                {session?.employee.authorisedBranchIds.length ?? 0} assigned).
              </p>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)]">
              <div className="flex items-center gap-2.5">
                <ShieldCheck
                  className="h-5 w-5 text-emerald-600"
                  aria-hidden="true"
                />
                <h2 className="text-sm font-semibold text-navy-900">
                  Role Permissions
                </h2>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-text-secondary sm:text-[13px]">
                Can reset five-digit PINs and unlock locked{" "}
                <strong className="text-navy-900">Cashier</strong> and{" "}
                <strong className="text-navy-900">Field Officer</strong>{" "}
                accounts assigned to your shared branch(es).
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("access")}
                className="mt-3 inline-flex text-xs font-semibold text-emerald-700 hover:text-emerald-600"
              >
                Open staff access tools →
              </button>
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.06em] text-text-muted">
              Upcoming Branch Modules
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <ModulePlaceholderCard
                icon={FileSearch}
                title="Application Review Queue"
                description="Review submitted loan files and supporting documentation for branch completeness."
              />
              <ModulePlaceholderCard
                icon={ClipboardCheck}
                title="Guarantor Verification"
                description="Verify guarantor records and required signatures before escalating for approval."
              />
              <ModulePlaceholderCard
                icon={Users}
                title="Daily Branch Handover"
                description="Monitor branch end-of-day checklists and staff sign-off workflows."
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === "access" && (
        <StaffAccessTools
          allowStatusChange={false}
          helperNote="Reset PINs or unlock Cashier and Field Officer accounts within your authorised branch(es). Boss and Supervisor accounts cannot be modified from this role."
        />
      )}
    </DashboardShell>
  );
}
