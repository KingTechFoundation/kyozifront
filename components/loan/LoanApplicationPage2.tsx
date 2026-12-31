"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import type { PointGroup } from "signature_pad";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  CheckCircle2,
  Fingerprint,
  Trash2,
  Users,
} from "lucide-react";
import { SignaturePadField } from "@/components/loan/SignaturePadField";
import type {
  GuarantorEntry,
  LoanApplicationPage1Data,
  LoanApplicationPage2Data,
  LoanPage2FieldErrors,
} from "@/types/loanApplication";
import { formatUgxInput, parseNumericAmount } from "@/utils/ugxWords";

interface LoanApplicationPage2Props {
  page1Data: LoanApplicationPage1Data;
  data: LoanApplicationPage2Data;
  onChange: (next: LoanApplicationPage2Data) => void;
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

function validatePage2(data: LoanApplicationPage2Data): LoanPage2FieldErrors {
  const errors: LoanPage2FieldErrors = {};

  if (data.declarantName.trim().length < 2) {
    errors.declarantName = "Enter the guarantor's full name.";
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
  if (data.borrowerNameKnown.trim().length < 2) {
    errors.borrowerNameKnown = "Enter the borrower's full name.";
  }
  if (parseNumericAmount(data.recommendedLoanAmount) <= 0) {
    errors.recommendedLoanAmount = "Enter the recommended loan amount (UGX).";
  }

  // Guarantor 1 is required
  const g1 = data.guarantors[0];
  if (g1.name.trim().length < 2) {
    errors.guarantor0Name = "Enter the guarantor's full name.";
  }
  if (g1.phone.trim().length < 7) {
    errors.guarantor0Phone = "Enter the guarantor's phone number.";
  }
  if (!g1.signatureDataUrl) {
    errors.guarantor0Signature = "The guarantor's signature or stamp is required.";
  }
  if (!g1.date) {
    errors.guarantor0Date = "Select the date for the guarantor.";
  }

  if (data.consentWitnessName.trim().length < 2) {
    errors.consentWitnessName =
      "Enter the name confirming understanding of the terms.";
  }
  if (!data.consentWitnessSignatureDataUrl) {
    errors.consentWitnessSignatureDataUrl =
      "Signature confirming understanding is required.";
  }

  if (!data.acceptanceConfirmed) {
    errors.acceptanceConfirmed =
      "Please confirm the borrower accepts the loan agreement terms and conditions.";
  }
  if (data.borrowerName.trim().length < 2) {
    errors.borrowerName = "Enter the borrower's full name.";
  }
  if (!data.borrowerSignatureDataUrl) {
    errors.borrowerSignatureDataUrl = "Borrower's signature is required.";
  }
  if (!data.acceptanceDate) {
    errors.acceptanceDate = "Select the acceptance date.";
  }

  return errors;
}

export function LoanApplicationPage2({
  page1Data,
  data,
  onChange,
  onBack,
  onComplete,
}: LoanApplicationPage2Props) {
  const [errors, setErrors] = useState<LoanPage2FieldErrors>({});
  const [borrowerSigKey, setBorrowerSigKey] = useState(0);

  const guarantorStrokesRef = useRef<PointGroup[]>([]);
  const witnessStrokesRef = useRef<PointGroup[]>([]);
  const borrowerStrokesRef = useRef<PointGroup[]>([]);
  const thumbInputRef = useRef<HTMLInputElement | null>(null);

  const clearError = (key: string) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const updateField = <K extends keyof LoanApplicationPage2Data>(
    field: K,
    value: LoanApplicationPage2Data[K]
  ) => {
    onChange({ ...data, [field]: value });
    clearError(field);
  };

  const updateGuarantor = <K extends keyof GuarantorEntry>(
    field: K,
    value: GuarantorEntry[K]
  ) => {
    onChange({
      ...data,
      guarantors: [{ ...data.guarantors[0], [field]: value }],
    });

    if (field === "name") clearError("guarantor0Name");
    if (field === "phone") clearError("guarantor0Phone");
    if (field === "signatureDataUrl") clearError("guarantor0Signature");
    if (field === "date") clearError("guarantor0Date");
  };

  const handleThumbUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateField("thumbPrintDataUrl", reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUsePage1Signature = () => {
    if (!page1Data.signatureDataUrl) return;
    borrowerStrokesRef.current = [];
    updateField("borrowerSignatureDataUrl", page1Data.signatureDataUrl);
    setBorrowerSigKey((k) => k + 1);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validationErrors = validatePage2(data);
    setErrors(validationErrors);

    const firstErrorKey = Object.keys(validationErrors)[0];
    if (firstErrorKey) {
      const target = document.getElementById(`p2-${firstErrorKey}`);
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

  const guarantor = data.guarantors[0];

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="divide-y divide-border-subtle"
    >
      {/* SECTION 6: GUARANTOR CONSENT */}
      <section className="p-5 sm:p-8" aria-labelledby="section-guarantor-consent">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-50 text-sm font-bold text-navy-900"
            aria-hidden="true"
          >
            6
          </span>
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            <h2
              id="section-guarantor-consent"
              className="text-base font-bold uppercase tracking-[0.04em] text-navy-900"
            >
              Guarantor Consent
            </h2>
          </div>
        </div>

        {/* Interactive declaration card matching exact paper wording */}
        <div className="mt-5 rounded-xl border border-border-subtle bg-surface-page/80 p-4 sm:p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-text-muted">
            Guarantor Declaration
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2 lg:col-span-1">
              <label
                htmlFor="p2-declarantName"
                className="block text-sm font-medium text-navy-900"
              >
                I/We (Guarantor Name) <span className="text-red-600">*</span>
              </label>
              <input
                id="p2-declarantName"
                type="text"
                value={data.declarantName}
                onChange={(e) => {
                  const val = e.target.value;
                  onChange({
                    ...data,
                    declarantName: val,
                    guarantors: [
                      {
                        ...data.guarantors[0],
                        name: data.guarantors[0].name || val,
                      },
                    ],
                  });
                  clearError("declarantName");
                }}
                placeholder="Full name"
                className={inputClass(errors.declarantName)}
              />
              {errors.declarantName && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.declarantName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="p2-residentOf"
                className="block text-sm font-medium text-navy-900"
              >
                Resident of <span className="text-red-600">*</span>
              </label>
              <input
                id="p2-residentOf"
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
                htmlFor="p2-zone"
                className="block text-sm font-medium text-navy-900"
              >
                Zone <span className="text-red-600">*</span>
              </label>
              <input
                id="p2-zone"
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
                htmlFor="p2-telNo"
                className="block text-sm font-medium text-navy-900"
              >
                Tel No. <span className="text-red-600">*</span>
              </label>
              <input
                id="p2-telNo"
                type="tel"
                inputMode="tel"
                value={data.telNo}
                onChange={(e) => updateField("telNo", e.target.value)}
                placeholder="e.g. 07XXXXXXXX"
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
                htmlFor="p2-workingAt"
                className="block text-sm font-medium text-navy-900"
              >
                Working at <span className="text-red-600">*</span>
              </label>
              <input
                id="p2-workingAt"
                type="text"
                value={data.workingAt}
                onChange={(e) => updateField("workingAt", e.target.value)}
                placeholder="Employer / Business"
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
                htmlFor="p2-borrowerNameKnown"
                className="block text-sm font-medium text-navy-900"
              >
                Knows Mr./Miss/Mrs. <span className="text-red-600">*</span>
              </label>
              <input
                id="p2-borrowerNameKnown"
                type="text"
                value={data.borrowerNameKnown}
                onChange={(e) => updateField("borrowerNameKnown", e.target.value)}
                placeholder="Borrower full name"
                className={inputClass(errors.borrowerNameKnown)}
              />
              {errors.borrowerNameKnown && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.borrowerNameKnown}
                </p>
              )}
            </div>
          </div>

          <p className="mt-4 rounded-lg border border-border-subtle bg-white p-3.5 text-sm leading-relaxed text-navy-900">
            I hereby declare in certain terms that I know{" "}
            <strong>{data.borrowerNameKnown || "the borrower"}</strong> and I
            stand surety and guarantee that I will pay his/her loan with the
            accrued interest in the event that he/she fails to pay regardless of
            the circumstances, and I therefore recommend him/her for the loan
            amount equal to:
          </p>

          <div className="mt-3 max-w-sm">
            <label
              htmlFor="p2-recommendedLoanAmount"
              className="block text-sm font-medium text-navy-900"
            >
              Recommended Loan Amount (UGX){" "}
              <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <input
                id="p2-recommendedLoanAmount"
                type="text"
                inputMode="numeric"
                value={data.recommendedLoanAmount}
                onChange={(e) =>
                  updateField(
                    "recommendedLoanAmount",
                    formatUgxInput(e.target.value)
                  )
                }
                placeholder="Amount in UGX"
                className={`${inputClass(errors.recommendedLoanAmount)} pr-14 font-semibold tabular-nums`}
              />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 pt-1.5 text-xs font-semibold text-text-muted">
                UGX
              </span>
            </div>
            {errors.recommendedLoanAmount && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                {errors.recommendedLoanAmount}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-navy-900/15 bg-white shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-900/10 bg-navy-900 px-4 py-3 text-white sm:px-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-300">
                One surety only
              </p>
              <h3 className="text-sm font-semibold">Guarantor signature card</h3>
            </div>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-emerald-100">
              Required
            </span>
          </div>

          <div className="grid gap-4 p-4 sm:grid-cols-3 sm:p-5">
            <div>
              <label
                htmlFor="p2-guarantorName"
                className="block text-xs font-medium text-navy-900 sm:text-sm"
              >
                Name of Guarantor <span className="text-red-600">*</span>
              </label>
              <input
                id="p2-guarantorName"
                type="text"
                value={guarantor.name}
                onChange={(e) => updateGuarantor("name", e.target.value)}
                placeholder="Full name"
                className={inputClass(errors.guarantor0Name)}
              />
              {errors.guarantor0Name && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.guarantor0Name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="p2-guarantorPhone"
                className="block text-xs font-medium text-navy-900 sm:text-sm"
              >
                Phone No. <span className="text-red-600">*</span>
              </label>
              <input
                id="p2-guarantorPhone"
                type="tel"
                inputMode="tel"
                value={guarantor.phone}
                onChange={(e) => updateGuarantor("phone", e.target.value)}
                placeholder="07XXXXXXXX"
                className={inputClass(errors.guarantor0Phone)}
              />
              {errors.guarantor0Phone && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.guarantor0Phone}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="p2-guarantorDate"
                className="block text-xs font-medium text-navy-900 sm:text-sm"
              >
                Date <span className="text-red-600">*</span>
              </label>
              <input
                id="p2-guarantorDate"
                type="date"
                value={guarantor.date}
                onChange={(e) => updateGuarantor("date", e.target.value)}
                className={inputClass(errors.guarantor0Date)}
              />
              {errors.guarantor0Date && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.guarantor0Date}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-dashed border-navy-900/15 px-4 pb-5 sm:px-5">
            <SignaturePadField
              id="p2-guarantorSignature"
              label="Guarantor Signature / Stamp"
              helperText="The single guarantor signs here with a pen or finger."
              guideText="Sign above this line"
              required
              compact
              value={guarantor.signatureDataUrl}
              initialStrokes={guarantorStrokesRef.current}
              error={errors.guarantor0Signature}
              onChange={(dataUrl, strokes) => {
                if (strokes) guarantorStrokesRef.current = strokes;
                updateGuarantor("signatureDataUrl", dataUrl);
              }}
            />
          </div>
        </div>

        {/* Translation / understanding confirmation clause */}
        <div className="mt-6 rounded-xl border border-emerald-600/20 bg-emerald-50/50 p-4 sm:p-5">
          <p className="text-sm leading-relaxed text-navy-900">
            I/We also state that we have read and understood or been translated
            and explained about the terms above and we fully understand them and
            we hereby append our signatures as evidence for having understood
            the above terms under which we consented to stand surety to the
            borrower signed below.
          </p>

          <div className="mt-4 grid gap-4">
            <div className="max-w-md">
              <label
                htmlFor="p2-consentWitnessName"
                className="block text-sm font-medium text-navy-900"
              >
                Name <span className="text-red-600">*</span>
              </label>
              <input
                id="p2-consentWitnessName"
                type="text"
                value={data.consentWitnessName}
                onChange={(e) =>
                  updateField("consentWitnessName", e.target.value)
                }
                placeholder="Name of consenting guarantor"
                className={inputClass(errors.consentWitnessName)}
              />
              {errors.consentWitnessName && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.consentWitnessName}
                </p>
              )}
            </div>

            <SignaturePadField
              id="p2-consentWitnessSignatureDataUrl"
              label="Consent Evidence Signature"
              helperText="Sign as evidence that the terms above were read, translated, and understood."
              compact
              value={data.consentWitnessSignatureDataUrl}
              initialStrokes={witnessStrokesRef.current}
              error={errors.consentWitnessSignatureDataUrl}
              onChange={(dataUrl, strokes) => {
                if (strokes) witnessStrokesRef.current = strokes;
                updateField("consentWitnessSignatureDataUrl", dataUrl);
              }}
            />
          </div>
        </div>
      </section>

      {/* SECTION 7: ACCEPTANCE */}
      <section className="p-5 sm:p-8" aria-labelledby="section-acceptance">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-50 text-sm font-bold text-navy-900"
            aria-hidden="true"
          >
            7
          </span>
          <h2
            id="section-acceptance"
            className="text-base font-bold uppercase tracking-[0.04em] text-navy-900"
          >
            Acceptance
          </h2>
        </div>

        <div className="mt-4 rounded-xl border border-border-subtle bg-surface-page p-4 text-sm leading-relaxed text-navy-900 sm:p-5 sm:text-[15px]">
          I/We accept the approved loan upon terms and conditions contained in
          the loan agreement between{" "}
          <strong>Kyozzi Investment Limited</strong> and myself/ourselves AND
          hereby confirm that I/We have fully understood the implications of the
          conditions contained in the loan agreement and that the information
          I/We have given above is true and accurate to the best of our/my
          knowledge.
        </div>

        <label
          htmlFor="p2-acceptanceConfirmed"
          className={`mt-4 flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
            data.acceptanceConfirmed
              ? "border-emerald-600 bg-emerald-50/60"
              : errors.acceptanceConfirmed
              ? "border-red-500/80 bg-red-50/20"
              : "border-border-subtle bg-surface-page hover:border-border-strong"
          }`}
        >
          <input
            id="p2-acceptanceConfirmed"
            type="checkbox"
            checked={data.acceptanceConfirmed}
            onChange={(e) =>
              updateField("acceptanceConfirmed", e.target.checked)
            }
            className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-600"
          />
          <span className="text-sm leading-relaxed text-navy-900">
            I confirm that the borrower accepts the terms and conditions and
            declares all information provided is true and accurate.{" "}
            <span className="text-red-600">*</span>
          </span>
        </label>
        {errors.acceptanceConfirmed && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-700">
            {errors.acceptanceConfirmed}
          </p>
        )}

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="p2-borrowerName"
              className="block text-sm font-medium text-navy-900"
            >
              Name of Borrower <span className="text-red-600">*</span>
            </label>
            <input
              id="p2-borrowerName"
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

          <div>
            <label
              htmlFor="p2-acceptanceDate"
              className="flex items-center gap-1.5 text-sm font-medium text-navy-900"
            >
              <Calendar className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>
                Date <span className="text-red-600">*</span>
              </span>
            </label>
            <input
              id="p2-acceptanceDate"
              type="date"
              value={data.acceptanceDate}
              onChange={(e) => updateField("acceptanceDate", e.target.value)}
              className={inputClass(errors.acceptanceDate)}
            />
            {errors.acceptanceDate && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                {errors.acceptanceDate}
              </p>
            )}
          </div>
        </div>

        {/* Borrower Signature + Thumb Print */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="mb-2 flex justify-end">
              {page1Data.signatureDataUrl && (
                <button
                  type="button"
                  onClick={handleUsePage1Signature}
                  className="text-xs font-semibold text-emerald-700 hover:underline"
                >
                  Copy borrower signature from Page 1
                </button>
              )}
            </div>
            <SignaturePadField
              key={borrowerSigKey}
              id="p2-borrowerSignatureDataUrl"
              label="Borrower's Signature"
              helperText="Borrower signs here using the stylus pen or finger."
              compact
              value={data.borrowerSignatureDataUrl}
              initialStrokes={borrowerStrokesRef.current}
              error={errors.borrowerSignatureDataUrl}
              onChange={(dataUrl, strokes) => {
                if (strokes) borrowerStrokesRef.current = strokes;
                updateField("borrowerSignatureDataUrl", dataUrl);
              }}
            />
          </div>

          {/* Thumb Print Box */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2 lg:mt-6">
              <Fingerprint
                className="h-4 w-4 text-emerald-600"
                aria-hidden="true"
              />
              <span className="text-sm font-semibold text-navy-900">
                Thumb Print
              </span>
              <span className="text-xs text-text-muted">(Optional)</span>
            </div>
            <p className="mt-1.5 text-xs text-text-secondary">
              Capture or upload a thumbprint photo if required.
            </p>

            <input
              ref={thumbInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleThumbUpload}
              className="hidden"
            />

            <div className="mt-2.5 flex h-[150px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-border-strong bg-surface-page p-3 text-center">
              {data.thumbPrintDataUrl ? (
                <div className="relative flex h-full w-full items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={data.thumbPrintDataUrl}
                    alt="Borrower thumbprint preview"
                    className="max-h-full max-w-full rounded-lg object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => updateField("thumbPrintDataUrl", "")}
                    aria-label="Remove thumbprint"
                    className="absolute right-0 top-0 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-white text-red-600 shadow-xs hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <>
                  <Fingerprint
                    className="h-8 w-8 text-text-muted/70"
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    onClick={() => thumbInputRef.current?.click()}
                    className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-strong bg-white px-3 text-xs font-semibold text-navy-900 transition-colors hover:bg-navy-50"
                  >
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Capture / Upload</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Navigation Footer */}
      <div className="flex flex-col-reverse gap-3 bg-surface-page px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border-strong bg-white px-5 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Page 1</span>
        </button>

        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
        >
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>Review Complete Form</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
