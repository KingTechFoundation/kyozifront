import { AuthServiceError, type AuthErrorCode } from "@/types/auth";
import type {
  LoanApplicationPayload,
  LoanApplicationRecord,
  LoanApplicationStatus,
  LoanApplicationSummary,
} from "@/types/loanApplication";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(
  /\/+$/,
  ""
);

async function parseLoanResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = "The loan request could not be completed.";
    let code: AuthErrorCode = "UNKNOWN_ERROR";

    try {
      const body = (await response.json()) as {
        message?: unknown;
        code?: unknown;
      };
      if (typeof body?.message === "string") message = body.message;
      if (typeof body?.code === "string") {
        code = body.code as AuthErrorCode;
      }
    } catch {
      // Non-JSON response fallback
    }

    if (response.status >= 500) {
      code = "SERVER_UNAVAILABLE";
    }
    throw new AuthServiceError(message, code, response.status);
  }

  return (await response.json()) as T;
}

function wrapNetworkError(error: unknown): never {
  if (error instanceof AuthServiceError) throw error;
  throw new AuthServiceError(
    "Unable to reach the backend service. Ensure the Express API is running on port 4000.",
    "NETWORK_ERROR"
  );
}

/**
 * Submits a complete 5-page loan application to POST /api/loans.
 */
export async function submitLoanApplication(
  payload: LoanApplicationPayload
): Promise<LoanApplicationSummary> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/loans`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    const data = await parseLoanResponse<{
      application: LoanApplicationSummary;
    }>(response);
    return data.application;
  } catch (error) {
    wrapNetworkError(error);
  }
}

/**
 * Lists loan application summaries scoped to the signed-in employee's role.
 */
export async function fetchLoanApplications(options?: {
  status?: LoanApplicationStatus | "";
  branchId?: string;
  limit?: number;
  signal?: AbortSignal;
}): Promise<LoanApplicationSummary[]> {
  const params = new URLSearchParams();
  if (options?.status) params.set("status", options.status);
  if (options?.branchId) params.set("branchId", options.branchId);
  if (options?.limit) params.set("limit", String(options.limit));

  const query = params.toString();
  const url = `${API_BASE_URL}/api/loans${query ? `?${query}` : ""}`;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "include",
      signal: options?.signal,
    });

    const data = await parseLoanResponse<{
      applications: LoanApplicationSummary[];
    }>(response);
    return data.applications ?? [];
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    wrapNetworkError(error);
  }
}

/**
 * Fetches a full 5-page loan application record including signatures.
 */
export async function fetchLoanApplicationById(
  loanId: string,
  signal?: AbortSignal
): Promise<LoanApplicationRecord> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/loans/${encodeURIComponent(loanId)}`,
      {
        method: "GET",
        headers: { Accept: "application/json" },
        credentials: "include",
        signal,
      }
    );

    const data = await parseLoanResponse<{
      application: LoanApplicationRecord;
    }>(response);
    return data.application;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    wrapNetworkError(error);
  }
}

/**
 * Boss-only: Updates any page fields or signatures of an existing loan application.
 */
export async function updateLoanApplication(
  loanId: string,
  payload: LoanApplicationPayload
): Promise<LoanApplicationRecord> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/loans/${encodeURIComponent(loanId)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      }
    );

    const data = await parseLoanResponse<{
      application: LoanApplicationRecord;
    }>(response);
    return data.application;
  } catch (error) {
    wrapNetworkError(error);
  }
}

/**
 * Boss-only: Approves or rejects a loan application.
 */
export async function reviewLoanApplication(
  loanId: string,
  action: "approve" | "reject",
  note = ""
): Promise<LoanApplicationRecord> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/loans/${encodeURIComponent(loanId)}/${action}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ note }),
      }
    );

    const data = await parseLoanResponse<{
      application: LoanApplicationRecord;
    }>(response);
    return data.application;
  } catch (error) {
    wrapNetworkError(error);
  }
}

/**
 * Cashier or Boss: Marks an approved loan as disbursed and records the amount.
 * Reduces Total Demand on the Boss dashboard in real time.
 */
export async function disburseLoanApplication(
  loanId: string,
  amount?: number
): Promise<LoanApplicationRecord> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/loans/${encodeURIComponent(loanId)}/disburse`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify(amount ? { amount } : {}),
      }
    );

    const data = await parseLoanResponse<{
      application: LoanApplicationRecord;
    }>(response);
    return data.application;
  } catch (error) {
    wrapNetworkError(error);
  }
}

/**
 * Boss-only: Permanently deletes a loan application.
 */
export async function deleteLoanApplication(
  loanId: string
): Promise<{ ok: boolean; deletedId: string }> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/loans/${encodeURIComponent(loanId)}`,
      {
        method: "DELETE",
        headers: { Accept: "application/json" },
        credentials: "include",
      }
    );

    return await parseLoanResponse<{ ok: boolean; deletedId: string }>(
      response
    );
  } catch (error) {
    wrapNetworkError(error);
  }
}
