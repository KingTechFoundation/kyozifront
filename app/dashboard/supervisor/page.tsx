import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { SupervisorDashboard } from "@/components/dashboard/SupervisorDashboard";

export const metadata: Metadata = {
  title: "Supervisor Dashboard",
};

export default function SupervisorDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["supervisor"]}>
      <SupervisorDashboard />
    </ProtectedRoute>
  );
}
