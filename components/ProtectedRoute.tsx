"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  getDashboardPathForRole,
  ROLE_LABELS,
  type EmployeeRole,
} from "@/types/auth";

interface ProtectedRouteProps {
  children: ReactNode;
  /** Optional allowlist of roles permitted to view this route. */
  allowedRoles?: readonly EmployeeRole[];
}

/**
 * Guards authenticated routes on the client.
 * - Unauthenticated visitors redirect to /?next=...#workspace-access.
 * - Authenticated visitors holding a different role see an Access Denied screen
 *   with a link back to their own role dashboard.
 *
 * Note: Real authorization is always enforced server-side by the Express API.
 */
export function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { session, isAuthenticated, isCheckingSession } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isCheckingSession && !isAuthenticated) {
      const target =
        pathname && pathname !== "/"
          ? `/?next=${encodeURIComponent(pathname)}#workspace-access`
          : "/#workspace-access";
      router.replace(target);
    }
  }, [isAuthenticated, isCheckingSession, pathname, router]);

  if (isCheckingSession || !isAuthenticated || !session) {
    return (
      <div
        className="flex min-h-[55vh] items-center justify-center px-4 py-16"
        role="status"
        aria-live="polite"
      >
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2
            className="h-6 w-6 animate-spin text-navy-900"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-text-secondary">
            {isCheckingSession
              ? "Verifying your session…"
              : "Redirecting to employee sign-in…"}
          </p>
        </div>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(session.employee.role)) {
    const ownDashboard = getDashboardPathForRole(session.employee.role);
    const ownLabel =
      ROLE_LABELS[session.employee.role] ?? session.employee.role;

    return (
      <section className="mx-auto flex min-h-[60vh] max-w-xl items-center px-4 py-16 sm:px-6">
        <div className="w-full rounded-2xl border border-border-subtle bg-white p-8 text-center shadow-[0_4px_20px_rgba(16,42,67,0.05)] sm:p-10">
          <span
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-700"
            aria-hidden="true"
          >
            <ShieldAlert className="h-6 w-6" />
          </span>
          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.08em] text-red-700">
            Access Restricted
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-[-0.02em] text-navy-900">
            Role Permission Required
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-text-secondary">
            Your account is signed in with the{" "}
            <strong className="text-navy-900">{ownLabel}</strong> role and does
            not have permission to access this workspace.
          </p>
          <div className="mt-7 flex justify-center">
            <Link
              href={ownDashboard}
              className="inline-flex h-11 items-center justify-center rounded-lg bg-navy-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
            >
              Go to {ownLabel} Dashboard
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return <>{children}</>;
}
