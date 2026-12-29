"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BranchCard } from "@/components/BranchCard";
import { LoginCard } from "@/components/LoginCard";
import {
  fetchBranches,
  getAvailableBranches,
} from "@/services/authService";
import {
  getDashboardPathForRole,
  type AuthSession,
  type Branch,
} from "@/types/auth";

function getSafeRedirectPath(
  rawNext: string | null,
  session: AuthSession
): string {
  const roleDashboard = getDashboardPathForRole(session.employee.role);
  if (!rawNext || rawNext === "/dashboard") return roleDashboard;
  // Only allow relative same-origin paths (prevent open redirects).
  if (rawNext.startsWith("/") && !rawNext.startsWith("//")) {
    // Only honour deep dashboard links matching the user's own role path.
    if (
      rawNext.startsWith("/dashboard/") &&
      !rawNext.startsWith(roleDashboard)
    ) {
      return roleDashboard;
    }
    return rawNext;
  }
  return roleDashboard;
}

export function AuthEntrySection() {
  const [branches, setBranches] = useState<readonly Branch[]>(() =>
    getAvailableBranches()
  );
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [activeRadioIndex, setActiveRadioIndex] = useState(0);
  const branchButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetchBranches(controller.signal).then((loadedBranches) => {
      if (loadedBranches.length > 0) {
        setBranches(loadedBranches);
      }
    });
    return () => controller.abort();
  }, []);

  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next");

  const handleBranchSelect = (branch: Branch, index: number) => {
    setSelectedBranch(branch);
    setActiveRadioIndex(index);
  };

  const handleBranchKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLButtonElement>
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      nextIndex = (index + 1) % branches.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      nextIndex = (index - 1 + branches.length) % branches.length;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetBranch = branches[nextIndex];
      setSelectedBranch(targetBranch);
      setActiveRadioIndex(nextIndex);
      branchButtonRefs.current[nextIndex]?.focus();
    }
  };

  const handleRequestBranchFocus = () => {
    const targetIndex = selectedBranch
      ? branches.findIndex((b) => b.id === selectedBranch.id)
      : 0;
    const clampedIndex = Math.max(0, targetIndex);
    const el = branchButtonRefs.current[clampedIndex];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus({ preventScroll: true });
    }
  };

  const handleLoginSuccess = (session: AuthSession) => {
    router.push(getSafeRedirectPath(rawNext, session));
  };

  return (
    <section
      id="workspace-access"
      aria-labelledby="workspace-access-heading"
      className="scroll-mt-20 py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Step 1: Branch Selection */}
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-emerald-700">
              Step 1 of 2
            </p>
            <h2
              id="workspace-access-heading"
              className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-navy-900 sm:text-3xl"
            >
              Select Your Branch
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-text-secondary sm:text-[15px]">
              Choose your designated branch to continue to the loan management
              portal.
            </p>

            <div
              role="radiogroup"
              aria-label="Company branch selection"
              className="mt-6 space-y-3.5"
            >
              {branches.map((branch, index) => {
                const isSelected = selectedBranch?.id === branch.id;
                const tabIndex = selectedBranch
                  ? isSelected
                    ? 0
                    : -1
                  : index === activeRadioIndex
                  ? 0
                  : -1;

                return (
                  <BranchCard
                    key={branch.id}
                    ref={(el) => {
                      branchButtonRefs.current[index] = el;
                    }}
                    branch={branch}
                    selected={isSelected}
                    tabIndex={tabIndex}
                    onSelect={(chosen) => handleBranchSelect(chosen, index)}
                    onKeyDown={(event) => handleBranchKeyDown(index, event)}
                  />
                );
              })}
            </div>

            <p className="mt-4 text-xs leading-relaxed text-text-muted">
              Branch authorisation is confirmed on the server when you sign in.
              Need access to another branch? Contact your system administrator.
            </p>
          </div>

          {/* Step 2: Employee PIN Login */}
          <div className="lg:col-span-6 lg:max-w-[460px] lg:justify-self-end lg:w-full">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.08em] text-emerald-700">
              Step 2 of 2
            </p>
            <LoginCard
              selectedBranch={selectedBranch}
              onRequestBranchFocus={handleRequestBranchFocus}
              onLoginSuccess={handleLoginSuccess}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
