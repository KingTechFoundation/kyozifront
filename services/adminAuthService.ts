import {
  AuthServiceError,
  type AuthAuditEventType,
  type AuthAuditLogEntry,
  type AuthErrorCode,
  type CreatedEmployeeSummary,
  type CreateEmployeeRequest,
  type StaffEmployeeRecord,
} from "@/types/auth";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(
  /\/+$/,
  ""
);

async function parseAdminResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let message = "The request could not be completed.";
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
 * Boss or Supervisor: Lists staff with their full account UUID and lock state.
 */
export async function fetchStaffEmployees(): Promise<StaffEmployeeRecord[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/employees`, {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "include",
    });
    const data = await parseAdminResponse<{ employees: StaffEmployeeRecord[] }>(
      response
    );
    return data.employees ?? [];
  } catch (error) {
    wrapNetworkError(error);
  }
}

/**
 * Boss-only: Creates a new employee with a hashed 5-digit PIN, role, and branches.
 */
export async function createEmployeeAccount(
  payload: CreateEmployeeRequest
): Promise<CreatedEmployeeSummary> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/employees`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    const data = await parseAdminResponse<{ employee: CreatedEmployeeSummary }>(
      response
    );
    return data.employee;
  } catch (error) {
    wrapNetworkError(error);
  }
}

/**
 * Boss or Supervisor: Resets an employee's 5-digit PIN and revokes active sessions.
 */
export async function resetEmployeePinById(
  employeeId: string,
  newPin: string
): Promise<{ ok: boolean; employeeId: string }> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/auth/employees/${encodeURIComponent(employeeId)}/pin`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ newPin }),
      }
    );

    return await parseAdminResponse<{ ok: boolean; employeeId: string }>(
      response
    );
  } catch (error) {
    wrapNetworkError(error);
  }
}

/**
 * Boss or Supervisor: Unlocks a temporarily locked employee account.
 */
export async function unlockEmployeeById(
  employeeId: string
): Promise<{ ok: boolean; employeeId: string }> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/auth/employees/${encodeURIComponent(employeeId)}/unlock`,
      {
        method: "PATCH",
        headers: { Accept: "application/json" },
        credentials: "include",
      }
    );

    return await parseAdminResponse<{ ok: boolean; employeeId: string }>(
      response
    );
  } catch (error) {
    wrapNetworkError(error);
  }
}

/**
 * Boss-only: Activates or deactivates an employee account.
 */
export async function updateEmployeeActiveStatus(
  employeeId: string,
  isActive: boolean
): Promise<{ ok: boolean; employeeId: string; isActive: boolean }> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/auth/employees/${encodeURIComponent(employeeId)}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ isActive }),
      }
    );

    return await parseAdminResponse<{
      ok: boolean;
      employeeId: string;
      isActive: boolean;
    }>(response);
  } catch (error) {
    wrapNetworkError(error);
  }
}

/**
 * Boss-only: Fetches recent authentication audit log entries.
 */
export async function fetchAuthAuditLogs(options?: {
  limit?: number;
  eventType?: AuthAuditEventType | "";
}): Promise<AuthAuditLogEntry[]> {
  const params = new URLSearchParams();
  if (options?.limit) params.set("limit", String(options.limit));
  if (options?.eventType) params.set("eventType", options.eventType);

  const query = params.toString();
  const url = `${API_BASE_URL}/api/auth/audit-logs${query ? `?${query}` : ""}`;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "include",
    });

    const data = await parseAdminResponse<{ logs: AuthAuditLogEntry[] }>(
      response
    );
    return data.logs ?? [];
  } catch (error) {
    wrapNetworkError(error);
  }
}
