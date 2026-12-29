import {
  AuthServiceError,
  type Branch,
  type LoginRequest,
  type LoginResponse,
} from "@/types/auth";

/**
 * Development-only authentication UI adapter.
 *
 * SECURITY NOTICE:
 * - This module is NEVER executed in production builds.
 * - It contains NO hardcoded PIN credentials and does NOT store or log PINs.
 * - It only activates when explicitly opted in via NEXT_PUBLIC_USE_MOCK_AUTH=true
 *   while NODE_ENV === "development".
 */
export async function mockDevLogin(
  request: LoginRequest,
  selectedBranch: Branch
): Promise<LoginResponse> {
  if (process.env.NODE_ENV === "production") {
    throw new AuthServiceError(
      "Development authentication adapter cannot run in production.",
      "UNKNOWN_ERROR"
    );
  }

  await new Promise((resolve) => setTimeout(resolve, 650));

  if (!/^\d{5}$/.test(request.pin)) {
    throw new AuthServiceError(
      "Please enter a valid five-digit employee PIN.",
      "VALIDATION_ERROR",
      400
    );
  }

  return {
    session: {
      employee: {
        id: "dev-preview-employee",
        employeeCode: "DEV-000",
        displayName: "Development Preview Staff",
        role: "cashier",
        authorisedBranchIds: [selectedBranch.id],
      },
      branch: selectedBranch,
      authenticatedAt: new Date().toISOString(),
      isDevMock: true,
    },
  };
}
