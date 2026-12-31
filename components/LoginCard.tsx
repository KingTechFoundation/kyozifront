"use client";

import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  KeyRound,
  Loader2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  WifiOff,
} from "lucide-react";
import { PinInput } from "@/components/PinInput";
import { useAuth } from "@/context/AuthContext";
import { isDevMockAuthEnabled } from "@/services/authService";
import {
  AuthServiceError,
  ROLE_LABELS,
  type AuthErrorCode,
  type AuthSession,
  type Branch,
} from "@/types/auth";

interface LoginCardProps {
  selectedBranch: Branch | null;
  onRequestBranchFocus: () => void;
  onLoginSuccess: (session: AuthSession) => void;
}

interface FormattedAuthError {
  title: string;
  detail: string;
  code: AuthErrorCode;
}

function formatUniqueAuthError(error: unknown): FormattedAuthError {
  if (!(error instanceof AuthServiceError)) {
    return {
      title: "Sign-In Interrupted",
      detail:
        "An unexpected issue prevented verification. Please try again in a moment.",
      code: "UNKNOWN_ERROR",
    };
  }

  switch (error.code) {
    case "INVALID_CREDENTIALS":
      return {
        title: "Incorrect Five-Digit PIN",
        detail:
          "That PIN did not match any active employee record. Please check your digits and try again.",
        code: error.code,
      };
    case "BRANCH_UNAUTHORIZED":
      return {
        title: "Branch Access Not Authorised",
        detail:
          "Your employee PIN is valid, but your account is not assigned to the selected branch.",
        code: error.code,
      };
    case "ACCOUNT_LOCKED":
      return {
        title: "Account Locked",
        detail: error.message,
        code: error.code,
      };
    case "ACCOUNT_INACTIVE":
      return {
        title: "Account Deactivated",
        detail: error.message,
        code: error.code,
      };
    case "RATE_LIMITED":
      return {
        title: "Too Many Attempts",
        detail:
          "For security, sign-in is paused briefly after repeated attempts. Please wait a few minutes.",
        code: error.code,
      };
    case "NETWORK_ERROR":
    case "SERVER_UNAVAILABLE":
      return {
        title: "Connection Unavailable",
        detail:
          "We could not reach the authentication server. Please verify your internet connection or try again shortly.",
        code: error.code,
      };
    default:
      return {
        title: "Verification Required",
        detail: error.message,
        code: error.code,
      };
  }
}

function ErrorIcon({ code }: { code: AuthErrorCode }) {
  if (
    code === "ACCOUNT_LOCKED" ||
    code === "ACCOUNT_INACTIVE" ||
    code === "BRANCH_UNAUTHORIZED"
  ) {
    return (
      <ShieldAlert
        className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
        aria-hidden="true"
      />
    );
  }
  if (code === "RATE_LIMITED") {
    return (
      <Clock
        className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
        aria-hidden="true"
      />
    );
  }
  if (code === "NETWORK_ERROR" || code === "SERVER_UNAVAILABLE") {
    return (
      <WifiOff
        className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
        aria-hidden="true"
      />
    );
  }
  if (code === "INVALID_CREDENTIALS") {
    return (
      <KeyRound
        className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
        aria-hidden="true"
      />
    );
  }
  return (
    <AlertTriangle
      className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
      aria-hidden="true"
    />
  );
}

