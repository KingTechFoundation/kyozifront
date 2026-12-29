"use client";

import { useRef, useState, type FormEvent } from "react";
import type { PointGroup } from "signature_pad";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { SignaturePadField } from "@/components/loan/SignaturePadField";
import type {
  LoanApplicationPage5Data,
  LoanPage5FieldErrors,
  StaffSignatureBlock,
} from "@/types/loanApplication";
import { formatUgxInput, parseNumericAmount } from "@/utils/ugxWords";

interface LoanApplicationPage5Props {
  data: LoanApplicationPage5Data;
  onChange: (next: LoanApplicationPage5Data) => void;
  onBack: () => void;
  onComplete: () => void;
}

const INPUT_BASE =
  "mt-1.5 h-11 w-full rounded-xl border bg-white px-3.5 text-[15px] text-navy-900 placeholder:text-text-muted/70 transition-colors focus:border-emerald-600";

function inputClass(hasError?: string) {
  return `${INPUT_BASE} ${
    hasError
      ? "border-red-500/80 bg-red-50/20 focus:border-red-600"
      : "border-border-strong hover:border-navy-700/60"
  }`;
}

function validatePage5(data: LoanApplicationPage5Data): LoanPage5FieldErrors {
  const errors: LoanPage5FieldErrors = {};

  if (parseNumericAmount(data.disbursementAmount) <= 0) {
    errors.disbursementAmount = "Enter the disbursement loan amount (UGX).";
  }
  if (data.clientName.trim().length < 2) {
    errors.clientName = "Enter the client's full name.";
  }
  if (parseNumericAmount(data.principalAmount) <= 0) {
    errors.principalAmount = "Enter the approved principal amount (UGX).";
  }
  if (data.interestAmount.trim() === "") {
    errors.interestAmount = "Enter the interest amount (UGX).";
  }

  // Cashier acknowledgement is required when completing on the cashier desk
  if (data.cashier.name.trim().length < 2) {
    errors.cashierName = "Enter the cashier's full name.";
  }
  if (!data.cashier.signatureDataUrl) {
    errors.cashierSignature = "Cashier signature is required.";
  }
  if (!data.cashier.date) {
    errors.cashierDate = "Select the cash-out date.";
  }

  // If a field officer or supervisor starts signing, ensure their name is entered
  (
    [
      ["fieldOfficer1", "Field Officer 1"],
      ["fieldOfficer2", "Field Officer 2"],
      ["supervisor", "Supervisor"],
    ] as const
  ).forEach(([key, label]) => {
    const block = data[key];
    if (block.signatureDataUrl && block.name.trim().length < 2) {
      errors[`${key}Name`] = `Enter ${label}'s name to match the signature.`;
    }
  });

  return errors;
}

