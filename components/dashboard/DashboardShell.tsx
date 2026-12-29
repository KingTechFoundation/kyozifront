"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  LogOut,
  ShieldCheck,
  UserCircle2,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ROLE_LABELS } from "@/types/auth";

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  description?: string;
}

interface DashboardShellProps {
  workspaceLabel: string;
  accentBadge: string;
  heading: string;
  subtitle: string;
  navItems: readonly DashboardNavItem[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  children: ReactNode;
}

export function DashboardShell({
  workspaceLabel,
  accentBadge,
  heading,
  subtitle,
  navItems,
  activeTab,
  onTabChange,
  children,
}: DashboardShellProps) {
  const { session, signOut } = useAuth();
  const router = useRouter();

  if (!session) return null;

  const roleLabel =
    ROLE_LABELS[session.employee.role] ?? session.employee.role;

  const handleSignOut = async () => {
    await signOut();
    router.replace("/");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Top workspace header */}
      <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_12px_rgba(16,42,67,0.04)] sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/20 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <ShieldCheck
                  className="h-3.5 w-3.5 text-emerald-600"
                  aria-hidden="true"
                />
                <span>{accentBadge}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-navy-50 px-2.5 py-0.5 text-xs font-medium text-navy-800">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {session.branch.name} ({session.branch.code})
                </span>
              </span>
            </div>
            <h1 className="mt-2.5 text-2xl font-bold tracking-[-0.02em] text-navy-900 sm:text-[28px]">
              {heading}
            </h1>
            <p className="mt-1 text-sm text-text-secondary">{subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:shrink-0">
            <div className="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-surface-page px-3.5 py-2">
              <UserCircle2
                className="h-5 w-5 shrink-0 text-navy-700"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold leading-tight text-navy-900">
                  {session.employee.displayName}
                </p>
                <p className="text-[11px] text-text-muted">
                  {roleLabel}
                  {session.employee.employeeCode
                    ? ` · ${session.employee.employeeCode}`
                    : ""}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border-strong bg-white px-4 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {session.isDevMock && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            <strong>Development Preview Mode:</strong> Live backend calls are
            disabled while <code className="font-mono">NEXT_PUBLIC_USE_MOCK_AUTH=true</code>.
          </div>
        )}
      </div>

      {/* Main layout: Sidebar + Content */}
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-12">
        {/* Sidebar navigation */}
        <aside className="lg:col-span-3" aria-label={workspaceLabel}>
          <nav className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:rounded-2xl lg:border lg:border-border-subtle lg:bg-white lg:p-3 lg:shadow-[0_2px_10px_rgba(16,42,67,0.03)]">
            <p className="hidden px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-text-muted lg:block">
              {workspaceLabel}
            </p>
            {navItems.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onTabChange(id)}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors lg:w-full ${
                    active
                      ? "bg-navy-900 text-white shadow-2xs"
                      : "border border-border-subtle bg-white text-text-secondary hover:bg-navy-50 hover:text-navy-900 lg:border-transparent"
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-emerald-400" : "text-navy-700"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active panel content */}
        <div className="min-w-0 lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
