"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Activity,
  AlertCircle,
  Building2,
  CheckCircle2,
  BookOpenText,
  FileCheck2,
  FileSpreadsheet,
  LayoutDashboard,
  Loader2,
  RefreshCw,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/DashboardShell";
import { BossLoansPanel } from "@/components/dashboard/BossLoansPanel";
import { DisbursementReportPanel } from "@/components/dashboard/DisbursementReportPanel";
import { StaffAccessTools } from "@/components/dashboard/StaffAccessTools";
import { LoanFormStructureGuide } from "@/components/loan/LoanFormStructureGuide";
import { useAuth } from "@/context/AuthContext";
import {
  createEmployeeAccount,
  fetchAuthAuditLogs,
} from "@/services/adminAuthService";
import { fetchBranches, getAvailableBranches } from "@/services/authService";
import {
  ALL_ROLES,
  AuthServiceError,
  ROLE_LABELS,
  type AuthAuditEventType,
  type AuthAuditLogEntry,
  type Branch,
  type CreatedEmployeeSummary,
  type EmployeeRole,
} from "@/types/auth";

const NAV_ITEMS: readonly DashboardNavItem[] = [
  { id: "overview", label: "Executive Overview", icon: LayoutDashboard },
  { id: "loans", label: "Loan Applications", icon: FileCheck2 },
  { id: "form-structure", label: "Form Structure", icon: BookOpenText },
  { id: "report", label: "End-of-Day Report", icon: FileSpreadsheet },
  { id: "staff", label: "Staff & Access", icon: Users },
  { id: "audit", label: "Auth Audit Logs", icon: Activity },
];

const AUDIT_EVENT_OPTIONS: readonly { value: "" | AuthAuditEventType; label: string }[] = [
  { value: "", label: "All Events" },
  { value: "login_success", label: "Login Success" },
  { value: "login_failed", label: "Login Failed" },
  { value: "login_branch_denied", label: "Branch Denied" },
  { value: "login_locked", label: "Account Locked" },
  { value: "login_inactive", label: "Inactive Account" },
  { value: "logout", label: "Logout" },
  { value: "employee_created", label: "Employee Created" },
  { value: "pin_reset", label: "PIN Reset" },
  { value: "account_unlocked", label: "Account Unlocked" },
  { value: "employee_status_changed", label: "Status Changed" },
];

