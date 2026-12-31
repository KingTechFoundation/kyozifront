"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  KeyRound,
  Loader2,
  Power,
  RefreshCw,
  Unlock,
} from "lucide-react";
import {
  fetchStaffEmployees,
  resetEmployeePinById,
  unlockEmployeeById,
  updateEmployeeActiveStatus,
} from "@/services/adminAuthService";
import {
  AuthServiceError,
  ROLE_LABELS,
  type StaffEmployeeRecord,
} from "@/types/auth";

interface StaffAccessToolsProps {
  /** Boss can activate/deactivate accounts; supervisors can only reset PIN / unlock. */
  allowStatusChange: boolean;
  helperNote: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function StaffAccessTools({
  allowStatusChange,
  helperNote,
}: StaffAccessToolsProps) {
  const [targetId, setTargetId] = useState("");
  const [newPin, setNewPin] = useState("");
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [employees, setEmployees] = useState<StaffEmployeeRecord[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(true);
  const [staffError, setStaffError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadStaff = useCallback(async () => {
    setLoadingStaff(true);
    setStaffError(null);
    try {
      const rows = await fetchStaffEmployees();
      setEmployees(rows);
    } catch (error) {
      setStaffError(
        error instanceof AuthServiceError
          ? error.message
          : "Unable to load the staff directory."
      );
    } finally {
      setLoadingStaff(false);
    }
  }, []);

  useEffect(() => {
    void loadStaff();
  }, [loadStaff]);

  const copyUuid = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1600);
    } catch {
      setTargetId(id);
      setFeedback({
        type: "error",
        message: "Could not copy automatically. The UUID is selected in the field below.",
      });
    }
  };

  const validateId = (): string | null => {
    const cleaned = targetId.trim();
    if (!UUID_REGEX.test(cleaned)) {
      setFeedback({
        type: "error",
        message: "Please enter a valid employee UUID.",
      });
      return null;
    }
    return cleaned;
  };

