import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { FieldOfficerDashboard } from "@/components/dashboard/FieldOfficerDashboard";

export const metadata: Metadata = {
  title: "Field Officer Dashboard",
};

export default function FieldOfficerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["field_officer"]}>
      <FieldOfficerDashboard />
    </ProtectedRoute>
  );
}