export function LoginCard({
  selectedBranch,
  onRequestBranchFocus,
  onLoginSuccess,
}: LoginCardProps) {
  const { signIn, isAuthenticating } = useAuth();
  const [pin, setPin] = useState("");
  const [validationError, setValidationError] = useState<string | undefined>();
  const [submitError, setSubmitError] = useState<FormattedAuthError | null>(
    null
  );
  const [successSession, setSuccessSession] = useState<AuthSession | null>(
    null
  );

  const mockEnabled = isDevMockAuthEnabled();
  const canSubmit =
    selectedBranch !== null &&
    pin.length === 5 &&
    !isAuthenticating &&
    !successSession;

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

    if (isAuthenticating || successSession) return;

    if (!selectedBranch) {
      setSubmitError({
        title: "Branch Selection Required",
        detail:
          "Please choose Natete Branch or Yesu Amala Branch before entering your PIN.",
        code: "VALIDATION_ERROR",
      });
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
      setSuccessSession(session);
      window.setTimeout(() => {
        onLoginSuccess(session);
      }, 550);
    } catch (error) {
      setSubmitError(formatUniqueAuthError(error));
      // Clear entered PIN after a failed attempt for security on shared branch terminals.
      setPin("");
    }
  };

  return (
    <div className="rounded-3xl border border-white/80 bg-white/80 p-5 shadow-[0_12px_40px_rgba(16,42,67,0.08)] backdrop-blur-xl sm:p-7">
      <div className="border-b border-border-subtle/80 pb-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-700">
              Step 2 · PIN Verification
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-[-0.02em] text-navy-900 sm:text-2xl">
              Welcome Back
            </h2>
          </div>
          <span
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-navy-50/90 text-navy-900"
            aria-hidden="true"
          >
            <Lock className="h-4 w-4" />
          </span>
        </div>
        <p className="mt-1 text-sm text-text-secondary">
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
            <div className="mt-2 flex items-center justify-between gap-3 rounded-xl border border-emerald-600/25 bg-emerald-50/80 px-3.5 py-3">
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
                disabled={isAuthenticating || Boolean(successSession)}
                className="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium text-navy-800 transition-colors hover:bg-white hover:text-navy-900 disabled:pointer-events-none disabled:opacity-50"
              >
                Change
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onRequestBranchFocus}
              className="mt-2 flex min-h-[48px] w-full items-center gap-2.5 rounded-xl border border-dashed border-border-strong bg-surface-page/80 px-3.5 py-3 text-left transition-colors hover:border-navy-700 hover:bg-navy-50/70"
            >
              <Building2
                className="h-4 w-4 shrink-0 text-text-muted"
                aria-hidden="true"
              />
              <span className="text-sm text-text-secondary">
                Tap here to select your branch first
              </span>
            </button>
          )}
        </div>

        {/* 5-digit PIN entry */}
        <PinInput
          value={pin}
          onChange={handlePinChange}
          disabled={isAuthenticating || Boolean(successSession)}
          error={validationError}
          onBlurIncomplete={handleIncompleteBlur}
        />

        {/* Unique Success Banner */}
        {successSession && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-3 rounded-xl border border-emerald-600/30 bg-emerald-50/95 px-4 py-3.5 text-emerald-950 shadow-xs"
          >
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-emerald-900">
                Access Verified — Welcome, {successSession.employee.displayName}
              </p>
              <p className="mt-0.5 text-xs text-emerald-800">
                Signed into {successSession.branch.name} as{" "}
                <strong>
                  {ROLE_LABELS[successSession.employee.role] ??
                    successSession.employee.role}
                </strong>
                . Opening your dashboard…
              </p>
            </div>
          </div>
        )}

        {/* Unique Error Banner */}
        {submitError && !successSession && (
          <div
            role="alert"
            aria-live="assertive"
            className={`flex items-start gap-3 rounded-xl border px-4 py-3.5 ${
              submitError.code === "RATE_LIMITED"
                ? "border-amber-200 bg-amber-50/95 text-amber-950"
                : submitError.code === "ACCOUNT_LOCKED" ||
                    submitError.code === "ACCOUNT_INACTIVE"
                  ? "border-red-300 bg-red-50 text-red-950 shadow-xs"
                  : "border-red-200 bg-red-50/95 text-red-900"
            }`}
          >
            <ErrorIcon code={submitError.code} />
            <div className="min-w-0">
              <p className="text-sm font-semibold">{submitError.title}</p>
              <p className="mt-1 text-sm leading-relaxed">{submitError.detail}</p>
            </div>
          </div>
        )}

        {/* Dev-only indicator (never shown in production builds) */}
        {mockEnabled && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2 text-xs text-amber-900">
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
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-navy-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-navy-900/40"
        >
          {successSession ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>Redirecting to Workspace…</span>
            </>
          ) : isAuthenticating ? (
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
        <div className="flex items-start gap-2 rounded-xl border border-border-subtle/80 bg-surface-page/75 px-3.5 py-2.5 text-xs leading-relaxed text-text-secondary">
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
