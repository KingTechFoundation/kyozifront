"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import { getDashboardPathForRole } from "@/types/auth";

function RoleRedirectContent() {
  const { session } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (session) {
      router.replace(getDashboardPathForRole(session.employee.role));
    }
  }, [session, router]);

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
          Opening your role workspace…
        </p>
      </div>
    </div>
  );
}

export default function DashboardRedirectPage() {
  return (
    <ProtectedRoute>
      <RoleRedirectContent />
    </ProtectedRoute>
  );
}
