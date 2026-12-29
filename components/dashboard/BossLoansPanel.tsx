"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  FileCheck2,
  FileText,
  Loader2,
  Printer,
  RefreshCw,
  Trash2,
  XCircle,
} from "lucide-react";
import { LoanApplicationDocumentPreview } from "@/components/loan/LoanApplicationDocumentPreview";
import { LoanApplicationForm } from "@/components/loan/LoanApplicationForm";
import { useLoanRealtime } from "@/hooks/useLoanRealtime";
import {
  deleteLoanApplication,
  fetchLoanApplicationById,
  fetchLoanApplications,
  reviewLoanApplication,
} from "@/services/loanService";
import { AuthServiceError, type Branch } from "@/types/auth";
import type {
  LoanApplicationRecord,
  LoanApplicationStatus,
  LoanApplicationSummary,
} from "@/types/loanApplication";

interface BossLoansPanelProps {
  branches: readonly Branch[];
  overviewMode?: boolean;
  onOpenAllApplications?: () => void;
}

const STATUS_BADGES: Record<
  LoanApplicationStatus,
  { label: string; className: string }
> = {
  pending_approval: {
    label: "Pending",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  approved: {
    label: "Approved (Ready)",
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

export function BossLoansPanel({
  branches,
  overviewMode = false,
  onOpenAllApplications,
}: BossLoansPanelProps) {
  const [allApplications, setAllApplications] = useState<
    LoanApplicationSummary[]
  >([]);
  const [statusFilter, setStatusFilter] = useState<"" | LoanApplicationStatus>(
    overviewMode ? "pending_approval" : ""
  );
  const [branchFilter, setBranchFilter] = useState("");
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  const [selectedRecord, setSelectedRecord] =
    useState<LoanApplicationRecord | null>(null);
  const [loadingAction, setLoadingAction] = useState<{
    id: string;
    type: "preview" | "edit" | "approve" | "reject" | "delete";
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const [reviewNote, setReviewNote] = useState("");
  const [reviewActionBusy, setReviewActionBusy] = useState<
    "approve" | "reject" | "delete" | null
  >(null);
  const [reviewMessage, setReviewMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadApplications = useCallback(async () => {
    setLoadingList(true);
    setListError(null);
    try {
      const rows = await fetchLoanApplications({ limit: 200 });
      setAllApplications(rows);
    } catch (error) {
      setListError(
        error instanceof AuthServiceError
          ? error.message
          : "Unable to load loan applications."
      );
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  // Real-time WebSocket updates: submissions, approvals, disbursements (reduces demand!), & deletions
  const { isConnected: isRealtimeConnected } = useLoanRealtime((event) => {
    const incoming = event.application;
    if (event.type === "loan:deleted") {
      setAllApplications((prev) =>
        prev.filter((item) => item.id !== incoming.id)
      );
      setSelectedRecord((prev) => (prev?.id === incoming.id ? null : prev));
      return;
    }

    setAllApplications((prev) => {
      const exists = prev.some((item) => item.id === incoming.id);
      if (exists) {
        return prev.map((item) => (item.id === incoming.id ? incoming : item));
      }
      return [incoming, ...prev];
    });
  });

  // Total Demand = remaining un-disbursed principal needed (pending + approved).
  // When Cashier disburses a loan, status becomes "disbursed" and Total Demand drops automatically.
  const totalDemand = allApplications
    .filter(
      (item) =>
        item.status === "pending_approval" || item.status === "approved"
    )
    .reduce((sum, item) => sum + (item.principalAmount || 0), 0);

  const totalForms = allApplications.length;
  const approvedForms = allApplications.filter(
    (item) => item.status === "approved" || item.status === "disbursed"
  ).length;
  const pendingForms = allApplications.filter(
    (item) => item.status === "pending_approval"
  ).length;

  const visibleApplications = allApplications.filter((app) => {
    if (statusFilter && app.status !== statusFilter) return false;
    if (branchFilter && app.branchId !== branchFilter) return false;
    return true;
  });

  const handleOpenApplication = async (
    id: string,
    mode: "preview" | "edit"
  ) => {
    setLoadingAction({ id, type: mode });
    setListError(null);
    setReviewMessage(null);
    try {
      const full = await fetchLoanApplicationById(id);
      setSelectedRecord(full);
      setReviewNote(full.approvalNote || "");
      setIsEditing(mode === "edit");
    } catch (error) {
      setListError(
        error instanceof AuthServiceError
          ? error.message
          : "Unable to open loan application."
      );
    } finally {
      setLoadingAction(null);
    }
  };

  const handleRowReview = async (
    id: string,
    referenceCode: string,
    action: "approve" | "reject"
  ) => {
    if (loadingAction) return;
    setLoadingAction({ id, type: action });
    setListError(null);
    try {
      const updated = await reviewLoanApplication(id, action, "");
      setAllApplications((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setReviewMessage({
        type: "success",
        text:
          action === "approve"
            ? `Application ${referenceCode} approved. Cashier has been notified.`
            : `Application ${referenceCode} rejected.`,
      });
    } catch (error) {
      setListError(
        error instanceof AuthServiceError
          ? error.message
          : "Unable to update loan application status."
      );
    } finally {
      setLoadingAction(null);
    }
  };

  const handleDelete = async (id: string, referenceCode: string) => {
    setLoadingAction({ id, type: "delete" });
    setReviewActionBusy("delete");
    setListError(null);
    try {
      await deleteLoanApplication(id);
      setAllApplications((prev) => prev.filter((item) => item.id !== id));
      if (selectedRecord?.id === id) {
        setSelectedRecord(null);
      }
      setConfirmDeleteId(null);
      setReviewMessage({
        type: "success",
        text: `Application ${referenceCode} has been permanently deleted.`,
      });
    } catch (error) {
      setListError(
        error instanceof AuthServiceError
          ? error.message
          : "Unable to delete loan application."
      );
    } finally {
      setLoadingAction(null);
      setReviewActionBusy(null);
    }
  };

  const handleDetailReviewAction = async (action: "approve" | "reject") => {
    if (!selectedRecord || reviewActionBusy) return;
    setReviewActionBusy(action);
    setReviewMessage(null);
    try {
      const updated = await reviewLoanApplication(
        selectedRecord.id,
        action,
        reviewNote.trim()
      );
      setSelectedRecord(updated);
      setAllApplications((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setReviewMessage({
        type: "success",
        text:
          action === "approve"
            ? `Application ${updated.referenceCode} has been approved. Cashier notified instantly.`
            : `Application ${updated.referenceCode} has been marked as rejected.`,
      });
    } catch (error) {
      setReviewMessage({
        type: "error",
        text:
          error instanceof AuthServiceError
            ? error.message
            : "Unable to update loan application status.",
      });
    } finally {
      setReviewActionBusy(null);
    }
  };

  const handleSavedEdit = (updated: LoanApplicationRecord) => {
    setSelectedRecord(updated);
    setIsEditing(false);
    setReviewMessage({
      type: "success",
      text: `Changes to ${updated.referenceCode} saved successfully.`,
    });
    void loadApplications();
  };

  if (selectedRecord && isEditing) {
    return (
      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-surface-page">
        <LoanApplicationForm
          initialRecord={selectedRecord}
          onSaved={handleSavedEdit}
          onCancelEdit={() => setIsEditing(false)}
        />
      </div>
    );
  }

  if (selectedRecord) {
    const badge = STATUS_BADGES[selectedRecord.status];
    return (
      <div className="space-y-4">
        {/* Boss Review, Download Form, Edit & Delete Control Bar */}
        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_12px_rgba(16,42,67,0.04)] print:hidden">
          <div className="flex flex-col gap-4 border-b border-border-subtle pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedRecord(null);
                  setReviewMessage(null);
                  setConfirmDeleteId(null);
                }}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-white px-3.5 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back</span>
              </button>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm font-bold text-navy-900">
                    {selectedRecord.referenceCode}
                  </span>
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      selectedRecord.clientType === "old"
                        ? "bg-navy-100 text-navy-800"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {selectedRecord.clientType === "old"
                      ? "Old Client"
                      : "New Client"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-text-secondary">
                  Client:{" "}
                  <strong className="text-navy-900">
                    {selectedRecord.clientName}
                  </strong>{" "}
                  · {selectedRecord.branchName} · Submitted by{" "}
                  <strong className="text-navy-900">
                    {selectedRecord.submittedByName}
                  </strong>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-white px-3.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-navy-50"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                <span>Download Form (PDF)</span>
              </button>

              <button
                type="button"
                onClick={() => setIsEditing(true)}
                disabled={reviewActionBusy !== null}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-white px-3.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-navy-50 disabled:opacity-50"
              >
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                <span>Edit Form</span>
              </button>

              {confirmDeleteId === selectedRecord.id ? (
                <div className="flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1">
                  <span className="text-xs font-semibold text-red-800">
                    Delete?
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void handleDelete(
                        selectedRecord.id,
                        selectedRecord.referenceCode
                      )
                    }
                    disabled={reviewActionBusy === "delete"}
                    className="rounded bg-red-600 px-2 py-1 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="rounded bg-white px-2 py-1 text-xs font-medium text-navy-900"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(selectedRecord.id)}
                  disabled={reviewActionBusy !== null}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-7">
              <label
                htmlFor="boss-review-note"
                className="block text-xs font-medium text-navy-900 sm:text-sm"
              >
                Approval / Review Note (Optional)
              </label>
              <input
                id="boss-review-note"
                type="text"
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Add remarks for the branch or cashier..."
                className="mt-1.5 h-11 w-full rounded-xl border border-border-strong bg-white px-3.5 text-sm text-navy-900 focus:border-emerald-600"
              />
            </div>

            <div className="flex flex-wrap gap-2.5 sm:col-span-5 sm:justify-end">
              <button
                type="button"
                onClick={() => void handleDetailReviewAction("reject")}
                disabled={
                  reviewActionBusy !== null ||
                  selectedRecord.status === "disbursed"
                }
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50 sm:flex-initial"
              >
                {reviewActionBusy === "reject" ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Reject</span>
              </button>

              <button
                type="button"
                onClick={() => void handleDetailReviewAction("approve")}
                disabled={
                  reviewActionBusy !== null ||
                  selectedRecord.status === "disbursed"
                }
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 disabled:opacity-50 sm:flex-initial"
              >
                {reviewActionBusy === "approve" ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {selectedRecord.status === "approved"
                    ? "Approved"
                    : selectedRecord.status === "disbursed"
                    ? "Already Disbursed"
                    : "Approve Loan"}
                </span>
              </button>
            </div>
          </div>

          {reviewMessage && (
            <div
              role={reviewMessage.type === "error" ? "alert" : "status"}
              className={`mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${
                reviewMessage.type === "success"
                  ? "border-emerald-600/25 bg-emerald-50 text-emerald-900"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <span>{reviewMessage.text}</span>
            </div>
          )}
        </div>

        {/* Form-only printable document */}
        <div className="overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-xs print:border-0 print:shadow-none">
          <LoanApplicationDocumentPreview
            hideToolbar
            branch={{
              id: selectedRecord.branchId,
              name: selectedRecord.branchName,
              code: selectedRecord.branchCode,
              description: "",
            }}
            page1={selectedRecord.page1}
            page2={selectedRecord.page2}
            page3={selectedRecord.page3}
            page4={selectedRecord.page4}
            page5={selectedRecord.page5}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 4 Live KPI Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-text-muted">
              Total Demand
            </span>
            <span
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-50 text-navy-900"
              aria-hidden="true"
            >
              <Banknote className="h-4 w-4 text-emerald-600" />
            </span>
          </div>
          <p className="mt-3 text-xl font-bold tracking-tight tabular-nums text-navy-900 sm:text-2xl">
            {formatUgx(totalDemand)}
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            Remaining un-disbursed principal
          </p>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-text-muted">
              Total Forms
            </span>
            <span
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-50 text-navy-900"
              aria-hidden="true"
            >
              <FileText className="h-4 w-4 text-navy-800" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums text-navy-900">
            {totalForms}
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            All submitted loan applications
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-600/20 bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-emerald-700">
              Forms Approved
            </span>
            <span
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700"
              aria-hidden="true"
            >
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums text-emerald-700">
            {approvedForms}
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            Approved &amp; disbursed loans
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-amber-800">
              Pending Approval
            </span>
            <span
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700"
              aria-hidden="true"
            >
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-bold tabular-nums text-amber-800">
            {pendingForms}
          </p>
          <p className="mt-1 text-xs text-text-secondary">
            Awaiting Boss review
          </p>
        </div>
      </div>

      {/* Applications List */}
      <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)] sm:p-6">
        <div className="flex flex-col gap-3 border-b border-border-subtle pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <FileCheck2
              className="h-5 w-5 text-emerald-600"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base font-semibold text-navy-900">
                {overviewMode && statusFilter === "pending_approval"
                  ? "Forms Awaiting Approval"
                  : "All Loan Applications"}
              </h2>
              <p className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                <span>
                  Preview, edit, approve, reject, or delete submitted forms.
                </span>
                {isRealtimeConnected && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                    Live
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "" | LoanApplicationStatus)
              }
              className="h-9 rounded-lg border border-border-strong bg-white px-2.5 text-xs font-medium text-navy-900 focus:border-emerald-600"
            >
              <option value="">All Statuses ({totalForms})</option>
              <option value="pending_approval">
                Pending ({pendingForms})
              </option>
              <option value="approved">Approved (Ready)</option>
              <option value="disbursed">Disbursed</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              aria-label="Filter by branch"
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="h-9 rounded-lg border border-border-strong bg-white px-2.5 text-xs font-medium text-navy-900 focus:border-emerald-600"
            >
              <option value="">All Branches</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => void loadApplications()}
              disabled={loadingList}
              aria-label="Refresh loan applications"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-strong bg-white text-navy-900 transition-colors hover:bg-navy-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loadingList ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
            </button>

            {overviewMode && onOpenAllApplications && (
              <button
                type="button"
                onClick={onOpenAllApplications}
                className="inline-flex h-9 items-center rounded-lg border border-border-strong bg-white px-3 text-xs font-semibold text-navy-900 transition-colors hover:bg-navy-50"
              >
                Full Queue
              </button>
            )}
          </div>
        </div>

        {reviewMessage && (
          <div
            role={reviewMessage.type === "error" ? "alert" : "status"}
            className={`mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${
              reviewMessage.type === "success"
                ? "border-emerald-600/25 bg-emerald-50 text-emerald-900"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <span>{reviewMessage.text}</span>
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
          {loadingList && allApplications.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-sm text-text-secondary">
              <Loader2
                className="mr-2 h-4 w-4 animate-spin"
                aria-hidden="true"
              />
              <span>Loading loan applications…</span>
            </div>
          ) : visibleApplications.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm text-text-muted">
                {statusFilter === "pending_approval"
                  ? "No pending loan applications right now."
                  : "No loan applications match the selected filters."}
              </p>
              {statusFilter !== "" && allApplications.length > 0 && (
                <button
                  type="button"
                  onClick={() => setStatusFilter("")}
                  className="mt-2 text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Show all {allApplications.length} applications
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Mobile & Touchpad Card View */}
              <div className="space-y-3 md:hidden">
                {visibleApplications.map((app) => {
                  const badge = STATUS_BADGES[app.status];
                  const isBusy = loadingAction?.id === app.id;
                  return (
                    <div
                      key={app.id}
                      className="rounded-xl border border-border-subtle bg-surface-page/70 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="truncate text-base font-semibold text-navy-900">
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
                          <p className="mt-0.5 text-xs text-text-muted">
                            <span className="font-mono font-medium text-navy-700">
                              {app.referenceCode}
                            </span>{" "}
                            · {app.branchName}
                          </p>
                        </div>
                        <span
                          className={`inline-flex shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                        >
                          {badge.label}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-2.5 text-xs">
                        <div>
                          <span className="text-text-muted">Loan Needed: </span>
                          <strong className="tabular-nums text-navy-900">
                            {formatUgx(app.principalAmount)}
                          </strong>
                        </div>
                        <span className="text-text-muted">
                          {new Date(app.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void handleOpenApplication(app.id, "preview")
                          }
                          disabled={isBusy}
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 text-xs font-semibold text-navy-900 transition-colors hover:bg-navy-50 disabled:opacity-50"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Preview</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void handleOpenApplication(app.id, "edit")
                          }
                          disabled={isBusy}
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 text-xs font-semibold text-navy-900 transition-colors hover:bg-navy-50 disabled:opacity-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            void handleRowReview(
                              app.id,
                              app.referenceCode,
                              "approve"
                            )
                          }
                          disabled={
                            isBusy ||
                            app.status === "approved" ||
                            app.status === "disbursed"
                          }
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <CheckCircle2
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          <span>
                            {app.status === "approved" ||
                            app.status === "disbursed"
                              ? "Approved"
                              : "Approve"}
                          </span>
                        </button>

                        {confirmDeleteId === app.id ? (
                          <button
                            type="button"
                            onClick={() =>
                              void handleDelete(app.id, app.referenceCode)
                            }
                            disabled={isBusy}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-700"
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(app.id)}
                            disabled={isBusy}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        )}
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
                      <th className="py-2.5 pr-4">Client Name</th>
                      <th className="py-2.5 pr-4">Loan Needed</th>
                      <th className="py-2.5 pr-4">Branch</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle/70">
                    {visibleApplications.map((app) => {
                      const badge = STATUS_BADGES[app.status];
                      const isBusy = loadingAction?.id === app.id;
                      return (
                        <tr key={app.id} className="text-text-secondary">
                          <td className="py-3.5 pr-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold text-navy-900">
                                {app.clientName}
                              </p>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                  app.clientType === "old"
                                    ? "bg-navy-100 text-navy-800"
                                    : "bg-emerald-50 text-emerald-700"
                                }`}
                              >
                                {app.clientType === "old"
                                  ? "Old Client"
                                  : "New Client"}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-text-muted">
                              <span className="font-mono font-medium text-navy-700">
                                {app.referenceCode}
                              </span>{" "}
                              · {app.clientContacts} ·{" "}
                              {new Date(app.createdAt).toLocaleDateString()}
                            </p>
                          </td>

                          <td className="whitespace-nowrap py-3.5 pr-4">
                            <p className="font-semibold tabular-nums text-navy-900">
                              {formatUgx(app.principalAmount)}
                            </p>
                            <p className="text-[11px] tabular-nums text-text-muted">
                              Repay: {formatUgx(app.totalRepayable)}
                            </p>
                          </td>

                          <td className="whitespace-nowrap py-3.5 pr-4 text-xs">
                            {app.branchName}
                          </td>

                          <td className="whitespace-nowrap py-3.5 pr-4">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </td>

                          <td className="whitespace-nowrap py-3.5 text-right">
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleOpenApplication(app.id, "preview")
                                }
                                disabled={isBusy}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-strong bg-white px-2.5 text-xs font-medium text-navy-900 transition-colors hover:bg-navy-50 disabled:opacity-50"
                              >
                                {isBusy && loadingAction?.type === "preview" ? (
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

                              <button
                                type="button"
                                onClick={() =>
                                  void handleOpenApplication(app.id, "edit")
                                }
                                disabled={isBusy}
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-strong bg-white px-2.5 text-xs font-medium text-navy-900 transition-colors hover:bg-navy-50 disabled:opacity-50"
                              >
                                {isBusy && loadingAction?.type === "edit" ? (
                                  <Loader2
                                    className="h-3.5 w-3.5 animate-spin"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Edit3
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                )}
                                <span>Edit</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  void handleRowReview(
                                    app.id,
                                    app.referenceCode,
                                    "approve"
                                  )
                                }
                                disabled={
                                  isBusy ||
                                  app.status === "approved" ||
                                  app.status === "disbursed"
                                }
                                className="inline-flex h-8 items-center gap-1 rounded-lg bg-emerald-600 px-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <CheckCircle2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>
                                  {app.status === "approved" ||
                                  app.status === "disbursed"
                                    ? "Approved"
                                    : "Approve"}
                                </span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  void handleRowReview(
                                    app.id,
                                    app.referenceCode,
                                    "reject"
                                  )
                                }
                                disabled={
                                  isBusy ||
                                  app.status === "rejected" ||
                                  app.status === "disbursed"
                                }
                                className="inline-flex h-8 items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <XCircle
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>Reject</span>
                              </button>

                              {confirmDeleteId === app.id ? (
                                <span className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2 py-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleDelete(
                                        app.id,
                                        app.referenceCode
                                      )
                                    }
                                    className="text-[11px] font-bold text-red-700 hover:underline"
                                  >
                                    Confirm
                                  </button>
                                  <span className="text-red-300">|</span>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="text-[11px] font-medium text-navy-900 hover:underline"
                                  >
                                    Cancel
                                  </button>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(app.id)}
                                  disabled={isBusy}
                                  aria-label={`Delete ${app.referenceCode}`}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 transition-colors hover:bg-red-100 disabled:opacity-50"
                                >
                                  <Trash2
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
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
    </div>
  );
}
