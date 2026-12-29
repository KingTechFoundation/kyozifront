"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Download,
  FileSpreadsheet,
  Loader2,
  Printer,
  RefreshCw,
} from "lucide-react";
import { useLoanRealtime } from "@/hooks/useLoanRealtime";
import { fetchLoanApplications } from "@/services/loanService";
import { AuthServiceError, type Branch } from "@/types/auth";
import type { LoanApplicationSummary } from "@/types/loanApplication";
import { getLocalTodayIsoDate } from "@/utils/ugxWords";

interface DisbursementReportPanelProps {
  branches?: readonly Branch[];
  showBranchFilter?: boolean;
}

function formatUgx(amount: number): string {
  return `${amount.toLocaleString("en-US")} UGX`;
}

function toLocalIsoDate(isoTimestamp: string | null): string {
  if (!isoTimestamp) return "";
  const d = new Date(isoTimestamp);
  if (Number.isNaN(d.getTime())) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function DisbursementReportPanel({
  branches = [],
  showBranchFilter = false,
}: DisbursementReportPanelProps) {
  const [reportDate, setReportDate] = useState(() => getLocalTodayIsoDate());
  const [branchFilter, setBranchFilter] = useState("");
  const [disbursedLoans, setDisbursedLoans] = useState<
    LoanApplicationSummary[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDisbursed = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchLoanApplications({
        status: "disbursed",
        limit: 200,
      });
      setDisbursedLoans(rows);
    } catch (err) {
      setError(
        err instanceof AuthServiceError
          ? err.message
          : "Unable to load end-of-day disbursement report."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDisbursed();
  }, [loadDisbursed]);

  useLoanRealtime((event) => {
    if (event.type === "loan:disbursed") {
      setDisbursedLoans((prev) => {
        const exists = prev.some((item) => item.id === event.application.id);
        if (exists) {
          return prev.map((item) =>
            item.id === event.application.id ? event.application : item
          );
        }
        return [event.application, ...prev];
      });
    } else if (event.type === "loan:deleted") {
      setDisbursedLoans((prev) =>
        prev.filter((item) => item.id !== event.application.id)
      );
    }
  });

  const filtered = disbursedLoans.filter((item) => {
    if (branchFilter && item.branchId !== branchFilter) return false;
    if (reportDate) {
      const day = toLocalIsoDate(item.disbursedAt || item.updatedAt);
      if (day !== reportDate) return false;
    }
    return true;
  });

  const totalDisbursedAmount = filtered.reduce(
    (sum, item) => sum + (item.disbursedAmount || item.principalAmount || 0),
    0
  );
  const newClientsCount = filtered.filter(
    (item) => item.clientType !== "old"
  ).length;
  const oldClientsCount = filtered.filter(
    (item) => item.clientType === "old"
  ).length;

  const handleDownloadCsv = () => {
    const headers = [
      "Reference",
      "Client Name",
      "Client Type",
      "Contacts",
      "Branch",
      "Disbursed Amount (UGX)",
      "Total Repayable (UGX)",
      "Disbursed At",
      "Disbursed By",
    ];

    const escapeCsv = (val: string | number) => {
      const str = String(val ?? "");
      if (str.includes(",") || str.includes('"') || str.includes("\n")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = filtered.map((item) => [
      item.referenceCode,
      item.clientName,
      item.clientType === "old" ? "Old Client" : "New Client",
      item.clientContacts,
      item.branchName,
      item.disbursedAmount || item.principalAmount,
      item.totalRepayable,
      item.disbursedAt ? new Date(item.disbursedAt).toLocaleString() : "",
      item.disbursedByName ?? "",
    ]);

    const csv = [
      headers.map(escapeCsv).join(","),
      ...rows.map((r) => r.map(escapeCsv).join(",")),
      "",
      ["TOTAL CLIENTS", filtered.length, "", "", "TOTAL DISBURSED (UGX)", totalDisbursedAmount]
        .map(escapeCsv)
        .join(","),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kyozzi-disbursement-report-${reportDate || "all"}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Report Controls */}
      <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)] sm:p-6">
        <div className="flex flex-col gap-4 border-b border-border-subtle pb-4 sm:flex-row sm:items-center sm:justify-between print:border-navy-900">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet
              className="h-5 w-5 text-emerald-600"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-base font-semibold text-navy-900">
                End-of-Day Disbursement Report
              </h2>
              <p className="text-xs text-text-secondary">
                Clients disbursed on {reportDate || "all dates"}, amounts, and
                new/old client status.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <label className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-white px-2.5 text-xs font-medium text-navy-900">
              <Calendar className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <input
                type="date"
                aria-label="Report date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="bg-transparent text-xs font-medium text-navy-900 focus:outline-none"
              />
            </label>

            {showBranchFilter && branches.length > 0 && (
              <select
                aria-label="Filter report by branch"
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="h-9 rounded-lg border border-border-strong bg-white px-2.5 text-xs font-medium text-navy-900"
              >
                <option value="">All Branches</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            )}

            <button
              type="button"
              onClick={() => void loadDisbursed()}
              disabled={loading}
              aria-label="Refresh report"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-strong bg-white text-navy-900 transition-colors hover:bg-navy-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={handleDownloadCsv}
              disabled={filtered.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 text-xs font-semibold text-navy-900 transition-colors hover:bg-navy-50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CSV</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              disabled={filtered.length === 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-navy-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-50"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print Report</span>
            </button>
          </div>
        </div>

        {/* Report Summary Strip */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-border-subtle bg-surface-page p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-text-muted">
              Clients Disbursed
            </p>
            <p className="mt-1 text-xl font-bold tabular-nums text-navy-900">
              {filtered.length}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-600/20 bg-emerald-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-emerald-700">
              Total Disbursed
            </p>
            <p className="mt-1 text-lg font-bold tabular-nums text-emerald-800 sm:text-xl">
              {formatUgx(totalDisbursedAmount)}
            </p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-surface-page p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-text-muted">
              New Clients
            </p>
            <p className="mt-1 text-xl font-bold tabular-nums text-navy-900">
              {newClientsCount}
            </p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-surface-page p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-text-muted">
              Old Clients
            </p>
            <p className="mt-1 text-xl font-bold tabular-nums text-navy-900">
              {oldClientsCount}
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
              aria-hidden="true"
            />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-5">
          {loading && disbursedLoans.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-sm text-text-secondary">
              <Loader2
                className="mr-2 h-4 w-4 animate-spin"
                aria-hidden="true"
              />
              <span>Loading disbursement report…</span>
            </div>
          ) : filtered.length === 0 ? (
            <p className="py-10 text-center text-sm text-text-muted">
              No loans were disbursed on {reportDate || "the selected date"}.
            </p>
          ) : (
            <>
              {/* Mobile Card View */}
              <div className="space-y-3 md:hidden">
                {filtered.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-border-subtle bg-surface-page/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-navy-900">
                          {item.clientName}
                        </p>
                        <p className="text-xs text-text-muted">
                          {item.referenceCode} · {item.branchName}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          item.clientType === "old"
                            ? "bg-navy-100 text-navy-800"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {item.clientType === "old" ? "Old Client" : "New Client"}
                      </span>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between border-t border-border-subtle pt-2 text-xs">
                      <span className="font-bold tabular-nums text-emerald-700">
                        {formatUgx(item.disbursedAmount || item.principalAmount)}
                      </span>
                      <span className="text-text-muted">
                        {item.disbursedAt
                          ? new Date(item.disbursedAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : ""}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="min-w-full divide-y divide-border-subtle text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="text-[11px] font-semibold uppercase tracking-[0.05em] text-text-muted">
                      <th className="py-2.5 pr-4">Client Name</th>
                      <th className="py-2.5 pr-4">Client Type</th>
                      <th className="py-2.5 pr-4">Reference</th>
                      <th className="py-2.5 pr-4">Branch</th>
                      <th className="py-2.5 pr-4">Disbursed Amount</th>
                      <th className="py-2.5 pr-4">Time</th>
                      <th className="py-2.5">Disbursed By</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle/70">
                    {filtered.map((item) => (
                      <tr key={item.id} className="text-text-secondary">
                        <td className="py-3 pr-4">
                          <p className="font-semibold text-navy-900">
                            {item.clientName}
                          </p>
                          <p className="text-xs text-text-muted">
                            {item.clientContacts}
                          </p>
                        </td>
                        <td className="whitespace-nowrap py-3 pr-4">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              item.clientType === "old"
                                ? "bg-navy-100 text-navy-800"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {item.clientType === "old"
                              ? "Old Client"
                              : "New Client"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap py-3 pr-4 font-mono text-xs font-semibold text-navy-900">
                          {item.referenceCode}
                        </td>
                        <td className="whitespace-nowrap py-3 pr-4 text-xs">
                          {item.branchName}
                        </td>
                        <td className="whitespace-nowrap py-3 pr-4 font-bold tabular-nums text-emerald-700">
                          {formatUgx(
                            item.disbursedAmount || item.principalAmount
                          )}
                        </td>
                        <td className="whitespace-nowrap py-3 pr-4 text-xs tabular-nums">
                          {item.disbursedAt
                            ? new Date(item.disbursedAt).toLocaleTimeString(
                                [],
                                {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )
                            : "—"}
                        </td>
                        <td className="whitespace-nowrap py-3 text-xs">
                          {item.disbursedByName ?? "—"}
                        </td>
                      </tr>
                    ))}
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
