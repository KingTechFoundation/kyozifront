"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  Building2,
  ClipboardList,
  Eye,
  FilePlus2,
  FileText,
  LayoutDashboard,
  Loader2,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/DashboardShell";
import { ModulePlaceholderCard } from "@/components/dashboard/ModulePlaceholderCard";
import { LoanApplicationDocumentPreview } from "@/components/loan/LoanApplicationDocumentPreview";
import { useAuth } from "@/context/AuthContext";
import { useLoanRealtime } from "@/hooks/useLoanRealtime";
import {
  fetchLoanApplicationById,
  fetchLoanApplications,
} from "@/services/loanService";
import { AuthServiceError } from "@/types/auth";
import type {
  LoanApplicationRecord,
  LoanApplicationStatus,
  LoanApplicationSummary,
} from "@/types/loanApplication";

const NAV_ITEMS: readonly DashboardNavItem[] = [
  { id: "overview", label: "Desk Overview", icon: LayoutDashboard },
  { id: "applications", label: "Submitted Forms", icon: FileText },
  { id: "session", label: "Session & Branch", icon: ShieldCheck },
];

const STATUS_BADGES: Record<
  LoanApplicationStatus,
  { label: string; className: string }
> = {
  pending_approval: {
    label: "Pending Approval",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  approved: {
    label: "Approved",
    className: "border-emerald-600/25 bg-emerald-50 text-emerald-700",
  },
  rejected: {
    label: "Rejected",
    className: "border-red-200 bg-red-50 text-red-700",
  },
};

function formatUgx(amount: number): string {
  return `${amount.toLocaleString("en-US")} UGX`;
}

export function CashierDashboard() {
  const { session } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  const [applications, setApplications] = useState<LoanApplicationSummary[]>(
    []
  );
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [previewRecord, setPreviewRecord] =
    useState<LoanApplicationRecord | null>(null);
  const [loadingPreviewId, setLoadingPreviewId] = useState<string | null>(null);

  const loadApplications = useCallback(async () => {
    setLoadingList(true);
    setListError(null);
    try {
      const rows = await fetchLoanApplications({ limit: 100 });
      setApplications(rows);
    } catch (error) {
      setListError(
        error instanceof AuthServiceError
          ? error.message
          : "Unable to load submitted loan applications."
      );
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "applications") {
      void loadApplications();
    }
  }, [activeTab, loadApplications]);

  // Real-time WebSocket updates so approval/rejection reflects immediately
  const { isConnected: isRealtimeConnected } = useLoanRealtime((event) => {
    const incoming = event.application;
    setApplications((prev) => {
      const exists = prev.some((item) => item.id === incoming.id);
      if (exists) {
        return prev.map((item) => (item.id === incoming.id ? incoming : item));
      }
      return [incoming, ...prev];
    });
    setPreviewRecord((prev) =>
      prev && prev.id === incoming.id
        ? {
            ...prev,
            status: incoming.status,
            approvedAt: incoming.approvedAt,
            rejectedAt: incoming.rejectedAt,
          }
        : prev
    );
  });

  const handleOpenPreview = async (id: string) => {
    setLoadingPreviewId(id);
    setListError(null);
    try {
      const full = await fetchLoanApplicationById(id);
      setPreviewRecord(full);
    } catch (error) {
      setListError(
        error instanceof AuthServiceError
          ? error.message
          : "Unable to open loan application preview."
      );
    } finally {
      setLoadingPreviewId(null);
    }
  };

  return (
    <DashboardShell
      workspaceLabel="Cashier Desk"
      accentBadge="Counter Operations"
      heading="Cashier Dashboard"
      subtitle="Branch counter workspace ready for client loan applications, repayment collections, and daily till reconciliation."
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={(tab) => {
        setPreviewRecord(null);
        setActiveTab(tab);
      }}
    >
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)] sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <h2 className="text-base font-semibold text-navy-900">
                Counter Session Active
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-text-secondary">
                You are signed in as a{" "}
                <strong className="text-navy-900">Cashier</strong> at{" "}
                <strong className="text-navy-900">{session?.branch.name}</strong>.
                Hand the office touchpad to the client to begin a new digital
                loan application.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 sm:shrink-0">
              <Link
                href="/dashboard/cashier/apply-loan"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
              >
                <FilePlus2 className="h-5 w-5" aria-hidden="true" />
                <span>Apply Loan</span>
              </Link>
              <button
                type="button"
                onClick={() => setActiveTab("applications")}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border-strong bg-white px-4 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50"
              >
                <FileText className="h-4 w-4 text-navy-700" aria-hidden="true" />
                <span>Submitted Forms</span>
              </button>
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.06em] text-text-muted">
              Upcoming Cashier Modules
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <ModulePlaceholderCard
                icon={Banknote}
                title="Repayment Collections"
                description="Record verified loan repayments and counter transactions for your assigned branch."
              />
              <ModulePlaceholderCard
                icon={Receipt}
                title="Digital Receipts"
                description="Generate and review payment receipts tied to authorised branch records."
              />
              <ModulePlaceholderCard
                icon={Wallet}
                title="Daily Till Summary"
                description="Prepare opening and closing cash reconciliation logs for supervisor review."
              />
              <ModulePlaceholderCard
                icon={ClipboardList}
                title="Counter Activity Log"
                description="Review your branch counter entries completed during the active shift."
              />
            </div>
          </div>
        </div>
      )}

      {activeTab === "applications" && (
        <div className="space-y-4">
          {previewRecord ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-white p-4 shadow-2xs print:hidden">
                <button
                  type="button"
                  onClick={() => setPreviewRecord(null)}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-white px-3.5 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back to Submitted Forms</span>
                </button>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-navy-900">
                    {previewRecord.referenceCode}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_BADGES[previewRecord.status].className
                    }`}
                  >
                    {STATUS_BADGES[previewRecord.status].label}
                  </span>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-xs print:border-0 print:shadow-none">
                <LoanApplicationDocumentPreview
                  branch={{
                    id: previewRecord.branchId,
                    name: previewRecord.branchName,
                    code: previewRecord.branchCode,
                    description: "",
                  }}
                  page1={previewRecord.page1}
                  page2={previewRecord.page2}
                  page3={previewRecord.page3}
                  page4={previewRecord.page4}
                  page5={previewRecord.page5}
                />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
                <div>
                  <h2 className="text-base font-semibold text-navy-900">
                    Submitted Loan Applications
                  </h2>
                  <p className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                    <span>
                      Applications submitted from your counter account, awaiting
                      or reviewed by the Boss.
                    </span>
                    {isRealtimeConnected && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                        Live
                      </span>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void loadApplications()}
                    disabled={loadingList}
                    aria-label="Refresh submitted forms"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-strong bg-white text-navy-900 transition-colors hover:bg-navy-50 disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${loadingList ? "animate-spin" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                  <Link
                    href="/dashboard/cashier/apply-loan"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                  >
                    <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                    <span>New Application</span>
                  </Link>
                </div>
              </div>

              {listError && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                    aria-hidden="true"
                  />
                  <span>{listError}</span>
                </div>
              )}

              <div className="mt-4">
                {loadingList && applications.length === 0 ? (
                  <div className="flex items-center justify-center py-12 text-sm text-text-secondary">
                    <Loader2
                      className="mr-2 h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Loading submitted applications…</span>
                  </div>
                ) : applications.length === 0 ? (
                  <div className="py-12 text-center">
                    <p className="text-sm text-text-muted">
                      No loan applications submitted yet.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Mobile & Touchpad Card View (< md) */}
                    <div className="space-y-3 md:hidden">
                      {applications.map((app) => {
                        const badge = STATUS_BADGES[app.status];
                        return (
                          <div
                            key={app.id}
                            className="rounded-xl border border-border-subtle bg-surface-page/70 p-4"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="truncate text-base font-semibold text-navy-900">
                                  {app.clientName}
                                </p>
                                <p className="mt-0.5 text-xs text-text-muted">
                                  <span className="font-mono font-medium text-navy-700">
                                    {app.referenceCode}
                                  </span>{" "}
                                  · {app.clientContacts}
                                </p>
                              </div>
                              <span
                                className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                              >
                                {badge.label}
                              </span>
                            </div>

                            <div className="mt-3 flex items-center justify-between border-t border-border-subtle pt-2.5 text-xs">
                              <span className="font-semibold tabular-nums text-navy-900">
                                {formatUgx(app.totalRepayable)}
                              </span>
                              <button
                                type="button"
                                onClick={() => void handleOpenPreview(app.id)}
                                disabled={loadingPreviewId === app.id}
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 text-xs font-semibold text-navy-900 transition-colors hover:bg-navy-50 disabled:opacity-50"
                              >
                                {loadingPreviewId === app.id ? (
                                  <Loader2
                                    className="h-3.5 w-3.5 animate-spin"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Eye
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                )}
                                <span>Preview</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop Table View (>= md) */}
                    <div className="hidden overflow-x-auto md:block">
                      <table className="min-w-full divide-y divide-border-subtle text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="text-[11px] font-semibold uppercase tracking-[0.05em] text-text-muted">
                            <th className="py-2.5 pr-4">Reference</th>
                            <th className="py-2.5 pr-4">Client</th>
                            <th className="py-2.5 pr-4">Total Repayable</th>
                            <th className="py-2.5 pr-4">Status</th>
                            <th className="py-2.5 pr-4">Submitted</th>
                            <th className="py-2.5 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-subtle/70">
                          {applications.map((app) => {
                            const badge = STATUS_BADGES[app.status];
                            return (
                              <tr key={app.id} className="text-text-secondary">
                                <td className="whitespace-nowrap py-3 pr-4 font-mono text-xs font-semibold text-navy-900">
                                  {app.referenceCode}
                                </td>
                                <td className="py-3 pr-4">
                                  <p className="font-semibold text-navy-900">
                                    {app.clientName}
                                  </p>
                                  <p className="text-xs text-text-muted">
                                    {app.clientContacts}
                                  </p>
                                </td>
                                <td className="whitespace-nowrap py-3 pr-4 font-semibold tabular-nums text-navy-900">
                                  {formatUgx(app.totalRepayable)}
                                </td>
                                <td className="whitespace-nowrap py-3 pr-4">
                                  <span
                                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                                  >
                                    {badge.label}
                                  </span>
                                </td>
                                <td className="whitespace-nowrap py-3 pr-4 text-xs tabular-nums">
                                  {new Date(app.createdAt).toLocaleDateString()}
                                </td>
                                <td className="whitespace-nowrap py-3 text-right">
                                  <button
                                    type="button"
                                    onClick={() => void handleOpenPreview(app.id)}
                                    disabled={loadingPreviewId === app.id}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 text-xs font-medium text-navy-900 transition-colors hover:bg-navy-50 disabled:opacity-50"
                                  >
                                    {loadingPreviewId === app.id ? (
                                      <Loader2
                                        className="h-3.5 w-3.5 animate-spin"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <Eye
                                        className="h-3.5 w-3.5"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span>Preview</span>
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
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
                Cashier — Counter Operations
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-text-muted">
            Need a PIN reset or branch access update? Ask your branch Supervisor
            or Boss.
          </p>
        </div>
      )}
    </DashboardShell>
  );
}
