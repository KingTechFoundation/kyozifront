"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Loader2,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { PinInput } from "@/components/PinInput";
import { useAuth } from "@/context/AuthContext";
import { isDevMockAuthEnabled } from "@/services/authService";
import { AuthServiceError, type AuthSession, type Branch } from "@/types/auth";

interface LoginCardProps {
  selectedBranch: Branch | null;
  onRequestBranchFocus: () => void;
  onLoginSuccess: (session: AuthSession) => void;
}

export function LoginCard({
  selectedBranch,
  onRequestBranchFocus,
  onLoginSuccess,
}: LoginCardProps) {
  const { signIn, isAuthenticating } = useAuth();
  const [pin, setPin] = useState("");
  const [validationError, setValidationError] = useState<string | undefined>();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const mockEnabled = isDevMockAuthEnabled();
  const canSubmit =
    selectedBranch !== null && pin.length === 5 && !isAuthenticating;

  const handlePinChange = (nextPin: string) => {
    setPin(nextPin);
    if (validationError && nextPin.length === 5) {
      setValidationError(undefined);
    }
    if (submitError) {
      setSubmitError(null);
    }
  };

  const handleIncompleteBlur = () => {
    if (pin.length > 0 && pin.length < 5) {
      setValidationError("Please enter all 5 digits of your employee PIN.");
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isAuthenticating) return;

    if (!selectedBranch) {
      setSubmitError("Please select your designated branch before signing in.");
      onRequestBranchFocus();
      return;
    }

    if (!/^\d{5}$/.test(pin)) {
      setValidationError("Please enter all 5 digits of your employee PIN.");
      return;
    }

    setValidationError(undefined);
    setSubmitError(null);

    try {
      const session = await signIn(pin, selectedBranch);
      setPin("");
      onLoginSuccess(session);
    } catch (error) {
      if (error instanceof AuthServiceError) {
        setSubmitError(error.message);
      } else {
        setSubmitError(
          "An unexpected error occurred while signing in. Please try again."
        );
      }
      // Clear entered PIN after a failed attempt for security on shared branch terminals.
      setPin("");
    }
  };

  return (
    <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-[0_6px_24px_rgba(16,42,67,0.06)] sm:p-7">
      <div className="border-b border-border-subtle pb-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-xl font-semibold tracking-[-0.02em] text-navy-900 sm:text-2xl">
            Welcome Back
          </h3>
          <span
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-900"
            aria-hidden="true"
          >
            <Lock className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-1.5 text-sm text-text-secondary">
          Sign in to access your Kyozzi Investment workspace.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
        {/* Selected branch indicator */}
        <div>
          <span className="text-sm font-medium text-navy-900">
            Selected Branch
          </span>
          {selectedBranch ? (
            <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-emerald-600/25 bg-emerald-50/75 px-3.5 py-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy-900">
                    {selectedBranch.name}
                  </p>
                  <p className="text-[11px] text-emerald-700">
                    Ready for PIN verification
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onRequestBranchFocus}
                disabled={isAuthenticating}
                className="shrink-0 rounded-md px-2.5 py-1 text-xs font-medium text-navy-800 transition-colors hover:bg-white hover:text-navy-900 disabled:pointer-events-none disabled:opacity-50"
              >
                Change
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onRequestBranchFocus}
              className="mt-2 flex w-full items-center gap-2.5 rounded-xl border border-dashed border-border-strong bg-surface-page px-3.5 py-3 text-left transition-colors hover:border-navy-700 hover:bg-navy-50/60"
            >
              <Building2
                className="h-4 w-4 shrink-0 text-text-muted"
                aria-hidden="true"
              />
              <span className="text-sm text-text-secondary">
                Select a branch to continue signing in
              </span>
            </button>
          )}
        </div>

        {/* 5-digit PIN entry */}
        <PinInput
          value={pin}
          onChange={handlePinChange}
          disabled={isAuthenticating}
          error={validationError}
          onBlurIncomplete={handleIncompleteBlur}
        />

        {/* Submit / server error banner */}
        {submitError && (
          <div
            role="alert"
            aria-live="assertive"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
              aria-hidden="true"
            />
            <span className="leading-snug">{submitError}</span>
          </div>
        )}

        {/* Dev-only indicator (never shown in production builds) */}
        {mockEnabled && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <strong>Development preview mode:</strong> Mock UI authentication is
            enabled locally. Production always connects to{" "}
            <code className="font-mono">POST /api/auth/login</code>.
          </div>
        )}

        {/* Login button */}
        <button
          type="submit"
          disabled={!canSubmit}
          aria-busy={isAuthenticating}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-navy-900 px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:bg-navy-900/40"
        >
          {isAuthenticating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Verifying Credentials…</span>
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Secure Login</span>
            </>
          )}
        </button>

        {/* Security footer note */}
        <div className="flex items-start gap-2 rounded-lg border border-border-subtle bg-surface-page px-3 py-2.5 text-xs leading-relaxed text-text-secondary">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
            aria-hidden="true"
          />
          <p>
            Your PIN is never stored on this device. Verification, branch
            authorisation, and session security are enforced by the server.
          </p>
        </div>
      </form>
    </div>
  );
}
