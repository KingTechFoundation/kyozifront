import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { BossDashboard } from "@/components/dashboard/BossDashboard";

export const metadata: Metadata = {
  title: "Boss Dashboard",
};

export default function BossDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["boss"]}>
      <BossDashboard />
    </ProtectedRoute>
  );
}
