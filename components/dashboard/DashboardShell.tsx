"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Menu,
  ShieldCheck,
  UserCircle2,
  X,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ROLE_LABELS } from "@/types/auth";

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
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
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!session) return null;

  const roleLabel =
    ROLE_LABELS[session.employee.role] ?? session.employee.role;

  const handleSignOut = async () => {
    await signOut();
    router.replace("/");
  };

  const selectTab = (tabId: string) => {
    onTabChange(tabId);
    setMobileOpen(false);
  };

  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] w-full bg-surface-page print:block print:bg-white">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/40 backdrop-blur-xs lg:hidden print:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar (Mobile Slide-over + Desktop Collapsible Rail) */}
      <aside
        aria-label={workspaceLabel}
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-border-subtle bg-white/95 backdrop-blur-xl transition-all duration-200 lg:static lg:z-auto lg:translate-x-0 print:hidden ${
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        } ${collapsed ? "w-64 lg:w-[76px]" : "w-64"}`}
      >
        {/* Sidebar Header + Toggle */}
        <div className="flex h-16 items-center justify-between border-b border-border-subtle px-4">
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-[11px] font-bold uppercase tracking-[0.08em] text-emerald-700">
                {workspaceLabel}
              </p>
              <p className="truncate text-xs font-semibold text-navy-900">
                {session.branch.name}
              </p>
            </div>
          )}

          {/* Desktop collapse toggle */}
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-surface-page text-navy-900 transition-colors hover:bg-navy-50 lg:inline-flex"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-subtle bg-surface-page text-navy-900 lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto p-3">
          {navItems.map(({ id, label, icon: Icon, badge }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectTab(id)}
                title={collapsed ? label : undefined}
                aria-current={active ? "page" : undefined}
                className={`group relative flex w-full items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  collapsed ? "lg:justify-center lg:px-0" : "justify-between"
                } ${
                  active
                    ? "bg-navy-900 text-white shadow-xs"
                    : "text-text-secondary hover:bg-navy-50 hover:text-navy-900"
                }`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active
                        ? "text-emerald-400"
                        : "text-navy-700 group-hover:text-navy-900"
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`truncate ${collapsed ? "lg:hidden" : ""}`}
                  >
                    {label}
                  </span>
                </span>

                {typeof badge === "number" && badge > 0 && (
                  <span
                    className={`inline-flex min-w-[20px] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      collapsed ? "lg:absolute lg:right-1.5 lg:top-1.5" : ""
                    } ${
                      active
                        ? "bg-emerald-500 text-white"
                        : "bg-emerald-600 text-white"
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer: Staff Info + Sign Out */}
        <div className="border-t border-border-subtle p-3">
          <div
            className={`flex items-center gap-2.5 rounded-xl bg-surface-page p-2.5 ${
              collapsed ? "lg:justify-center" : ""
            }`}
          >
            <UserCircle2
              className="h-5 w-5 shrink-0 text-navy-700"
              aria-hidden="true"
            />
            <div className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
              <p className="truncate text-xs font-semibold text-navy-900">
                {session.employee.displayName}
              </p>
              <p className="truncate text-[11px] text-text-muted">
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
            title={collapsed ? "Sign Out" : undefined}
            className={`mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-border-strong bg-white px-3 text-xs font-semibold text-navy-900 transition-colors hover:bg-navy-50 ${
              collapsed ? "lg:px-0" : ""
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className={collapsed ? "lg:hidden" : ""}>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean Top Workspace Bar */}
        <div className="border-b border-border-subtle bg-white/80 px-4 py-4 backdrop-blur-md sm:px-6 lg:px-8 print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open workspace menu"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-strong bg-white text-navy-900 transition-colors hover:bg-navy-50 lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/20 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <ShieldCheck
                      className="h-3 w-3 text-emerald-600"
                      aria-hidden="true"
                    />
                    <span>{accentBadge}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border-subtle bg-navy-50 px-2.5 py-0.5 text-[11px] font-medium text-navy-800">
                    <Building2 className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {session.branch.name} ({session.branch.code})
                    </span>
                  </span>
                </div>
                <h1 className="mt-1 truncate text-xl font-bold tracking-[-0.02em] text-navy-900 sm:text-2xl">
                  {heading}
                </h1>
                <p className="truncate text-xs text-text-secondary sm:text-sm">
                  {subtitle}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-border-strong bg-white px-3 text-xs font-semibold text-navy-900 transition-colors hover:bg-navy-50 sm:px-4 sm:text-sm"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Log out</span>
            </button>
          </div>

          {session.isDevMock && (
            <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-900">
              <strong>Development Preview Mode:</strong> Live backend calls are
              disabled while{" "}
              <code className="font-mono">NEXT_PUBLIC_USE_MOCK_AUTH=true</code>.
            </div>
          )}
        </div>

        {/* Active View */}
        <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8 print:p-0">
          {children}
        </div>
      </div>
    </div>
  );
}
