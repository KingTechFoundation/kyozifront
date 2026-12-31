"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  BellRing,
  BookOpenText,
  Building2,
  CheckCircle2,
  ClipboardList,
  Eye,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  Loader2,
  Printer,
  Receipt,
  RefreshCw,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/DashboardShell";
import { DisbursementReportPanel } from "@/components/dashboard/DisbursementReportPanel";
import { ModulePlaceholderCard } from "@/components/dashboard/ModulePlaceholderCard";
import { LoanApplicationDocumentPreview } from "@/components/loan/LoanApplicationDocumentPreview";
import { LoanFormStructureGuide } from "@/components/loan/LoanFormStructureGuide";
import { useAuth } from "@/context/AuthContext";
import { useLoanRealtime } from "@/hooks/useLoanRealtime";
import {
  disburseLoanApplication,
  fetchLoanApplicationById,
  fetchLoanApplications,
} from "@/services/loanService";
import { AuthServiceError } from "@/types/auth";
import type {
  LoanApplicationRecord,
  LoanApplicationStatus,
  LoanApplicationSummary,
} from "@/types/loanApplication";

const STATUS_BADGES: Record<
  LoanApplicationStatus,
  { label: string; className: string }
> = {
  pending_approval: {
    label: "Pending Approval",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  approved: {
    label: "Approved — Ready to Disburse",
    className: "border-emerald-600/25 bg-emerald-50 text-emerald-700",
  },
  disbursed: {
    label: "Disbursed",
    className: "border-navy-600/25 bg-navy-50 text-navy-800",
  },
  rejected: {
    label: "Rejected",
    className: "border-red-200 bg-red-50 text-red-700",
  },
};

function formatUgx(amount: number): string {
  return `${amount.toLocaleString("en-US")} UGX`;
}

interface CashierNotification {
  id: string;
  referenceCode: string;
  clientName: string;
  status: LoanApplicationStatus;
  amount: number;
}

export function CashierDashboard() {
  const { session } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  const [applications, setApplications] = useState<LoanApplicationSummary[]>(
    []
  );
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [disbursingId, setDisbursingId] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const [notifications, setNotifications] = useState<CashierNotification[]>([]);
  const [previewRecord, setPreviewRecord] =
    useState<LoanApplicationRecord | null>(null);
  const [loadingPreviewId, setLoadingPreviewId] = useState<string | null>(null);

  const loadApplications = useCallback(async () => {
    setLoadingList(true);
    setListError(null);
    try {
      const rows = await fetchLoanApplications({ limit: 150 });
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
    void loadApplications();
  }, [loadApplications]);

  // Real-time WebSocket updates: instant notification when Boss approves or rejects!
  const { isConnected: isRealtimeConnected } = useLoanRealtime((event) => {
    const incoming = event.application;

    if (event.type === "loan:deleted") {
      setApplications((prev) =>
        prev.filter((item) => item.id !== incoming.id)
      );
      setPreviewRecord((prev) => (prev?.id === incoming.id ? null : prev));
      return;
    }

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
            disbursedAmount: incoming.disbursedAmount,
            disbursedAt: incoming.disbursedAt,
          }
        : prev
    );

    if (event.type === "loan:reviewed") {
      setNotifications((prev) => [
        {
          id: `${incoming.id}-${event.timestamp}`,
          referenceCode: incoming.referenceCode,
          clientName: incoming.clientName,
          status: incoming.status,
          amount: incoming.principalAmount,
        },
        ...prev.filter((n) => n.referenceCode !== incoming.referenceCode),
      ]);
    }
  });

  const approvedReadyCount = applications.filter(
    (a) => a.status === "approved"
  ).length;

  const navItems: readonly DashboardNavItem[] = [
    { id: "overview", label: "Desk Overview", icon: LayoutDashboard },
    {
      id: "applications",
      label: "Submitted Forms",
      icon: FileText,
      badge: approvedReadyCount,
    },
    { id: "form-structure", label: "Form Structure", icon: BookOpenText },
    { id: "report", label: "End-of-Day Report", icon: FileSpreadsheet },
    { id: "session", label: "Session & Branch", icon: ShieldCheck },
  ];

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

  const handleDisburse = async (app: LoanApplicationSummary) => {
    if (disbursingId) return;
    setDisbursingId(app.id);
    setListError(null);
    setActionSuccess(null);
    try {
      const updated = await disburseLoanApplication(
        app.id,
        app.principalAmount
      );
      setApplications((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setPreviewRecord((prev) =>
        prev && prev.id === updated.id ? updated : prev
      );
      setNotifications((prev) =>
        prev.filter((n) => n.referenceCode !== app.referenceCode)
      );
      setActionSuccess(
        `Disbursed ${formatUgx(updated.disbursedAmount)} to ${updated.clientName} (${updated.referenceCode}). Boss demand updated.`
      );
    } catch (error) {
      setListError(
        error instanceof AuthServiceError
          ? error.message
          : "Unable to record loan disbursement."
      );
    } finally {
      setDisbursingId(null);
    }
  };

  return (
    <DashboardShell
      workspaceLabel="Cashier Desk"
      accentBadge="Counter Operations"
      heading="Cashier Dashboard"
      subtitle="Submit client loan forms, receive instant Boss approvals, disburse funds, and export end-of-day reports."
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(tab) => {
        setPreviewRecord(null);
        setActiveTab(tab);
      }}
    >
      {/* Live Boss Approval / Rejection Notification Banner */}
      {notifications.length > 0 && (
        <div className="mb-5 space-y-2 print:hidden" role="status" aria-live="polite">
          {notifications.map((note) => {
            const approved = note.status === "approved";
            return (
              <div
                key={note.id}
                className={`flex flex-col gap-3 rounded-2xl border p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between ${
                  approved
                    ? "border-emerald-600/30 bg-emerald-50 text-emerald-950"
                    : "border-red-200 bg-red-50 text-red-900"
                }`}
              >
                <div className="flex items-start gap-3">
                  <BellRing
                    className={`mt-0.5 h-5 w-5 shrink-0 ${
                      approved ? "text-emerald-600" : "text-red-600"
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold">
                      {approved
                        ? `Approved by Boss: ${note.clientName} (${note.referenceCode})`
                        : `Rejected by Boss: ${note.clientName} (${note.referenceCode})`}
                    </p>
                    <p className="text-xs opacity-90">
                      {approved
                        ? `${formatUgx(note.amount)} is ready for disbursement.`
                        : "Open Submitted Forms to review remarks."}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab("applications")}
                    className="inline-flex h-9 items-center rounded-lg bg-navy-900 px-3.5 text-xs font-semibold text-white hover:bg-navy-800"
                  >
                    {approved ? "Go to Disburse" : "View Forms"}
                  </button>
                  <button
                    type="button"
                    aria-label="Dismiss notification"
                    onClick={() =>
                      setNotifications((prev) =>
                        prev.filter((n) => n.id !== note.id)
                      )
                    }
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/80 text-navy-900 hover:bg-white"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "form-structure" && <LoanFormStructureGuide />}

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
                {approvedReadyCount > 0 && (
                  <span className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white">
                    {approvedReadyCount}
                  </span>
                )}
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
                <div className="flex flex-wrap items-center gap-2">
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
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 text-xs font-semibold text-navy-900 hover:bg-navy-50"
                  >
                    <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download Form (PDF)</span>
                  </button>
                  {previewRecord.status === "approved" && (
                    <button
                      type="button"
                      onClick={() => void handleDisburse(previewRecord)}
                      disabled={disbursingId === previewRecord.id}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Banknote className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        Disburse {formatUgx(previewRecord.principalAmount)}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-xs print:border-0 print:shadow-none">
                <LoanApplicationDocumentPreview
                  hideToolbar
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
                      Track approvals in real time and disburse Boss-approved
                      loans.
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

              {actionSuccess && (
                <div
                  role="status"
                  className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-600/25 bg-emerald-50 px-3.5 py-3 text-sm text-emerald-900"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                  <span>{actionSuccess}</span>
                </div>
              )}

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
                    {/* Mobile & Touchpad Card View */}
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
                                  ·{" "}
                                  {app.clientType === "old"
                                    ? "Old Client"
                                    : "New Client"}
                                </p>
                              </div>
                              <span
                                className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                              >
                                {badge.label}
                              </span>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5 text-xs">
                              <span className="font-semibold tabular-nums text-navy-900">
                                {formatUgx(app.principalAmount)}
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => void handleOpenPreview(app.id)}
                                  disabled={loadingPreviewId === app.id}
                                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 text-xs font-semibold text-navy-900 hover:bg-navy-50"
                                >
                                  <Eye
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>Preview</span>
                                </button>
                                {app.status === "approved" && (
                                  <button
                                    type="button"
                                    onClick={() => void handleDisburse(app)}
                                    disabled={disbursingId === app.id}
                                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                                  >
                                    <Banknote
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                    <span>Disburse</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop Table View */}
                    <div className="hidden overflow-x-auto md:block">
                      <table className="min-w-full divide-y divide-border-subtle text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="text-[11px] font-semibold uppercase tracking-[0.05em] text-text-muted">
                            <th className="py-2.5 pr-4">Client</th>
                            <th className="py-2.5 pr-4">Loan Amount</th>
                            <th className="py-2.5 pr-4">Status</th>
                            <th className="py-2.5 pr-4">Submitted</th>
                            <th className="py-2.5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-subtle/70">
                          {applications.map((app) => {
                            const badge = STATUS_BADGES[app.status];
                            return (
                              <tr key={app.id} className="text-text-secondary">
                                <td className="py-3 pr-4">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p className="font-semibold text-navy-900">
                                      {app.clientName}
                                    </p>
                                    <span
                                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                        app.clientType === "old"
                                          ? "bg-navy-100 text-navy-800"
                                          : "bg-emerald-50 text-emerald-700"
                                      }`}
                                    >
                                      {app.clientType === "old" ? "Old" : "New"}
                                    </span>
                                  </div>
                                  <p className="text-xs text-text-muted">
                                    <span className="font-mono font-medium text-navy-700">
                                      {app.referenceCode}
                                    </span>{" "}
                                    · {app.clientContacts}
                                  </p>
                                </td>
                                <td className="whitespace-nowrap py-3 pr-4 font-semibold tabular-nums text-navy-900">
                                  {formatUgx(app.principalAmount)}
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
                                  <div className="inline-flex items-center justify-end gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        void handleOpenPreview(app.id)
                                      }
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

                                    {app.status === "approved" && (
                                      <button
                                        type="button"
                                        onClick={() => void handleDisburse(app)}
                                        disabled={disbursingId === app.id}
                                        className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                                      >
                                        {disbursingId === app.id ? (
                                          <Loader2
                                            className="h-3.5 w-3.5 animate-spin"
                                            aria-hidden="true"
                                          />
                                        ) : (
                                          <Banknote
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                          />
                                        )}
                                        <span>Disburse</span>
                                      </button>
                                    )}
                                  </div>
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

      {activeTab === "report" && <DisbursementReportPanel />}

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
