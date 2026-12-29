"use client";

import { useRef, useState, type FormEvent } from "react";
import type { PointGroup } from "signature_pad";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Shield,
} from "lucide-react";
import { SignaturePadField } from "@/components/loan/SignaturePadField";
import type {
  LoanApplicationPage1Data,
  LoanApplicationPage3Data,
  LoanPage3FieldErrors,
} from "@/types/loanApplication";
import { formatUgxInput, parseNumericAmount } from "@/utils/ugxWords";

interface LoanApplicationPage3Props {
  page1Data: LoanApplicationPage1Data;
  data: LoanApplicationPage3Data;
  onChange: (next: LoanApplicationPage3Data) => void;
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

function validatePage3(data: LoanApplicationPage3Data): LoanPage3FieldErrors {
  const errors: LoanPage3FieldErrors = {};

  if (!data.agreementDate) {
    errors.agreementDate = "Select the agreement date.";
  }
  if (data.ownerName.trim().length < 2) {
    errors.ownerName = "Enter the full name of the person tendering security.";
  }
  if (data.residentOf.trim().length < 2) {
    errors.residentOf = "Enter place of residence.";
  }
  if (data.zone.trim().length < 1) {
    errors.zone = "Enter the zone.";
  }
  if (data.telNo.trim().length < 7) {
    errors.telNo = "Enter a valid telephone number.";
  }
  if (data.workingAt.trim().length < 2) {
    errors.workingAt = "Enter workplace or business location.";
  }
  if (data.securityItem.trim().length < 3) {
    errors.securityItem =
      "Describe the collateral / security item being tendered.";
  }
  if (parseNumericAmount(data.loanAmount) <= 0) {
    errors.loanAmount = "Enter the loan amount secured (UGX).";
  }
  if (!data.securityConsentConfirmed) {
    errors.securityConsentConfirmed =
      "Please confirm consent to the loan security liquidation clause.";
  }

  if (data.borrowerName.trim().length < 2) {
    errors.borrowerName = "Enter the borrower's full name.";
  }
  if (!data.borrowerSignatureDataUrl) {
    errors.borrowerSignatureDataUrl = "Borrower signature is required.";
  }
  if (data.borrowerTel.trim().length < 7) {
    errors.borrowerTel = "Enter the borrower's telephone number.";
  }

  if (data.witnessName.trim().length < 2) {
    errors.witnessName = "Enter the witness's full name.";
  }
  if (!data.witnessSignatureDataUrl) {
    errors.witnessSignatureDataUrl = "Witness signature is required.";
  }
  if (data.witnessTel.trim().length < 7) {
    errors.witnessTel = "Enter the witness's telephone number.";
  }

  return errors;
}

export function LoanApplicationPage3({
  page1Data,
  data,
  onChange,
  onBack,
  onComplete,
}: LoanApplicationPage3Props) {
  const [errors, setErrors] = useState<LoanPage3FieldErrors>({});
  const [borrowerSigKey, setBorrowerSigKey] = useState(0);

  const borrowerStrokesRef = useRef<PointGroup[]>([]);
  const witnessStrokesRef = useRef<PointGroup[]>([]);

  const clearError = (key: keyof LoanApplicationPage3Data) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const updateField = <K extends keyof LoanApplicationPage3Data>(
    field: K,
    value: LoanApplicationPage3Data[K]
  ) => {
    onChange({ ...data, [field]: value });
    clearError(field);
  };

  const handleCopyBorrowerSignature = () => {
    if (!page1Data.signatureDataUrl) return;
    borrowerStrokesRef.current = [];
    updateField("borrowerSignatureDataUrl", page1Data.signatureDataUrl);
    setBorrowerSigKey((k) => k + 1);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validationErrors = validatePage3(data);
    setErrors(validationErrors);

    const firstErrorKey = Object.keys(validationErrors)[0] as
      | keyof LoanApplicationPage3Data
      | undefined;

    if (firstErrorKey) {
      const target = document.getElementById(`p3-${firstErrorKey}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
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
      {/* Agreement Header & Details */}
      <section className="p-5 sm:p-8" aria-labelledby="section-security-agreement">
        <div className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-900"
              aria-hidden="true"
            >
              <Shield className="h-5 w-5 text-emerald-600" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-text-muted">
                Republic of Uganda
              </p>
              <h2
                id="section-security-agreement"
                className="text-lg font-bold tracking-[-0.01em] text-navy-900 sm:text-xl"
              >
                Loan Security Agreement
              </h2>
            </div>
          </div>

          <div className="w-full sm:w-48">
            <label
              htmlFor="p3-agreementDate"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.05em] text-text-muted"
            >
              <Calendar className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>
                Date <span className="text-red-600">*</span>
              </span>
            </label>
            <input
              id="p3-agreementDate"
              type="date"
              value={data.agreementDate}
              onChange={(e) => updateField("agreementDate", e.target.value)}
              className={inputClass(errors.agreementDate)}
            />
            {errors.agreementDate && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                {errors.agreementDate}
              </p>
            )}
          </div>
        </div>

        {/* Security Declaration Fields */}
        <div className="mt-6 rounded-xl border border-border-subtle bg-surface-page/80 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2 lg:col-span-1">
              <label
                htmlFor="p3-ownerName"
                className="block text-sm font-medium text-navy-900"
              >
                I/We (Full Name) <span className="text-red-600">*</span>
              </label>
              <input
                id="p3-ownerName"
                type="text"
                value={data.ownerName}
                onChange={(e) => updateField("ownerName", e.target.value)}
                placeholder="Full name"
                className={inputClass(errors.ownerName)}
              />
              {errors.ownerName && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.ownerName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="p3-residentOf"
                className="block text-sm font-medium text-navy-900"
              >
                Resident of <span className="text-red-600">*</span>
              </label>
              <input
                id="p3-residentOf"
                type="text"
                value={data.residentOf}
                onChange={(e) => updateField("residentOf", e.target.value)}
                placeholder="Village / Area"
                className={inputClass(errors.residentOf)}
              />
              {errors.residentOf && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.residentOf}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="p3-zone"
                className="block text-sm font-medium text-navy-900"
              >
                Zone <span className="text-red-600">*</span>
              </label>
              <input
                id="p3-zone"
                type="text"
                value={data.zone}
                onChange={(e) => updateField("zone", e.target.value)}
                placeholder="Zone name"
                className={inputClass(errors.zone)}
              />
              {errors.zone && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.zone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="p3-telNo"
                className="block text-sm font-medium text-navy-900"
              >
                Tel no. <span className="text-red-600">*</span>
              </label>
              <input
                id="p3-telNo"
                type="tel"
                inputMode="tel"
                value={data.telNo}
                onChange={(e) => updateField("telNo", e.target.value)}
                placeholder="07XXXXXXXX"
                className={inputClass(errors.telNo)}
              />
              {errors.telNo && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.telNo}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="p3-workingAt"
                className="block text-sm font-medium text-navy-900"
              >
                Working at <span className="text-red-600">*</span>
              </label>
              <input
                id="p3-workingAt"
                type="text"
                value={data.workingAt}
                onChange={(e) => updateField("workingAt", e.target.value)}
                placeholder="Workplace / Business location"
                className={inputClass(errors.workingAt)}
              />
              {errors.workingAt && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.workingAt}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="p3-loanAmount"
                className="block text-sm font-medium text-navy-900"
              >
                For Loan Amount (UGX) <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <input
                  id="p3-loanAmount"
                  type="text"
                  inputMode="numeric"
                  value={data.loanAmount}
                  onChange={(e) =>
                    updateField("loanAmount", formatUgxInput(e.target.value))
                  }
                  placeholder="Amount in UGX"
                  className={`${inputClass(errors.loanAmount)} pr-14 font-semibold tabular-nums`}
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 pt-1.5 text-xs font-semibold text-text-muted">
                  UGX
                </span>
              </div>
              {errors.loanAmount && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.loanAmount}
                </p>
              )}
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label
                htmlFor="p3-securityItem"
                className="block text-sm font-medium text-navy-900"
              >
                Hereby Tender in My (Collateral / Security Description){" "}
                <span className="text-red-600">*</span>
              </label>
              <textarea
                id="p3-securityItem"
                rows={3}
                value={data.securityItem}
                onChange={(e) => updateField("securityItem", e.target.value)}
                placeholder="Describe the security tendered (e.g. motorcycle make/registration, appliance serial number, land agreement details, etc.)"
                className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-[15px] text-navy-900 placeholder:text-text-muted/70 transition-colors focus:border-emerald-600 ${
                  errors.securityItem
                    ? "border-red-500/80 bg-red-50/20 focus:border-red-600"
                    : "border-border-strong hover:border-navy-700/60"
                }`}
              />
              {errors.securityItem && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.securityItem}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Exact Legal Default / Liquidation Clause */}
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-sm leading-relaxed text-amber-950 sm:p-5 sm:text-[15px]">
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <p>
            I further state and consent that, in case of Loan default,{" "}
            <strong>KYOZZI INVESTMENTS LIMITED</strong> shall be at liberty to
            sell and liquidate the security mentioned above to recover the loan
            amount outstanding plus interests and costs incurred during
            recovery.
          </p>
        </div>

        <label
          htmlFor="p3-securityConsentConfirmed"
          className={`mt-4 flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
            data.securityConsentConfirmed
              ? "border-emerald-600 bg-emerald-50/60"
              : errors.securityConsentConfirmed
              ? "border-red-500/80 bg-red-50/20"
              : "border-border-subtle bg-surface-page hover:border-border-strong"
          }`}
        >
          <input
            id="p3-securityConsentConfirmed"
            type="checkbox"
            checked={data.securityConsentConfirmed}
            onChange={(e) =>
              updateField("securityConsentConfirmed", e.target.checked)
            }
            className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-600"
          />
          <span className="text-sm leading-relaxed text-navy-900">
            I confirm the borrower/owner understands and consents to tendering
            the security described above under this Loan Security Agreement.{" "}
            <span className="text-red-600">*</span>
          </span>
        </label>
        {errors.securityConsentConfirmed && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-700">
            {errors.securityConsentConfirmed}
          </p>
        )}
      </section>

      {/* Two-Column Borrower & Witness Signing Section */}
      <section className="p-5 sm:p-8" aria-label="Borrower and witness signatures">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Left: Borrower */}
          <div className="rounded-xl border border-border-subtle bg-white p-4 shadow-2xs sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <h3 className="text-sm font-bold uppercase tracking-[0.04em] text-navy-900">
                Borrower
              </h3>
              {page1Data.signatureDataUrl && (
                <button
                  type="button"
                  onClick={handleCopyBorrowerSignature}
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Copy from Page 1
                </button>
              )}
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="p3-borrowerName"
                  className="block text-sm font-medium text-navy-900"
                >
                  Names of Borrower <span className="text-red-600">*</span>
                </label>
                <input
                  id="p3-borrowerName"
                  type="text"
                  value={data.borrowerName}
                  onChange={(e) => updateField("borrowerName", e.target.value)}
                  placeholder="Borrower full name"
                  className={inputClass(errors.borrowerName)}
                />
                {errors.borrowerName && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                    {errors.borrowerName}
                  </p>
                )}
              </div>

              <SignaturePadField
                key={borrowerSigKey}
                id="p3-borrowerSignatureDataUrl"
                label="Borrower Sign"
                helperText="Borrower signs here using pen or finger."
                compact
                value={data.borrowerSignatureDataUrl}
                initialStrokes={borrowerStrokesRef.current}
                error={errors.borrowerSignatureDataUrl}
                onChange={(dataUrl, strokes) => {
                  if (strokes) borrowerStrokesRef.current = strokes;
                  updateField("borrowerSignatureDataUrl", dataUrl);
                }}
              />

              <div>
                <label
                  htmlFor="p3-borrowerTel"
                  className="block text-sm font-medium text-navy-900"
                >
                  Tel <span className="text-red-600">*</span>
                </label>
                <input
                  id="p3-borrowerTel"
                  type="tel"
                  inputMode="tel"
                  value={data.borrowerTel}
                  onChange={(e) => updateField("borrowerTel", e.target.value)}
                  placeholder="Borrower phone number"
                  className={inputClass(errors.borrowerTel)}
                />
                {errors.borrowerTel && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                    {errors.borrowerTel}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right: Witness */}
          <div className="rounded-xl border border-border-subtle bg-white p-4 shadow-2xs sm:p-5">
            <div className="border-b border-border-subtle pb-3">
              <h3 className="text-sm font-bold uppercase tracking-[0.04em] text-navy-900">
                Witness
              </h3>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="p3-witnessName"
                  className="block text-sm font-medium text-navy-900"
                >
                  Names of the Witness <span className="text-red-600">*</span>
                </label>
                <input
                  id="p3-witnessName"
                  type="text"
                  value={data.witnessName}
                  onChange={(e) => updateField("witnessName", e.target.value)}
                  placeholder="Witness full name"
                  className={inputClass(errors.witnessName)}
                />
                {errors.witnessName && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                    {errors.witnessName}
                  </p>
                )}
              </div>

              <SignaturePadField
                id="p3-witnessSignatureDataUrl"
                label="Witness Sign"
                helperText="Witness signs here using pen or finger."
                compact
                value={data.witnessSignatureDataUrl}
                initialStrokes={witnessStrokesRef.current}
                error={errors.witnessSignatureDataUrl}
                onChange={(dataUrl, strokes) => {
                  if (strokes) witnessStrokesRef.current = strokes;
                  updateField("witnessSignatureDataUrl", dataUrl);
                }}
              />

              <div>
                <label
                  htmlFor="p3-witnessTel"
                  className="block text-sm font-medium text-navy-900"
                >
                  Tel <span className="text-red-600">*</span>
                </label>
                <input
                  id="p3-witnessTel"
                  type="tel"
                  inputMode="tel"
                  value={data.witnessTel}
                  onChange={(e) => updateField("witnessTel", e.target.value)}
                  placeholder="Witness phone number"
                  className={inputClass(errors.witnessTel)}
                />
                {errors.witnessTel && (
                  <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                    {errors.witnessTel}
                  </p>
                )}
              </div>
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
          <span>Back to Page 2</span>
        </button>

        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>Review Complete Application</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
