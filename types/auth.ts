export type EmployeeRole =
  | "cashier"
  | "supervisor"
  | "boss"
  | "field_officer";

export const ALL_ROLES: readonly EmployeeRole[] = [
  "cashier",
  "supervisor",
  "boss",
  "field_officer",
];

export const ROLE_LABELS: Record<EmployeeRole, string> = {
  cashier: "Cashier",
  supervisor: "Supervisor",
  boss: "Boss",
  field_officer: "Field Officer",
};

export const ROLE_DASHBOARD_ROUTES: Record<EmployeeRole, string> = {
  cashier: "/dashboard/cashier",
  supervisor: "/dashboard/supervisor",
  boss: "/dashboard/boss",
  field_officer: "/dashboard/field-officer",
};

export function getDashboardPathForRole(role: EmployeeRole): string {
  return ROLE_DASHBOARD_ROUTES[role] ?? "/dashboard";
}

export interface Branch {
  /** Stable identifier supplied by the backend when connected. */
  id: string;
  name: string;
  description: string;
  code: string;
}

export interface AuthEmployee {
  id: string;
  employeeCode?: string;
  displayName: string;
  role: EmployeeRole;
  authorisedBranchIds: string[];
}

export interface AuthSession {
  employee: AuthEmployee;
  branch: Branch;
  authenticatedAt: string;
  expiresAt?: string;
  /** True only when created by the opt-in development UI adapter. */
  isDevMock?: boolean;
}

export interface LoginRequest {
  pin: string;
  branchId: string;
}

export interface LoginResponse {
  session: AuthSession;
}

export interface CreatedEmployeeSummary {
  id: string;
  employeeCode: string;
  displayName: string;
  role: EmployeeRole;
  isActive: boolean;
  authorisedBranchIds: string[];
  createdAt: string;
}

export interface StaffEmployeeRecord {
  id: string;
  employeeCode: string;
  displayName: string;
  role: EmployeeRole;
  isActive: boolean;
  isLocked: boolean;
  lockedUntil: string | null;
  failedAttempts: number;
  lastLoginAt: string | null;
  authorisedBranchIds: string[];
}

export interface CreateEmployeeRequest {
  employeeCode: string;
  fullName: string;
  role: EmployeeRole;
  pin: string;
  branchIds: string[];
}

export type AuthAuditEventType =
  | "login_success"
  | "login_failed"
  | "login_branch_denied"
  | "login_locked"
  | "login_inactive"
  | "login_rate_limited"
  | "logout"
  | "employee_created"
  | "pin_reset"
  | "account_unlocked"
  | "employee_status_changed";

export interface AuthAuditLogEntry {
  id: number;
  eventType: AuthAuditEventType;
  employeeId: string | null;
  actorId: string | null;
  branchId: string | null;
  ipAddress: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export type AuthErrorCode =
  | "VALIDATION_ERROR"
  | "INVALID_CREDENTIALS"
  | "BRANCH_UNAUTHORIZED"
  | "RATE_LIMITED"
  | "ACCOUNT_LOCKED"
  | "ACCOUNT_INACTIVE"
  | "PIN_ALREADY_IN_USE"
  | "EMPLOYEE_CODE_EXISTS"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "SERVER_UNAVAILABLE"
  | "NETWORK_ERROR"
  | "UNKNOWN_ERROR";

export class AuthServiceError extends Error {
  readonly code: AuthErrorCode;
  readonly status?: number;

  constructor(message: string, code: AuthErrorCode, status?: number) {
    super(message);
    this.name = "AuthServiceError";
    this.code = code;
    this.status = status;
  }
}

/**
 * Fallback placeholder branch list for the frontend entry screen.
 * Hydrated from the Express backend (GET /api/branches) when available.
 * Branch identifiers are never trusted as proof of employee authorisation.
 */
export const PORTAL_BRANCHES: readonly Branch[] = [
  {
    id: "branch-natete",
    name: "Natete Branch",
    description: "Access loan application services for Natete branch.",
    code: "NAT",
  },
  {
    id: "branch-yesu-amala",
    name: "Yesu Amala Branch",
    description: "Access loan application services for Yesu Amala branch.",
    code: "YSA",
  },
];
