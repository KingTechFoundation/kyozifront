import {
  AuthServiceError,
  PORTAL_BRANCHES,
  type AuthSession,
  type Branch,
  type LoginRequest,
  type LoginResponse,
} from "@/types/auth";

const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(
  /\/+$/,
  ""
);

/**
 * The development mock adapter is strictly opt-in AND completely disabled in
 * production builds. By default, all login attempts call POST /api/auth/login.
 */
export function isDevMockAuthEnabled(): boolean {
  return (
    process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_USE_MOCK_AUTH === "true"
  );
}

/**
 * Synchronous fallback branch list so initial render never flashes empty.
 */
export function getAvailableBranches(): readonly Branch[] {
  return PORTAL_BRANCHES;
}

/**
 * Fetches active branches from the Express backend (GET /api/branches).
 * Falls back cleanly to PORTAL_BRANCHES if the API is temporarily unreachable.
 */
export async function fetchBranches(
  signal?: AbortSignal
): Promise<readonly Branch[]> {
  if (isDevMockAuthEnabled()) {
    return PORTAL_BRANCHES;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/branches`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal,
    });
    if (!response.ok) return PORTAL_BRANCHES;

    const data = (await response.json()) as { branches?: Branch[] };
    if (Array.isArray(data?.branches) && data.branches.length > 0) {
      return data.branches;
    }
    return PORTAL_BRANCHES;
  } catch {
    return PORTAL_BRANCHES;
  }
}

function mapHttpError(
  status: number,
  serverMessage?: string,
  serverCode?: string
): AuthServiceError {
  if (status === 400) {
    return new AuthServiceError(
      serverMessage || "Please check your branch selection and five-digit PIN.",
      "VALIDATION_ERROR",
      status
    );
  }

  if (status === 401) {
    return new AuthServiceError(
      serverMessage ||
        "The employee PIN entered could not be verified. Please try again.",
      "INVALID_CREDENTIALS",
      status
    );
  }

  if (status === 403) {
    const code =
      serverCode === "ACCOUNT_INACTIVE"
        ? "ACCOUNT_INACTIVE"
        : "BRANCH_UNAUTHORIZED";
    return new AuthServiceError(
      serverMessage ||
        "Your account is not authorised to sign in to the selected branch.",
      code,
      status
    );
  }

  if (status === 423) {
    return new AuthServiceError(
      serverMessage ||
        "Your access has been temporarily locked for security. Please contact your supervisor or system administrator.",
      "ACCOUNT_LOCKED",
      status
    );
  }

  if (status === 429) {
    return new AuthServiceError(
      serverMessage ||
        "Too many sign-in attempts. Please wait a few minutes before trying again.",
      "RATE_LIMITED",
      status
    );
  }

  if (status >= 500) {
    return new AuthServiceError(
      "The authentication service is currently unavailable. Please try again shortly.",
      "SERVER_UNAVAILABLE",
      status
    );
  }

  return new AuthServiceError(
    serverMessage || "Unable to complete sign-in. Please try again.",
    "UNKNOWN_ERROR",
    status
  );
}

/**
 * Authenticates an employee using a 5-digit PIN and selected branch ID.
 */
export async function loginEmployee(
  request: LoginRequest,
  selectedBranch: Branch,
  signal?: AbortSignal
): Promise<LoginResponse> {
  if (!request.branchId) {
    throw new AuthServiceError(
      "Please select your designated branch before signing in.",
      "VALIDATION_ERROR"
    );
  }

  if (!/^\d{5}$/.test(request.pin)) {
    throw new AuthServiceError(
      "Please enter all five digits of your employee PIN.",
      "VALIDATION_ERROR"
    );
  }

  if (isDevMockAuthEnabled()) {
    const { mockDevLogin } = await import("@/services/devAuthAdapter");
    return mockDevLogin(request, selectedBranch);
  }

  const endpoint = `${API_BASE_URL}/api/auth/login`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        pin: request.pin,
        branchId: request.branchId,
      }),
      signal,
    });

    if (!response.ok) {
      let message: string | undefined;
      let code: string | undefined;
      try {
        const errorBody = (await response.json()) as {
          message?: unknown;
          code?: unknown;
        };
        if (typeof errorBody?.message === "string") {
          message = errorBody.message;
        }
        if (typeof errorBody?.code === "string") {
          code = errorBody.code;
        }
      } catch {
        // Non-JSON error body; fall back to standard message.
      }
      throw mapHttpError(response.status, message, code);
    }

    const data = (await response.json()) as Partial<LoginResponse> & {
      session?: Partial<AuthSession>;
    };

    if (!data?.session?.employee || !data?.session?.branch) {
      throw new AuthServiceError(
        "The authentication server returned an unexpected response.",
        "SERVER_UNAVAILABLE",
        response.status
      );
    }

    return {
      session: {
        employee: data.session.employee,
        branch: data.session.branch,
        authenticatedAt:
          data.session.authenticatedAt ?? new Date().toISOString(),
        expiresAt: data.session.expiresAt,
      },
    };
  } catch (error) {
    if (error instanceof AuthServiceError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }

    throw new AuthServiceError(
      "Unable to reach the authentication server. Please ensure the backend service is running or try again later.",
      "NETWORK_ERROR"
    );
  }
}

/**
 * Checks whether the browser holds an active HttpOnly session cookie on the server.
 * Returns null when unauthenticated or when the backend is unreachable.
 */
export async function fetchCurrentSession(
  signal?: AbortSignal
): Promise<AuthSession | null> {
  if (isDevMockAuthEnabled()) {
    return null;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
      method: "GET",
      headers: { Accept: "application/json" },
      credentials: "include",
      signal,
    });

    if (!response.ok) return null;

    const data = (await response.json()) as Partial<LoginResponse>;
    if (!data?.session?.employee || !data?.session?.branch) {
      return null;
    }

    return data.session;
  } catch {
    return null;
  }
}

/**
 * Ends the active employee session on the backend.
 */
export async function logoutEmployee(): Promise<void> {
  if (isDevMockAuthEnabled()) {
    return;
  }

  const endpoint = `${API_BASE_URL}/api/auth/logout`;
  try {
    await fetch(endpoint, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // Clearing local in-memory state proceeds even if the network call fails.
  }
}