export function LoanApplicationPage5({
  data,
  onChange,
  onBack,
  onComplete,
}: LoanApplicationPage5Props) {
  const [errors, setErrors] = useState<LoanPage5FieldErrors>({});

  const fo1StrokesRef = useRef<PointGroup[]>([]);
  const fo2StrokesRef = useRef<PointGroup[]>([]);
  const cashierStrokesRef = useRef<PointGroup[]>([]);
  const supervisorStrokesRef = useRef<PointGroup[]>([]);

  const clearError = (key: string) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const updateField = <K extends keyof LoanApplicationPage5Data>(
    field: K,
    value: LoanApplicationPage5Data[K]
  ) => {
    onChange({ ...data, [field]: value });
    clearError(field);
  };

  const updateStaffBlock = <
    K extends "fieldOfficer1" | "fieldOfficer2" | "cashier" | "supervisor"
  >(
    roleKey: K,
    field: keyof StaffSignatureBlock,
    value: string
  ) => {
    onChange({
      ...data,
      [roleKey]: {
        ...data[roleKey],
        [field]: value,
      },
    });
    const suffix =
      field === "signatureDataUrl"
        ? "Signature"
        : field === "name"
        ? "Name"
        : "Date";
    clearError(`${roleKey}${suffix}`);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validationErrors = validatePage5(data);
    setErrors(validationErrors);

    const firstErrorKey = Object.keys(validationErrors)[0];
    if (firstErrorKey) {
      const target = document.getElementById(`p5-${firstErrorKey}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        if (target instanceof HTMLInputElement) {
          target.focus({ preventScroll: true });
        }
      }
      return;
    }

    onComplete();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="divide-y divide-border-subtle"
    >
      {/* Header & Two Field Officers */}
      <section className="p-5 sm:p-8" aria-labelledby="section-staff-ack">
        <div className="flex items-start gap-3 border-b border-border-subtle pb-5">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-900"
            aria-hidden="true"
          >
            <ClipboardCheck className="h-5 w-5 text-emerald-600" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-emerald-700">
              Page 5 — Internal Sign-Off
            </p>
            <h2
              id="section-staff-ack"
              className="text-lg font-bold uppercase tracking-[0.03em] text-navy-900 sm:text-xl"
            >
              Acknowledgement by Staff
            </h2>
            <p className="mt-1 text-xs text-text-secondary sm:text-sm">
              Being Loans Officer(s), Cashier, and Supervisor of{" "}
              <strong className="text-navy-900">KYOZZI INVESTMENT LTD</strong>.
            </p>
          </div>
        </div>

        {/* Field Officers (1 & 2) */}
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <h3 className="text-sm font-bold uppercase tracking-[0.04em] text-navy-900">
                Field Officers (Loans Officers)
              </h3>
            </div>
            <span className="rounded-full border border-border-subtle bg-surface-page px-2.5 py-0.5 text-[11px] font-medium text-text-muted">
              Sign now or during verification
            </span>
          </div>

          <div className="mt-4 grid gap-5 lg:grid-cols-2">
            {(
              [
                {
                  key: "fieldOfficer1",
                  title: "Field Officer (1)",
                  strokes: fo1StrokesRef,
                },
                {
                  key: "fieldOfficer2",
                  title: "Field Officer (2)",
                  strokes: fo2StrokesRef,
                },
              ] as const
            ).map(({ key, title, strokes }) => (
              <div
                key={key}
                className="rounded-xl border border-border-subtle bg-white p-4 shadow-2xs sm:p-5"
              >
                <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
                  <p className="text-sm font-semibold text-navy-900">{title}</p>
                  {data[key].signatureDataUrl ? (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                      Signed
                    </span>
                  ) : (
                    <span className="rounded-full bg-navy-50 px-2 py-0.5 text-[11px] font-medium text-text-muted">
                      Pending
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-4">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor={`p5-${key}Name`}
                        className="block text-xs font-medium text-navy-900 sm:text-sm"
                      >
                        Full Name
                      </label>
                      <input
                        id={`p5-${key}Name`}
                        type="text"
                        value={data[key].name}
                        onChange={(e) =>
                          updateStaffBlock(key, "name", e.target.value)
                        }
                        placeholder={`${title} full name`}
                        className={inputClass(errors[`${key}Name`])}
                      />
                      {errors[`${key}Name`] && (
                        <p
                          role="alert"
                          className="mt-1 text-xs font-medium text-red-700"
                        >
                          {errors[`${key}Name`]}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor={`p5-${key}Date`}
                        className="block text-xs font-medium text-navy-900 sm:text-sm"
                      >
                        Date
                      </label>
                      <input
                        id={`p5-${key}Date`}
                        type="date"
                        value={data[key].date}
                        onChange={(e) =>
                          updateStaffBlock(key, "date", e.target.value)
                        }
                        className={inputClass()}
                      />
                    </div>
                  </div>

                  <SignaturePadField
                    id={`p5-${key}Signature`}
                    label={`${title} Signature`}
                    helperText="Sign using stylus pen or finger."
                    required={false}
                    compact
                    value={data[key].signatureDataUrl}
                    initialStrokes={strokes.current}
                    onChange={(dataUrl, nextStrokes) => {
                      if (nextStrokes) strokes.current = nextStrokes;
                      updateStaffBlock(key, "signatureDataUrl", dataUrl);
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Disbursement & Verification Statement */}
        <div className="mt-6 rounded-xl border border-border-subtle bg-surface-page/80 p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-muted">
            Disbursement &amp; Home/Workplace Verification Statement
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="p5-disbursementAmount"
                className="block text-sm font-medium text-navy-900"
              >
                Disbursed Loan Amount (UGX){" "}
                <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  id="p5-disbursementAmount"
                  type="text"
                  inputMode="numeric"
                  value={data.disbursementAmount}
                  onChange={(e) =>
                    updateField(
                      "disbursementAmount",
                      formatUgxInput(e.target.value)
                    )
                  }
                  placeholder="Amount in UGX"
                  className={`${inputClass(errors.disbursementAmount)} pr-14 font-semibold tabular-nums`}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 pt-1.5 text-xs font-semibold text-text-muted">
                  UGX
                </span>
              </div>
              {errors.disbursementAmount && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.disbursementAmount}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="p5-clientName"
                className="block text-sm font-medium text-navy-900"
              >
                For Client <span className="text-red-600">*</span>
              </label>
              <input
                id="p5-clientName"
                type="text"
                value={data.clientName}
                onChange={(e) => updateField("clientName", e.target.value)}
                placeholder="Client full name"
                className={inputClass(errors.clientName)}
              />
              {errors.clientName && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.clientName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="p5-principalAmount"
                className="block text-sm font-medium text-navy-900"
              >
                Qualifies For — Principal (UGX){" "}
                <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  id="p5-principalAmount"
                  type="text"
                  inputMode="numeric"
                  value={data.principalAmount}
                  onChange={(e) =>
                    updateField(
                      "principalAmount",
                      formatUgxInput(e.target.value)
                    )
                  }
                  className={`${inputClass(errors.principalAmount)} pr-14 tabular-nums`}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 pt-1.5 text-xs font-semibold text-text-muted">
                  UGX
                </span>
              </div>
              {errors.principalAmount && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.principalAmount}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="p5-interestAmount"
                className="block text-sm font-medium text-navy-900"
              >
                Interest (UGX) — Agreed for 30 Days{" "}
                <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  id="p5-interestAmount"
                  type="text"
                  inputMode="numeric"
                  value={data.interestAmount}
                  onChange={(e) =>
                    updateField(
                      "interestAmount",
                      formatUgxInput(e.target.value)
                    )
                  }
                  className={`${inputClass(errors.interestAmount)} pr-14 tabular-nums`}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 pt-1.5 text-xs font-semibold text-text-muted">
                  UGX
                </span>
              </div>
              {errors.interestAmount && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.interestAmount}
                </p>
              )}
            </div>
          </div>

          <p className="mt-4 rounded-lg border border-border-subtle bg-white p-3.5 text-sm leading-relaxed text-navy-900">
            I/We acknowledge disbursement of{" "}
            <strong>{data.disbursementAmount || "___"} UGX</strong> as a loan
            amount for <strong>{data.clientName || "the client"}</strong> and
            acknowledge to have visited his or her workplace and home. The
            information given by him or her about the occupation/work is true,
            and he/she qualifies for the loan amount of{" "}
            <strong>{data.principalAmount || "___"} UGX</strong> as principal
            and <strong>{data.interestAmount || "___"} UGX</strong> as interest
            being agreed to be paid within a period of <strong>30 days</strong>.
          </p>

          <label
            htmlFor="p5-visitConfirmed"
            className={`mt-3 flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
              data.visitConfirmed
                ? "border-emerald-600 bg-emerald-50/60"
                : "border-border-subtle bg-white hover:border-border-strong"
            }`}
          >
            <input
              id="p5-visitConfirmed"
              type="checkbox"
              checked={data.visitConfirmed}
              onChange={(e) => updateField("visitConfirmed", e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-600"
            />
            <span className="text-sm leading-relaxed text-navy-900">
              Workplace and home verification completed and occupation details
              confirmed.
            </span>
          </label>
        </div>
      </section>

      {/* Cashier Cash Out + Supervisor Sign-Off */}
      <section className="p-5 sm:p-8" aria-label="Cashier and supervisor signatures">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Cashier (Required) */}
          <div className="rounded-xl border border-emerald-600/30 bg-white p-4 shadow-2xs sm:p-5">
            <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <h3 className="text-sm font-bold uppercase tracking-[0.04em] text-navy-900">
                  Cash Out By — Cashier <span className="text-red-600">*</span>
                </h3>
              </div>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                Required
              </span>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="p5-cashierName"
                    className="block text-xs font-medium text-navy-900 sm:text-sm"
                  >
                    Cashier Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="p5-cashierName"
                    type="text"
                    value={data.cashier.name}
                    onChange={(e) =>
                      updateStaffBlock("cashier", "name", e.target.value)
                    }
                    placeholder="Cashier full name"
                    className={inputClass(errors.cashierName)}
                  />
                  {errors.cashierName && (
                    <p
                      role="alert"
                      className="mt-1 text-xs font-medium text-red-700"
                    >
                      {errors.cashierName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="p5-cashierDate"
                    className="block text-xs font-medium text-navy-900 sm:text-sm"
                  >
                    Date <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="p5-cashierDate"
                    type="date"
                    value={data.cashier.date}
                    onChange={(e) =>
                      updateStaffBlock("cashier", "date", e.target.value)
                    }
                    className={inputClass(errors.cashierDate)}
                  />
                  {errors.cashierDate && (
                    <p
                      role="alert"
                      className="mt-1 text-xs font-medium text-red-700"
                    >
                      {errors.cashierDate}
                    </p>
                  )}
                </div>
              </div>

              <SignaturePadField
                id="p5-cashierSignature"
                label="Cashier Signature"
                helperText="Cashier signs here to confirm disbursement / cash out."
                compact
                value={data.cashier.signatureDataUrl}
                initialStrokes={cashierStrokesRef.current}
                error={errors.cashierSignature}
                onChange={(dataUrl, nextStrokes) => {
                  if (nextStrokes) cashierStrokesRef.current = nextStrokes;
                  updateStaffBlock("cashier", "signatureDataUrl", dataUrl);
                }}
              />
            </div>
          </div>

          {/* Supervisor Sign-Off */}
          <div className="rounded-xl border border-border-subtle bg-white p-4 shadow-2xs sm:p-5">
            <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck
                  className="h-4 w-4 text-emerald-600"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-bold uppercase tracking-[0.04em] text-navy-900">
                  Supervisor Sign-Off
                </h3>
              </div>
              {data.supervisor.signatureDataUrl ? (
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Signed
                </span>
              ) : (
                <span className="rounded-full bg-navy-50 px-2 py-0.5 text-[11px] font-medium text-text-muted">
                  Optional Now
                </span>
              )}
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="p5-supervisorName"
                    className="block text-xs font-medium text-navy-900 sm:text-sm"
                  >
                    Supervisor Name
                  </label>
                  <input
                    id="p5-supervisorName"
                    type="text"
                    value={data.supervisor.name}
                    onChange={(e) =>
                      updateStaffBlock("supervisor", "name", e.target.value)
                    }
                    placeholder="Supervisor full name"
                    className={inputClass(errors.supervisorName)}
                  />
                  {errors.supervisorName && (
                    <p
                      role="alert"
                      className="mt-1 text-xs font-medium text-red-700"
                    >
                      {errors.supervisorName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="p5-supervisorDate"
                    className="block text-xs font-medium text-navy-900 sm:text-sm"
                  >
                    Date
                  </label>
                  <input
                    id="p5-supervisorDate"
                    type="date"
                    value={data.supervisor.date}
                    onChange={(e) =>
                      updateStaffBlock("supervisor", "date", e.target.value)
                    }
                    className={inputClass()}
                  />
                </div>
              </div>

              <SignaturePadField
                id="p5-supervisorSignature"
                label="Supervisor Signature"
                helperText="Supervisor signs here to approve and verify this application."
                required={false}
                compact
                value={data.supervisor.signatureDataUrl}
                initialStrokes={supervisorStrokesRef.current}
                onChange={(dataUrl, nextStrokes) => {
                  if (nextStrokes) supervisorStrokesRef.current = nextStrokes;
                  updateStaffBlock("supervisor", "signatureDataUrl", dataUrl);
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer Actions */}
      <div className="flex flex-col-reverse gap-3 bg-surface-page px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border-strong bg-white px-5 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Page 4</span>
        </button>

        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>View Full Form Review</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