  const handleResetPin = async (event: FormEvent) => {
    event.preventDefault();
    setFeedback(null);
    const id = validateId();
    if (!id) return;

    if (!/^\d{5}$/.test(newPin)) {
      setFeedback({
        type: "error",
        message: "New PIN must contain exactly 5 numeric digits.",
      });
      return;
    }

    setBusyAction("reset-pin");
    try {
      await resetEmployeePinById(id, newPin);
      setNewPin("");
      setFeedback({
        type: "success",
        message:
          "Employee PIN reset successfully. All previous active sessions have been revoked.",
      });
      void loadStaff();
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof AuthServiceError
            ? error.message
            : "Unable to reset employee PIN.",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleUnlock = async () => {
    setFeedback(null);
    const id = validateId();
    if (!id) return;

    setBusyAction("unlock");
    try {
      await unlockEmployeeById(id);
      setFeedback({
        type: "success",
        message: "Employee account unlocked and failed attempt counters cleared.",
      });
      void loadStaff();
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof AuthServiceError
            ? error.message
            : "Unable to unlock employee account.",
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleStatusChange = async (isActive: boolean) => {
    setFeedback(null);
    const id = validateId();
    if (!id) return;

    setBusyAction(isActive ? "activate" : "deactivate");
    try {
      await updateEmployeeActiveStatus(id, isActive);
      setFeedback({
        type: "success",
        message: isActive
          ? "Employee account activated."
          : "Employee account deactivated and all active sessions revoked.",
      });
      void loadStaff();
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof AuthServiceError
            ? error.message
            : "Unable to update employee status.",
      });
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_2px_10px_rgba(16,42,67,0.03)] sm:p-6">
      <h2 className="text-base font-semibold text-navy-900">
        PIN Reset &amp; Account Recovery
      </h2>
      <p className="mt-1 text-xs leading-relaxed text-text-secondary sm:text-[13px]">
        {helperNote}
      </p>

      <div className="mt-5 space-y-4">
        <div className="rounded-xl border border-border-subtle bg-surface-page p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-navy-900">
                Staff accounts
              </h3>
              <p className="text-xs text-text-secondary">
                Every employee UUID is shown in full. Choose one to reset or
                change the PIN.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadStaff()}
              disabled={loadingStaff}
              aria-label="Refresh staff list"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border-strong bg-white text-navy-900 hover:bg-navy-50 disabled:opacity-50"
            >
              <RefreshCw
                className={`h-4 w-4 ${loadingStaff ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
            </button>
          </div>

          {staffError && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {staffError}
            </p>
          )}

          {loadingStaff && employees.length === 0 ? (
            <p className="mt-4 flex items-center text-sm text-text-secondary">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              Loading staff…
            </p>
          ) : employees.length === 0 && !staffError ? (
            <p className="mt-4 text-sm text-text-muted">No staff accounts yet.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {employees.map((employee) => {
                const selected = targetId.trim() === employee.id;
                return (
                  <li
                    key={employee.id}
                    className={`rounded-xl border bg-white p-3 sm:p-4 ${
                      selected
                        ? "border-emerald-600"
                        : "border-border-subtle"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-navy-900">
                          {employee.displayName}
                        </p>
                        <p className="text-xs text-text-secondary">
                          {employee.employeeCode} ·{" "}
                          {ROLE_LABELS[employee.role] ?? employee.role}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            employee.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {employee.isActive ? "Active" : "Deactivated"}
                        </span>
                        {employee.isLocked && (
                          <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                            Locked
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="mt-2 break-all font-mono text-[12px] leading-relaxed text-navy-900 sm:text-[13px]">
                      {employee.id}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTargetId(employee.id);
                          setFeedback(null);
                        }}
                        className="inline-flex h-9 items-center rounded-lg bg-navy-900 px-3 text-xs font-semibold text-white hover:bg-navy-800"
                      >
                        Use for PIN reset
                      </button>
                      <button
                        type="button"
                        onClick={() => void copyUuid(employee.id)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 text-xs font-semibold text-navy-900 hover:bg-navy-50"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        {copiedId === employee.id ? "Copied" : "Copy UUID"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div>
          <label
            htmlFor="target-employee-id"
            className="block text-sm font-medium text-navy-900"
          >
            Employee ID (UUID)
          </label>
          <input
            id="target-employee-id"
            type="text"
            value={targetId}
            onChange={(event) => {
              setTargetId(event.target.value);
              if (feedback) setFeedback(null);
            }}
            placeholder="e.g. 00000000-0000-0000-0000-000000000000"
            className="mt-1.5 h-11 w-full rounded-lg border border-border-strong bg-white px-3.5 font-mono text-xs text-navy-900 placeholder:font-sans placeholder:text-text-muted/70 focus:border-emerald-600 sm:text-sm"
          />
        </div>

        <form onSubmit={handleResetPin} className="grid gap-3 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <label
              htmlFor="reset-employee-pin"
              className="block text-sm font-medium text-navy-900"
            >
              New 5-Digit PIN
            </label>
            <input
              id="reset-employee-pin"
              type="password"
              inputMode="numeric"
              maxLength={5}
              value={newPin}
              onChange={(event) =>
                setNewPin(event.target.value.replace(/\D/g, "").slice(0, 5))
              }
              placeholder="Enter 5 digits"
              className="mt-1.5 h-11 w-full rounded-lg border border-border-strong bg-white px-3.5 text-sm tracking-widest text-navy-900 placeholder:tracking-normal placeholder:text-text-muted/70 focus:border-emerald-600"
            />
          </div>
          <div className="flex items-end sm:col-span-5">
            <button
              type="submit"
              disabled={busyAction !== null}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:bg-navy-900/40"
            >
              {busyAction === "reset-pin" ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <KeyRound className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Reset PIN</span>
            </button>
          </div>
        </form>

        <div className="flex flex-wrap gap-2.5 border-t border-border-subtle pt-4">
          <button
            type="button"
            onClick={handleUnlock}
            disabled={busyAction !== null}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-white px-4 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busyAction === "unlock" ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Unlock className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            )}
            <span>Unlock Account</span>
          </button>

          {allowStatusChange && (
            <>
              <button
                type="button"
                onClick={() => handleStatusChange(true)}
                disabled={busyAction !== null}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-emerald-600/30 bg-emerald-50 px-4 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busyAction === "activate" ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Power className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Activate</span>
              </button>
              <button
                type="button"
                onClick={() => handleStatusChange(false)}
                disabled={busyAction !== null}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 text-sm font-medium text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busyAction === "deactivate" ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Power className="h-4 w-4" aria-hidden="true" />
                )}
                <span>Deactivate</span>
              </button>
            </>
          )}
        </div>

        {feedback && (
          <div
            role={feedback.type === "error" ? "alert" : "status"}
            className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm ${
              feedback.type === "success"
                ? "border-emerald-600/25 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
            )}
            <span>{feedback.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
