import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { CashierDashboard } from "@/components/dashboard/CashierDashboard";

export const metadata: Metadata = {
  title: "Cashier Dashboard",
};

export default function CashierDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["cashier"]}>
      <CashierDashboard />
    </ProtectedRoute>
  );
}
