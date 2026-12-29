"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Loader2,
  Power,
  Unlock,
} from "lucide-react";
import {
  resetEmployeePinById,
  unlockEmployeeById,
  updateEmployeeActiveStatus,
} from "@/services/adminAuthService";
import { AuthServiceError } from "@/types/auth";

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
            className="mt-1.5 h-11 w-full rounded-lg border border-border-strong bg-white px-3.5 text-sm text-navy-900 placeholder:text-text-muted/70 focus:border-emerald-600"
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
