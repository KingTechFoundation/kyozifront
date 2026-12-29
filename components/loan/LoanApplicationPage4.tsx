"use client";

import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Scale,
  Shield,
} from "lucide-react";
import type {
  LoanApplicationPage3Data,
  LoanApplicationPage4Data,
  LoanPage4FieldErrors,
} from "@/types/loanApplication";
import { formatUgxInput, parseNumericAmount } from "@/utils/ugxWords";

interface LoanApplicationPage4Props {
  page3Data: LoanApplicationPage3Data;
  data: LoanApplicationPage4Data;
  onChange: (next: LoanApplicationPage4Data) => void;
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

function validatePage4(data: LoanApplicationPage4Data): LoanPage4FieldErrors {
  const errors: LoanPage4FieldErrors = {};

  if (!data.agreementDate) {
    errors.agreementDate = "Select the agreement date.";
  }
  if (data.borrowerName.trim().length < 2) {
    errors.borrowerName = "Enter the borrower's full name.";
  }
  if (data.borrowerAddress.trim().length < 2) {
    errors.borrowerAddress = "Enter the borrower's address / location.";
  }
  if (parseNumericAmount(data.durationMonths) <= 0) {
    errors.durationMonths = "Enter loan duration in months (e.g. 1).";
  }
  if (!data.effectiveDate) {
    errors.effectiveDate = "Select the effective start date.";
  }
  if (!data.maturityDate) {
    errors.maturityDate = "Select the maturity date.";
  } else if (data.effectiveDate && data.maturityDate < data.effectiveDate) {
    errors.maturityDate = "Maturity date cannot be before the effective date.";
  }
  if (parseNumericAmount(data.principal) <= 0) {
    errors.principal = "Enter the principal amount (UGX).";
  }
  if (data.interest.trim() === "") {
    errors.interest = "Enter the interest amount (UGX).";
  }
  if (parseNumericAmount(data.totalRepayable) <= 0) {
    errors.totalRepayable = "Enter the total repayable amount (UGX).";
  }
  if (!data.agreementConfirmed) {
    errors.agreementConfirmed =
      "Please confirm the borrower has read and agreed to all Loan Agreement terms.";
  }

  return errors;
}

export function LoanApplicationPage4({
  page3Data,
  data,
  onChange,
  onBack,
  onComplete,
}: LoanApplicationPage4Props) {
  const [errors, setErrors] = useState<LoanPage4FieldErrors>({});
  const [totalManuallyEdited, setTotalManuallyEdited] = useState(false);

  const clearError = (key: keyof LoanApplicationPage4Data) => {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const updateField = <K extends keyof LoanApplicationPage4Data>(
    field: K,
    value: LoanApplicationPage4Data[K]
  ) => {
    onChange({ ...data, [field]: value });
    clearError(field);
  };

  const updateMoneyPair = (nextPrincipal: string, nextInterest: string) => {
    const sum =
      parseNumericAmount(nextPrincipal) + parseNumericAmount(nextInterest);
    onChange({
      ...data,
      principal: nextPrincipal,
      interest: nextInterest,
      totalRepayable: totalManuallyEdited
        ? data.totalRepayable
        : sum > 0
        ? formatUgxInput(String(sum))
        : "",
    });
    clearError("principal");
    clearError("interest");
    if (!totalManuallyEdited && sum > 0) clearError("totalRepayable");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validationErrors = validatePage4(data);
    setErrors(validationErrors);

    const firstErrorKey = Object.keys(validationErrors)[0] as
      | keyof LoanApplicationPage4Data
      | undefined;

    if (firstErrorKey) {
      const target = document.getElementById(`p4-${firstErrorKey}`);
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
      {/* Document Header */}
      <section className="p-5 sm:p-8" aria-labelledby="section-loan-agreement">
        <div className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-900"
              aria-hidden="true"
            >
              <Scale className="h-5 w-5 text-emerald-600" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-text-muted">
                The Republic of Uganda
              </p>
              <h2
                id="section-loan-agreement"
                className="text-lg font-bold tracking-[-0.01em] text-navy-900 sm:text-xl"
              >
                Loan Agreement
              </h2>
            </div>
          </div>

          <div className="w-full sm:w-48">
            <label
              htmlFor="p4-agreementDate"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.05em] text-text-muted"
            >
              <Calendar
                className="h-3.5 w-3.5 text-emerald-600"
                aria-hidden="true"
              />
              <span>
                Made This Day <span className="text-red-600">*</span>
              </span>
            </label>
            <input
              id="p4-agreementDate"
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

        {/* Parties Preamble */}
        <div className="mt-6 rounded-xl border border-border-subtle bg-surface-page/80 p-4 text-sm leading-relaxed text-navy-900 sm:p-5">
          <p>
            Between <strong>KYOZZI INVESTMENTS LIMITED</strong>{" "}
            (&ldquo;the Lender&rdquo;, which expression shall where the context
            so permits include the successors in title, attorneys and assigns)
            of the one hand,
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="p4-borrowerName"
                className="block text-sm font-medium text-navy-900"
              >
                And (Borrower Full Name) <span className="text-red-600">*</span>
              </label>
              <input
                id="p4-borrowerName"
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
                htmlFor="p4-borrowerAddress"
                className="block text-sm font-medium text-navy-900"
              >
                Of (Borrower Address) <span className="text-red-600">*</span>
              </label>
              <input
                id="p4-borrowerAddress"
                type="text"
                value={data.borrowerAddress}
                onChange={(e) => updateField("borrowerAddress", e.target.value)}
                placeholder="Physical address / Residence"
                className={inputClass(errors.borrowerAddress)}
              />
              {errors.borrowerAddress && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.borrowerAddress}
                </p>
              )}
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-text-secondary sm:text-[13px]">
            (Herein called &ldquo;the Borrower&rdquo;, which expression shall
            where the context so permits include his/her/its successors and
            assigns.) The Borrower has requested a loan from the Lender and the
            Lender is willing to grant such request.
          </p>
        </div>

        {/* Terms & Conditions */}
        <div className="mt-6">
          <h3 className="text-sm font-bold uppercase tracking-[0.04em] text-navy-900">
            It Is Hereby Agreed Between the Lender and Borrower as Follows:
          </h3>

          <ul className="mt-4 space-y-4 text-sm leading-relaxed text-navy-900">
            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
              <p>
                The Borrower accepts from the Lender a sum of money indicated as
                &ldquo;Principal&rdquo; herein below (herein called &ldquo;the
                Loan&rdquo;) upon the following Terms &amp; Conditions.
              </p>
            </li>

            {/* Duration & Effective Date */}
            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
              <div className="w-full">
                <p>
                  The Loan shall be for the duration in{" "}
                  <strong>MONTHS</strong> with effect from the date indicated
                  below:
                </p>
                <div className="mt-3 grid gap-4 rounded-xl border border-border-subtle bg-surface-page/70 p-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="p4-durationMonths"
                      className="block text-xs font-medium text-navy-900 sm:text-sm"
                    >
                      Duration (Months) <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="p4-durationMonths"
                      type="text"
                      inputMode="numeric"
                      value={data.durationMonths}
                      onChange={(e) =>
                        updateField(
                          "durationMonths",
                          e.target.value.replace(/[^\d.]/g, "").slice(0, 6)
                        )
                      }
                      placeholder="e.g. 1"
                      className={inputClass(errors.durationMonths)}
                    />
                    {errors.durationMonths && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                        {errors.durationMonths}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="p4-effectiveDate"
                      className="block text-xs font-medium text-navy-900 sm:text-sm"
                    >
                      With Effect From <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="p4-effectiveDate"
                      type="date"
                      value={data.effectiveDate}
                      onChange={(e) =>
                        updateField("effectiveDate", e.target.value)
                      }
                      className={inputClass(errors.effectiveDate)}
                    />
                    {errors.effectiveDate && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                        {errors.effectiveDate}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="p4-maturityDate"
                      className="block text-xs font-medium text-navy-900 sm:text-sm"
                    >
                      Maturity Date <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="p4-maturityDate"
                      type="date"
                      value={data.maturityDate}
                      onChange={(e) =>
                        updateField("maturityDate", e.target.value)
                      }
                      className={inputClass(errors.maturityDate)}
                    />
                    {errors.maturityDate && (
                      <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                        {errors.maturityDate}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
              <p>
                The Borrower undertakes to repay the Loan in full plus the sum
                of Interest charged as stated herein below within a period not
                exceeding the said duration, that is to say on or before{" "}
                <strong>{data.maturityDate || "the maturity date"}</strong>{" "}
                (herein called &ldquo;the maturity date&rdquo;).
              </p>
            </li>

            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
              <p>
                The Loan shall attract an interest throughout its duration and
                upon default to pay on time, the defaulter shall then be charged
                all costs, fees and charges incidental to the recovery of the
                outstanding loan and accrued interests.
              </p>
            </li>

            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
              <p>
                Subject to consent of the Lender, the Borrower may pay the Loan
                (whether wholly or partly) together with the interest charged
                herein prior to the maturity date and will not be penalized for
                such premature payment.
              </p>
            </li>

            {/* Loan Financial Breakdown Table */}
            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
              <div className="w-full">
                <p>
                  The total amount of the Loan borrowed and repayable with
                  interest on or before the maturity date is as follows:
                </p>

                <div className="mt-3 overflow-hidden rounded-xl border border-border-strong bg-white shadow-2xs">
                  <table className="w-full divide-y divide-border-subtle text-sm">
                    <tbody className="divide-y divide-border-subtle">
                      <tr>
                        <th
                          scope="row"
                          className="w-2/5 bg-surface-page px-4 py-3 text-left font-semibold text-navy-900"
                        >
                          Principal
                        </th>
                        <td className="px-4 py-2.5">
                          <div className="relative">
                            <input
                              id="p4-principal"
                              type="text"
                              inputMode="numeric"
                              value={data.principal}
                              onChange={(e) =>
                                updateMoneyPair(
                                  formatUgxInput(e.target.value),
                                  data.interest
                                )
                              }
                              className={`h-10 w-full rounded-lg border bg-white px-3 pr-14 font-medium tabular-nums text-navy-900 focus:border-emerald-600 ${
                                errors.principal
                                  ? "border-red-500"
                                  : "border-border-subtle"
                              }`}
                            />
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-text-muted">
                              UGX
                            </span>
                          </div>
                          {errors.principal && (
                            <p
                              role="alert"
                              className="mt-1 text-xs font-medium text-red-700"
                            >
                              {errors.principal}
                            </p>
                          )}
                        </td>
                      </tr>
                      <tr>
                        <th
                          scope="row"
                          className="w-2/5 bg-surface-page px-4 py-3 text-left font-semibold text-navy-900"
                        >
                          Interest
                        </th>
                        <td className="px-4 py-2.5">
                          <div className="relative">
                            <input
                              id="p4-interest"
                              type="text"
                              inputMode="numeric"
                              value={data.interest}
                              onChange={(e) =>
                                updateMoneyPair(
                                  data.principal,
                                  formatUgxInput(e.target.value)
                                )
                              }
                              className={`h-10 w-full rounded-lg border bg-white px-3 pr-14 font-medium tabular-nums text-navy-900 focus:border-emerald-600 ${
                                errors.interest
                                  ? "border-red-500"
                                  : "border-border-subtle"
                              }`}
                            />
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-text-muted">
                              UGX
                            </span>
                          </div>
                          {errors.interest && (
                            <p
                              role="alert"
                              className="mt-1 text-xs font-medium text-red-700"
                            >
                              {errors.interest}
                            </p>
                          )}
                        </td>
                      </tr>
                      <tr className="bg-emerald-50/60">
                        <th
                          scope="row"
                          className="w-2/5 px-4 py-3 text-left font-bold text-navy-900"
                        >
                          Total Repayable
                        </th>
                        <td className="px-4 py-2.5">
                          <div className="relative">
                            <input
                              id="p4-totalRepayable"
                              type="text"
                              inputMode="numeric"
                              value={data.totalRepayable}
                              onChange={(e) => {
                                setTotalManuallyEdited(true);
                                updateField(
                                  "totalRepayable",
                                  formatUgxInput(e.target.value)
                                );
                              }}
                              className={`h-10 w-full rounded-lg border bg-white px-3 pr-14 font-bold tabular-nums text-emerald-800 focus:border-emerald-600 ${
                                errors.totalRepayable
                                  ? "border-red-500"
                                  : "border-emerald-600/40"
                              }`}
                            />
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-emerald-700">
                              UGX
                            </span>
                          </div>
                          {errors.totalRepayable && (
                            <p
                              role="alert"
                              className="mt-1 text-xs font-medium text-red-700"
                            >
                              {errors.totalRepayable}
                            </p>
                          )}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </li>

            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
              <div className="w-full">
                <p>
                  The Borrower hereby pledges, presents and hands over to the
                  Lender the articles/properties indicated in the schedule to
                  this agreement etc. as security for the Loan.
                </p>
                {page3Data.securityItem && (
                  <div className="mt-2.5 inline-flex items-start gap-2 rounded-lg border border-border-subtle bg-navy-50/70 px-3 py-2 text-xs text-navy-900">
                    <Shield
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    <span>
                      <strong>Pledged Security (Page 3):</strong>{" "}
                      {page3Data.securityItem}
                    </span>
                  </div>
                )}
              </div>
            </li>

            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
              <p>
                The Borrower hereby empowers and authorizes the Lender upon the
                Borrower&apos;s default in paying the loan, to realize or
                otherwise deal with the said security/securities in any lawful
                way it may deem appropriate, and without need for a court order
                including sale, for the purpose of recovering any outstanding
                sum of the loan.
              </p>
            </li>

            <li className="flex gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
              <p>
                If any party to this agreement is other than an individual
                natural person e.g. a company, partnership, Trust etc., the
                individual person signing on such party&apos;s behalf hereby
                represents and warrants that all steps, actions and requirements
                have been taken under the entity&apos;s governing instrument to
                authorize the entry into this loan agreement, and in the event
                of lack of authority shall be personally responsible for the
                loan hereby granted and liable for its full repayment as the
                actual Borrower; And any breach of any representation contained
                herein shall be construed a material breach of the loan
                agreement.
              </p>
            </li>
          </ul>
        </div>

        {/* Legal Agreement Confirmation */}
        <label
          htmlFor="p4-agreementConfirmed"
          className={`mt-6 flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
            data.agreementConfirmed
              ? "border-emerald-600 bg-emerald-50/60"
              : errors.agreementConfirmed
              ? "border-red-500/80 bg-red-50/20"
              : "border-border-subtle bg-surface-page hover:border-border-strong"
          }`}
        >
          <input
            id="p4-agreementConfirmed"
            type="checkbox"
            checked={data.agreementConfirmed}
            onChange={(e) =>
              updateField("agreementConfirmed", e.target.checked)
            }
            className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-600"
          />
          <span className="text-sm leading-relaxed text-navy-900">
            I confirm that the Borrower has read, understood, and agreed to all
            terms and conditions of this Loan Agreement.{" "}
            <span className="text-red-600">*</span>
          </span>
        </label>
        {errors.agreementConfirmed && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-700">
            {errors.agreementConfirmed}
          </p>
        )}
      </section>

      {/* Footer Actions */}
      <div className="flex flex-col-reverse gap-3 bg-surface-page px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border-strong bg-white px-5 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Page 3</span>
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
