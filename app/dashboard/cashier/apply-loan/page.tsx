import type { Metadata } from "next";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { LoanApplicationForm } from "@/components/loan/LoanApplicationForm";

export const metadata: Metadata = {
  title: "Apply Loan — Page 1",
};

export default function CashierApplyLoanPage() {
  return (
    <ProtectedRoute allowedRoles={["cashier"]}>
      <LoanApplicationForm />
    </ProtectedRoute>
  );
}