export function BossDashboard() {
  const { session } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [branches, setBranches] = useState<readonly Branch[]>(() =>
    getAvailableBranches()
  );

  // Create employee form state
  const [employeeCode, setEmployeeCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<EmployeeRole>("cashier");
  const [pin, setPin] = useState("");
  const [selectedBranchIds, setSelectedBranchIds] = useState<string[]>([
    "branch-natete",
  ]);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createdEmployee, setCreatedEmployee] =
    useState<CreatedEmployeeSummary | null>(null);

  // Audit logs state
  const [auditLogs, setAuditLogs] = useState<AuthAuditLogEntry[]>([]);
  const [auditFilter, setAuditFilter] = useState<"" | AuthAuditEventType>("");
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [logsError, setLogsError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchBranches(controller.signal).then((loaded) => {
      if (loaded.length > 0) setBranches(loaded);
    });
    return () => controller.abort();
  }, []);

  const loadAuditLogs = useCallback(
    async (filterValue: "" | AuthAuditEventType) => {
      setLoadingLogs(true);
      setLogsError(null);
      try {
        const logs = await fetchAuthAuditLogs({
          limit: 50,
          eventType: filterValue,
        });
        setAuditLogs(logs);
      } catch (error) {
        setLogsError(
          error instanceof AuthServiceError
            ? error.message
            : "Unable to load authentication audit logs."
        );
      } finally {
        setLoadingLogs(false);
      }
    },
    []
  );

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    if (tabId === "audit" && auditLogs.length === 0 && !loadingLogs) {
      void loadAuditLogs(auditFilter);
    }
  };

  const handleAuditFilterChange = (nextFilter: "" | AuthAuditEventType) => {
    setAuditFilter(nextFilter);
    void loadAuditLogs(nextFilter);
  };

  const toggleBranch = (branchId: string) => {
    setSelectedBranchIds((prev) =>
      prev.includes(branchId)
        ? prev.filter((id) => id !== branchId)
        : [...prev, branchId]
    );
  };

  const handleCreateEmployee = async (event: FormEvent) => {
    event.preventDefault();
    setCreateError(null);
    setCreatedEmployee(null);

    if (!employeeCode.trim() || !fullName.trim()) {
      setCreateError("Employee code and full name are required.");
      return;
    }

    if (!/^\d{5}$/.test(pin)) {
      setCreateError("Initial employee PIN must be exactly 5 numeric digits.");
      return;
    }

    if (selectedBranchIds.length === 0) {
      setCreateError("Select at least one authorised branch.");
      return;
    }

    setCreating(true);
    try {
      const created = await createEmployeeAccount({
        employeeCode: employeeCode.trim().toUpperCase(),
        fullName: fullName.trim(),
        role,
        pin,
        branchIds: selectedBranchIds,
      });
      setCreatedEmployee(created);
      setEmployeeCode("");
      setFullName("");
      setPin("");
    } catch (error) {
      setCreateError(
        error instanceof AuthServiceError
          ? error.message
          : "Unable to create employee account."
      );
    } finally {
      setCreating(false);
    }
  };

  return (
    <DashboardShell
      workspaceLabel="Boss Controls"
      accentBadge="Executive Access"
      heading="Boss Dashboard"
      subtitle="Manage employee authentication, branch permissions, and review portal security logs across Kyozzi Investment Ltd."
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={handleTabChange}
    >
      {activeTab === "form-structure" && <LoanFormStructureGuide />}

      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* Live KPI Cards (Total Demand, Total Forms, Approved, Pending) + Pending Forms Queue */}
          <BossLoansPanel
            branches={branches}
            overviewMode
            onOpenAllApplications={() => handleTabChange("loans")}
          />

          {/* Active branches directory (live from GET /api/branches) */}
          <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-navy-900">
                Active Branches
              </h2>
              <span className="text-xs font-medium text-emerald-700">
                {branches.length} configured
              </span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {branches.map((branch) => (
                <div
                  key={branch.id}
                  className="flex items-start gap-3 rounded-xl border border-border-subtle bg-surface-page p-4"
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-subtle bg-white text-navy-900"
                    aria-hidden="true"
                  >
                    <Building2 className="h-4 w-4 text-emerald-600" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-navy-900">
                      {branch.name}{" "}
                      <span className="text-xs font-medium text-text-muted">
                        ({branch.code})
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-text-secondary">
                      {branch.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick connected staff & audit links */}
          <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)] sm:p-6">
            <h2 className="text-base font-semibold text-navy-900">
              Staff &amp; Security Controls
            </h2>
            <p className="mt-1 text-xs text-text-secondary sm:text-[13px]">
              Your Boss session is authorised for{" "}
              {session?.employee.authorisedBranchIds.length ?? 0} branch(es) and
              can manage accounts across all four roles.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleTabChange("staff")}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Manage Staff &amp; PINs</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabChange("audit")}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-white px-4 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50"
              >
                <Activity className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <span>Inspect Audit Logs</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "loans" && <BossLoansPanel branches={branches} />}

      {activeTab === "report" && (
        <DisbursementReportPanel branches={branches} showBranchFilter />
      )}

      {activeTab === "staff" && (
        <div className="space-y-6">
          {/* Create Employee Form (live POST /api/auth/employees) */}
          <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)] sm:p-6">
            <div className="flex items-center gap-2.5">
              <UserPlus className="h-5 w-5 text-emerald-600" aria-hidden="true" />
              <h2 className="text-base font-semibold text-navy-900">
                Create Employee Account
              </h2>
            </div>
            <p className="mt-1 text-xs text-text-secondary sm:text-[13px]">
              Assign a unique employee code, role, five-digit PIN, and
              authorised branches. PINs are hashed server-side before storage.
            </p>

            <form onSubmit={handleCreateEmployee} className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="new-employee-code"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Employee Code
                  </label>
                  <input
                    id="new-employee-code"
                    type="text"
                    required
                    value={employeeCode}
                    onChange={(event) => setEmployeeCode(event.target.value)}
                    placeholder="e.g. KYZ-002"
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-strong bg-white px-3.5 text-sm text-navy-900 focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="new-employee-name"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Full Name
                  </label>
                  <input
                    id="new-employee-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder="Staff full name"
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-strong bg-white px-3.5 text-sm text-navy-900 focus:border-emerald-600"
                  />
                </div>

                <div>
                  <label
                    htmlFor="new-employee-role"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Role
                  </label>
                  <select
                    id="new-employee-role"
                    value={role}
                    onChange={(event) =>
                      setRole(event.target.value as EmployeeRole)
                    }
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-strong bg-white px-3 text-sm text-navy-900 focus:border-emerald-600"
                  >
                    {ALL_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="new-employee-pin"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Initial 5-Digit PIN
                  </label>
                  <input
                    id="new-employee-pin"
                    type="password"
                    inputMode="numeric"
                    maxLength={5}
                    required
                    value={pin}
                    onChange={(event) =>
                      setPin(event.target.value.replace(/\D/g, "").slice(0, 5))
                    }
                    placeholder="5 numeric digits"
                    className="mt-1.5 h-11 w-full rounded-lg border border-border-strong bg-white px-3.5 text-sm tracking-widest text-navy-900 placeholder:tracking-normal focus:border-emerald-600"
                  />
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-navy-900">
                  Authorised Branches
                </span>
                <div className="mt-2 flex flex-wrap gap-3">
                  {branches.map((branch) => {
                    const checked = selectedBranchIds.includes(branch.id);
                    return (
                      <label
                        key={branch.id}
                        className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                          checked
                            ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                            : "border-border-subtle bg-surface-page text-text-secondary hover:border-border-strong"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleBranch(branch.id)}
                          className="h-4 w-4 accent-emerald-600"
                        />
                        <span>{branch.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {createError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                    aria-hidden="true"
                  />
                  <span>{createError}</span>
                </div>
              )}

              {createdEmployee && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-emerald-600/25 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">
                      Created {createdEmployee.displayName} (
                      {createdEmployee.employeeCode}) —{" "}
                      {ROLE_LABELS[createdEmployee.role]}
                    </p>
                    <p className="mt-0.5 text-xs text-emerald-800">
                      Employee UUID:{" "}
                      <code className="font-mono">{createdEmployee.id}</code>
                    </p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={creating}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:bg-navy-900/40"
              >
                {creating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Creating Account…</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    <span>Create Employee</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Reset PIN / Unlock / Activate / Deactivate */}
          <StaffAccessTools
            allowStatusChange
            helperNote="As Boss, you can reset PINs, unlock locked accounts, or activate/deactivate any employee account across all branches."
          />
        </div>
      )}

      {activeTab === "audit" && (
        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)] sm:p-6">
          <div className="flex flex-col gap-3 border-b border-border-subtle pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <ShieldCheck
                className="h-5 w-5 text-emerald-600"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-base font-semibold text-navy-900">
                  Authentication Audit Logs
                </h2>
                <p className="text-xs text-text-secondary">
                  Latest security events recorded in Supabase. PIN values are
                  never logged.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="Filter audit events"
                value={auditFilter}
                onChange={(event) =>
                  handleAuditFilterChange(
                    event.target.value as "" | AuthAuditEventType
                  )
                }
                className="h-9 rounded-lg border border-border-strong bg-white px-2.5 text-xs font-medium text-navy-900 focus:border-emerald-600"
              >
                {AUDIT_EVENT_OPTIONS.map((opt) => (
                  <option key={opt.value || "all"} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => loadAuditLogs(auditFilter)}
                disabled={loadingLogs}
                aria-label="Refresh audit logs"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-strong bg-white text-navy-900 transition-colors hover:bg-navy-50 disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loadingLogs ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {logsError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <span>{logsError}</span>
            </div>
          )}

          <div className="mt-4 overflow-x-auto">
            {loadingLogs && auditLogs.length === 0 ? (
              <div className="flex items-center justify-center py-12 text-sm text-text-secondary">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Loading audit events…</span>
              </div>
            ) : auditLogs.length === 0 ? (
              <p className="py-10 text-center text-sm text-text-muted">
                No authentication events matched this filter.
              </p>
            ) : (
              <table className="min-w-full divide-y divide-border-subtle text-left text-xs">
                <thead>
                  <tr className="text-[11px] font-semibold uppercase tracking-[0.05em] text-text-muted">
                    <th className="py-2.5 pr-4">Time</th>
                    <th className="py-2.5 pr-4">Event</th>
                    <th className="py-2.5 pr-4">Branch</th>
                    <th className="py-2.5 pr-4">IP Address</th>
                    <th className="py-2.5">Employee ID</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/70">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="text-text-secondary">
                      <td className="whitespace-nowrap py-2.5 pr-4 tabular-nums">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="whitespace-nowrap py-2.5 pr-4">
                        <span className="inline-flex rounded-md bg-navy-50 px-2 py-0.5 font-medium text-navy-900">
                          {log.eventType}
                        </span>
                      </td>
                      <td className="whitespace-nowrap py-2.5 pr-4">
                        {log.branchId ?? "—"}
                      </td>
                      <td className="whitespace-nowrap py-2.5 pr-4 font-mono text-[11px]">
                        {log.ipAddress ?? "—"}
                      </td>
                      <td className="whitespace-nowrap py-2.5 font-mono text-[11px]">
                        {log.employeeId
                          ? `${log.employeeId.slice(0, 8)}…`
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
