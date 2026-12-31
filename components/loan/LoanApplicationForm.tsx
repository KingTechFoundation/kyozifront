"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import type { PointGroup } from "signature_pad";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  RotateCcw,
  User,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { SignaturePadField } from "@/components/loan/SignaturePadField";
import { LoanApplicationPage2 } from "@/components/loan/LoanApplicationPage2";
import { LoanApplicationPage3 } from "@/components/loan/LoanApplicationPage3";
import { LoanApplicationPage4 } from "@/components/loan/LoanApplicationPage4";
import { LoanApplicationPage5 } from "@/components/loan/LoanApplicationPage5";
import { LoanApplicationDocumentPreview } from "@/components/loan/LoanApplicationDocumentPreview";
import { useAuth } from "@/context/AuthContext";
import {
  submitLoanApplication,
  updateLoanApplication,
} from "@/services/loanService";
import { AuthServiceError } from "@/types/auth";
import type {
  GuarantorEntry,
  LoanApplicationPage1Data,
  LoanApplicationPage2Data,
  LoanApplicationPage3Data,
  LoanApplicationPage4Data,
  LoanApplicationPage5Data,
  LoanApplicationRecord,
  LoanApplicationSummary,
  LoanPage1FieldErrors,
  StaffSignatureBlock,
} from "@/types/loanApplication";
import {
  addDaysToIsoDate,
  amountToUgxWords,
  formatUgxInput,
  getLocalTodayIsoDate,
  parseNumericAmount,
} from "@/utils/ugxWords";

function createInitialPage1State(): LoanApplicationPage1Data {
  const effectiveDate = getLocalTodayIsoDate();
  return {
    clientType: "new",
    fullNames: "",
    contacts: "",
    chairpersonName: "",
    chairpersonContacts: "",
    placeOfResidence: "",
    residenceStreet: "",
    residenceNearby: "",
    physicalAddress: "",
    businessType: "",
    businessLocation: "",
    businessNearby: "",
    nextOfKinName: "",
    nextOfKinRelationship: "",
    nextOfKinTel: "",
    amountTaken: "",
    amountInWords: "",
    interest: "",
    amountAppliedFor: "",
    dailyRepayment: "",
    penaltyAcknowledged: false,
    effectiveDate,
    repaymentDate: addDaysToIsoDate(effectiveDate, 30),
    signatureDataUrl: "",
  };
}

function emptyGuarantor(date: string): GuarantorEntry {
  return { name: "", phone: "", signatureDataUrl: "", date };
}

function emptyStaffBlock(date: string, name = ""): StaffSignatureBlock {
  return { name, signatureDataUrl: "", date };
}

function createInitialPage2State(): LoanApplicationPage2Data {
  const today = getLocalTodayIsoDate();
  return {
    declarantName: "",
    residentOf: "",
    zone: "",
    telNo: "",
    workingAt: "",
    borrowerNameKnown: "",
    recommendedLoanAmount: "",
    guarantors: [emptyGuarantor(today)],
    consentWitnessName: "",
    consentWitnessSignatureDataUrl: "",
    acceptanceConfirmed: false,
    borrowerName: "",
    borrowerSignatureDataUrl: "",
    thumbPrintDataUrl: "",
    acceptanceDate: today,
  };
}

/** Older records stored three guarantor slots. Editing keeps only the first. */
function keepSingleGuarantor(
  page2: LoanApplicationPage2Data
): LoanApplicationPage2Data {
  const today = getLocalTodayIsoDate();
  const first = page2.guarantors?.[0];
  return {
    ...page2,
    guarantors: [
      first
        ? {
            name: first.name ?? "",
            phone: first.phone ?? "",
            signatureDataUrl: first.signatureDataUrl ?? "",
            date: first.date || today,
          }
        : emptyGuarantor(today),
    ],
  };
}

function createInitialPage3State(): LoanApplicationPage3Data {
  const today = getLocalTodayIsoDate();
  return {
    agreementDate: today,
    ownerName: "",
    residentOf: "",
    zone: "",
    telNo: "",
    workingAt: "",
    securityItem: "",
    loanAmount: "",
    securityConsentConfirmed: false,
    borrowerName: "",
    borrowerSignatureDataUrl: "",
    borrowerTel: "",
    witnessName: "",
    witnessSignatureDataUrl: "",
    witnessTel: "",
  };
}

function createInitialPage4State(): LoanApplicationPage4Data {
  const today = getLocalTodayIsoDate();
  return {
    agreementDate: today,
    borrowerName: "",
    borrowerAddress: "",
    durationMonths: "1",
    effectiveDate: today,
    maturityDate: addDaysToIsoDate(today, 30),
    principal: "",
    interest: "",
    totalRepayable: "",
    agreementConfirmed: false,
  };
}

function createInitialPage5State(
  defaultCashierName = ""
): LoanApplicationPage5Data {
  const today = getLocalTodayIsoDate();
  return {
    fieldOfficer1: emptyStaffBlock(today),
    fieldOfficer2: emptyStaffBlock(today),
    disbursementAmount: "",
    clientName: "",
    principalAmount: "",
    interestAmount: "",
    visitConfirmed: false,
    cashier: emptyStaffBlock(today, defaultCashierName),
    supervisor: emptyStaffBlock(today),
  };
}

function validatePage1(data: LoanApplicationPage1Data): LoanPage1FieldErrors {
  const errors: LoanPage1FieldErrors = {};

  if (data.fullNames.trim().length < 2) {
    errors.fullNames = "Enter the client's full names.";
  }
  if (data.contacts.trim().length < 7) {
    errors.contacts = "Enter a valid contact phone number.";
  }
  if (data.chairpersonName.trim().length < 2) {
    errors.chairpersonName = "Enter the residence chairperson's name.";
  }
  if (data.chairpersonContacts.trim().length < 7) {
    errors.chairpersonContacts = "Enter the chairperson's contact number.";
  }
  if (data.placeOfResidence.trim().length < 2) {
    errors.placeOfResidence = "Enter place of residence.";
  }
  if (data.physicalAddress.trim().length < 2) {
    errors.physicalAddress = "Enter the physical address.";
  }
  if (data.businessType.trim().length < 2) {
    errors.businessType = "Enter the business type.";
  }
  if (data.businessLocation.trim().length < 2) {
    errors.businessLocation = "Enter the business location.";
  }
  if (data.nextOfKinName.trim().length < 2) {
    errors.nextOfKinName = "Enter the next of kin's name.";
  }
  if (data.nextOfKinRelationship.trim().length < 2) {
    errors.nextOfKinRelationship = "Specify the relationship.";
  }
  if (data.nextOfKinTel.trim().length < 7) {
    errors.nextOfKinTel = "Enter the next of kin's telephone number.";
  }

  if (parseNumericAmount(data.amountTaken) <= 0) {
    errors.amountTaken = "Enter the loan amount taken (UGX).";
  }
  if (data.amountInWords.trim().length < 3) {
    errors.amountInWords = "Enter the loan amount in words.";
  }
  if (data.interest.trim() === "") {
    errors.interest = "Enter the interest amount (UGX).";
  }
  if (parseNumericAmount(data.amountAppliedFor) <= 0) {
    errors.amountAppliedFor = "Enter the total amount applied for (UGX).";
  }
  if (parseNumericAmount(data.dailyRepayment) <= 0) {
    errors.dailyRepayment = "Enter the daily repayment amount (UGX).";
  }

  if (!data.penaltyAcknowledged) {
    errors.penaltyAcknowledged =
      "Please confirm the client has understood the repayment and 30% penalty terms.";
  }

  if (!data.effectiveDate) {
    errors.effectiveDate = "Select the effective date of the loan.";
  }
  if (!data.repaymentDate) {
    errors.repaymentDate = "Select the repayment date of the loan.";
  } else if (data.effectiveDate && data.repaymentDate < data.effectiveDate) {
    errors.repaymentDate =
      "Repayment date cannot be earlier than the effective date.";
  }

  if (!data.signatureDataUrl) {
    errors.signatureDataUrl =
      "Client pen signature is required before continuing.";
  }

  return errors;
}

const INPUT_BASE =
  "mt-1.5 h-12 w-full rounded-xl border bg-white px-4 text-[15px] text-navy-900 placeholder:text-text-muted/70 transition-colors focus:border-emerald-600";

function inputClass(hasError?: string) {
  return `${INPUT_BASE} ${
    hasError
      ? "border-red-500/80 bg-red-50/20 focus:border-red-600"
      : "border-border-strong hover:border-navy-700/60"
  }`;
}

interface LoanApplicationFormProps {
  /** When provided (e.g. Boss edit mode), edits an existing record. */
  initialRecord?: LoanApplicationRecord;
  /** Called after Boss saves edits to an existing record. */
  onSaved?: (updated: LoanApplicationRecord) => void;
  /** Called when cancelling Boss edit mode. */
  onCancelEdit?: () => void;
}

export function LoanApplicationForm({
  initialRecord,
  onSaved,
  onCancelEdit,
}: LoanApplicationFormProps = {}) {
  const { session } = useAuth();
  const isEditMode = Boolean(initialRecord);

  const [formData, setFormData] = useState<LoanApplicationPage1Data>(() =>
    initialRecord ? initialRecord.page1 : createInitialPage1State()
  );
  const [page2Data, setPage2Data] = useState<LoanApplicationPage2Data>(() =>
    initialRecord
      ? keepSingleGuarantor(initialRecord.page2)
      : createInitialPage2State()
  );
  const [page3Data, setPage3Data] = useState<LoanApplicationPage3Data>(() =>
    initialRecord ? initialRecord.page3 : createInitialPage3State()
  );
  const [page4Data, setPage4Data] = useState<LoanApplicationPage4Data>(() =>
    initialRecord ? initialRecord.page4 : createInitialPage4State()
  );
  const [page5Data, setPage5Data] = useState<LoanApplicationPage5Data>(() =>
    initialRecord
      ? initialRecord.page5
      : createInitialPage5State(session?.employee.displayName ?? "")
  );
  const [errors, setErrors] = useState<LoanPage1FieldErrors>({});
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] =
    useState<LoanApplicationSummary | null>(null);

  const [wordsEditedManually, setWordsEditedManually] = useState(false);
  const [appliedEditedManually, setAppliedEditedManually] = useState(false);
  const [dailyEditedManually, setDailyEditedManually] = useState(false);
  const [repaymentEditedManually, setRepaymentEditedManually] = useState(false);

  const signatureStrokesRef = useRef<PointGroup[]>([]);

  const clearFieldError = (field: keyof LoanApplicationPage1Data) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const updateField = <K extends keyof LoanApplicationPage1Data>(
    field: K,
    value: LoanApplicationPage1Data[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    clearFieldError(field);
  };

  const syncDerivedLoanAmounts = (
    nextAmountTaken: string,
    nextInterest: string,
    overrideApplied?: string
  ) => {
    const principal = parseNumericAmount(nextAmountTaken);
    const interestValue = parseNumericAmount(nextInterest);

    const computedTotal =
      principal > 0 || interestValue > 0 ? principal + interestValue : 0;

    const amountAppliedFor =
      overrideApplied !== undefined
        ? overrideApplied
        : appliedEditedManually
        ? formData.amountAppliedFor
        : computedTotal > 0
        ? formatUgxInput(String(computedTotal))
        : "";

    const totalForDaily = parseNumericAmount(amountAppliedFor);
    const dailyRepayment = dailyEditedManually
      ? formData.dailyRepayment
      : totalForDaily > 0
      ? formatUgxInput(String(Math.ceil(totalForDaily / 30)))
      : "";

    const amountInWords = wordsEditedManually
      ? formData.amountInWords
      : amountToUgxWords(nextAmountTaken);

    setFormData((prev) => ({
      ...prev,
      amountTaken: nextAmountTaken,
      interest: nextInterest,
      amountAppliedFor,
      dailyRepayment,
      amountInWords,
    }));

    clearFieldError("amountTaken");
    clearFieldError("interest");
    if (amountAppliedFor) clearFieldError("amountAppliedFor");
    if (dailyRepayment) clearFieldError("dailyRepayment");
    if (amountInWords) clearFieldError("amountInWords");
  };

  const handleEffectiveDateChange = (nextDate: string) => {
    setFormData((prev) => ({
      ...prev,
      effectiveDate: nextDate,
      repaymentDate: repaymentEditedManually
        ? prev.repaymentDate
        : addDaysToIsoDate(nextDate, 30),
    }));
    clearFieldError("effectiveDate");
    if (!repaymentEditedManually) clearFieldError("repaymentDate");
  };

  const handleContinueToPage2 = (event: FormEvent) => {
    event.preventDefault();
    const validationErrors = validatePage1(formData);
    setErrors(validationErrors);

    const firstErrorKey = Object.keys(validationErrors)[0] as
      | keyof LoanApplicationPage1Data
      | undefined;

    if (firstErrorKey) {
      const target = document.getElementById(`field-${firstErrorKey}`);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        if (target instanceof HTMLInputElement) {
          target.focus({ preventScroll: true });
        }
      }
      return;
    }

    setPage2Data((prev) => ({
      ...prev,
      borrowerNameKnown: prev.borrowerNameKnown || formData.fullNames,
      borrowerName: prev.borrowerName || formData.fullNames,
      recommendedLoanAmount:
        prev.recommendedLoanAmount || formData.amountAppliedFor,
    }));

    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleContinueToPage3 = () => {
    setPage3Data((prev) => ({
      ...prev,
      ownerName: prev.ownerName || formData.fullNames,
      residentOf: prev.residentOf || formData.placeOfResidence,
      telNo: prev.telNo || formData.contacts,
      workingAt: prev.workingAt || formData.businessLocation,
      loanAmount: prev.loanAmount || formData.amountAppliedFor,
      borrowerName: prev.borrowerName || formData.fullNames,
      borrowerTel: prev.borrowerTel || formData.contacts,
    }));

    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleContinueToPage4 = () => {
    setPage4Data((prev) => ({
      ...prev,
      agreementDate: prev.agreementDate || formData.effectiveDate,
      borrowerName: prev.borrowerName || formData.fullNames,
      borrowerAddress:
        prev.borrowerAddress ||
        formData.physicalAddress ||
        formData.placeOfResidence,
      effectiveDate: formData.effectiveDate || prev.effectiveDate,
      maturityDate: formData.repaymentDate || prev.maturityDate,
      principal: prev.principal || formData.amountTaken,
      interest: prev.interest || formData.interest,
      totalRepayable: prev.totalRepayable || formData.amountAppliedFor,
    }));

    setCurrentStep(4);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleContinueToPage5 = () => {
    setPage5Data((prev) => ({
      ...prev,
      disbursementAmount:
        prev.disbursementAmount ||
        page4Data.totalRepayable ||
        formData.amountAppliedFor,
      clientName: prev.clientName || formData.fullNames,
      principalAmount:
        prev.principalAmount || page4Data.principal || formData.amountTaken,
      interestAmount:
        prev.interestAmount || page4Data.interest || formData.interest,
      cashier: {
        ...prev.cashier,
        name: prev.cashier.name || session?.employee.displayName || "",
      },
    }));

    setCurrentStep(5);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleResetApplication = () => {
    setFormData(createInitialPage1State());
    setPage2Data(createInitialPage2State());
    setPage3Data(createInitialPage3State());
    setPage4Data(createInitialPage4State());
    setPage5Data(createInitialPage5State(session?.employee.displayName ?? ""));
    setErrors({});
    setSubmitError(null);
    setSubmittedRecord(null);
    setWordsEditedManually(false);
    setAppliedEditedManually(false);
    setDailyEditedManually(false);
    setRepaymentEditedManually(false);
    signatureStrokesRef.current = [];
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmitToBackend = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSubmitError(null);

    const payload = {
      page1: formData,
      page2: page2Data,
      page3: page3Data,
      page4: page4Data,
      page5: page5Data,
    };

    try {
      if (isEditMode && initialRecord) {
        const updated = await updateLoanApplication(initialRecord.id, payload);
        if (onSaved) {
          onSaved(updated);
        } else {
          setSubmittedRecord(updated);
        }
      } else {
        const created = await submitLoanApplication(payload);
        setSubmittedRecord(created);
      }
    } catch (error) {
      setSubmitError(
        error instanceof AuthServiceError
          ? error.message
          : "Unable to save the loan application. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 print:max-w-none print:p-0">
      {/* Top navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        {isEditMode && onCancelEdit ? (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-white px-3.5 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Cancel Editing ({initialRecord?.referenceCode})</span>
          </button>
        ) : (
          <Link
            href="/dashboard/cashier"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-border-strong bg-white px-3.5 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Cashier Dashboard</span>
          </Link>
        )}

        {session?.branch && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-white px-3 py-1 text-xs font-medium text-navy-800 shadow-2xs">
            <Building2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>
              {session.branch.name} ({session.branch.code})
            </span>
          </span>
        )}
      </div>

      {/* 6-Step progress strip */}
      <div
        className="mt-5 rounded-2xl border border-border-subtle bg-white p-4 shadow-[0_2px_10px_rgba(16,42,67,0.03)] sm:px-5 print:hidden"
        aria-label="Loan application steps"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { num: 1, label: "Page 1", title: "Personal" },
            { num: 2, label: "Page 2", title: "Guarantor" },
            { num: 3, label: "Page 3", title: "Security" },
            { num: 4, label: "Page 4", title: "Agreement" },
            { num: 5, label: "Page 5", title: "Staff Sign" },
            { num: 6, label: "Review", title: "Full Form" },
          ].map((step) => {
            const isActive = currentStep === step.num;
            const isDone = currentStep > step.num;
            return (
              <div key={step.num} className="flex items-center gap-2">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    isDone
                      ? "bg-emerald-600 text-white"
                      : isActive
                      ? "bg-navy-900 text-white"
                      : "border border-border-strong bg-surface-page text-text-muted"
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    step.num
                  )}
                </span>
                <div className="min-w-0">
                  <p
                    className={`text-[10px] font-semibold uppercase tracking-[0.06em] ${
                      isActive || isDone ? "text-emerald-700" : "text-text-muted"
                    }`}
                  >
                    {step.label}
                  </p>
                  <p
                    className={`truncate text-xs font-semibold ${
                      isActive ? "text-navy-900" : "text-text-secondary"
                    }`}
                  >
                    {step.title}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Document container */}
      <div className="mt-5 overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-[0_6px_24px_rgba(16,42,67,0.06)] print:mt-0 print:rounded-none print:border-0 print:shadow-none">
        {/* Official Form Header (hidden on Review since Page 1 carries the document header) */}
        {currentStep !== 6 && (
          <div className="flex flex-col items-start justify-between gap-4 border-b border-border-subtle bg-navy-900 px-5 py-6 text-white sm:flex-row sm:items-center sm:px-8 print:hidden">
            <div className="flex items-center gap-4">
              <BrandMark className="h-12 w-12 bg-white/10 ring-white/20" />
              <div>
                <h1 className="text-lg font-bold tracking-wide sm:text-xl">
                  KYOZZI INVESTMENT LIMITED
                </h1>
                <p className="mt-0.5 text-sm font-medium tracking-[0.08em] text-emerald-300 underline decoration-emerald-400/70 underline-offset-4">
                  {currentStep === 3
                    ? "LOAN SECURITY AGREEMENT"
                    : currentStep === 4
                    ? "LOAN AGREEMENT"
                    : currentStep === 5
                    ? "ACKNOWLEDGEMENT BY STAFF"
                    : "LOAN APPLICATION FORM"}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/90">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Page {currentStep} of 5</span>
            </span>
          </div>
        )}

        {/* STEP 1: PAGE 1 */}
        {currentStep === 1 && (
          <form
            onSubmit={handleContinueToPage2}
            noValidate
            className="divide-y divide-border-subtle"
          >
            {/* SECTION 1: PERSONAL DATA */}
            <section className="p-5 sm:p-8" aria-labelledby="section-personal-data">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-50 text-sm font-bold text-navy-900"
                  aria-hidden="true"
                >
                  1
                </span>
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <h2
                    id="section-personal-data"
                    className="text-base font-bold uppercase tracking-[0.04em] text-navy-900"
                  >
                    Personal Data
                  </h2>
                </div>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {/* New vs Old Client Classification */}
                <div className="sm:col-span-2">
                  <span className="block text-sm font-medium text-navy-900">
                    Client Status <span className="text-red-600">*</span>
                  </span>
                  <div className="mt-2 grid grid-cols-2 gap-3">
                    {(
                      [
                        {
                          value: "new",
                          title: "New Client",
                          desc: "First-time borrower at Kyozzi",
                        },
                        {
                          value: "old",
                          title: "Old Client",
                          desc: "Returning / repeat borrower",
                        },
                      ] as const
                    ).map((opt) => {
                      const active = (formData.clientType ?? "new") === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => updateField("clientType", opt.value)}
                          aria-pressed={active}
                          className={`flex flex-col rounded-xl border p-3.5 text-left transition-colors ${
                            active
                              ? "border-emerald-600 bg-emerald-50/80 ring-1 ring-emerald-600/25"
                              : "border-border-subtle bg-surface-page/70 hover:border-border-strong"
                          }`}
                        >
                          <span className="text-sm font-semibold text-navy-900">
                            {opt.title}
                          </span>
                          <span className="mt-0.5 text-xs text-text-secondary">
                            {opt.desc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="field-fullNames"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Full Names <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="field-fullNames"
                    type="text"
                    autoComplete="name"
                    value={formData.fullNames}
                    onChange={(e) => updateField("fullNames", e.target.value)}
                    placeholder="Enter client's full legal names"
                    className={inputClass(errors.fullNames)}
                  />
                  {errors.fullNames && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.fullNames}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="field-contacts"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Contacts (Phone Number) <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="field-contacts"
                    type="tel"
                    inputMode="tel"
                    value={formData.contacts}
                    onChange={(e) => updateField("contacts", e.target.value)}
                    placeholder="e.g. 07XXXXXXXX"
                    className={inputClass(errors.contacts)}
                  />
                  {errors.contacts && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.contacts}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="field-chairpersonName"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Names of the Chairperson (Residence){" "}
                    <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="field-chairpersonName"
                    type="text"
                    value={formData.chairpersonName}
                    onChange={(e) => updateField("chairpersonName", e.target.value)}
                    placeholder="LC / Residence chairperson name"
                    className={inputClass(errors.chairpersonName)}
                  />
                  {errors.chairpersonName && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.chairpersonName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="field-chairpersonContacts"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Chairperson Contacts <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="field-chairpersonContacts"
                    type="tel"
                    inputMode="tel"
                    value={formData.chairpersonContacts}
                    onChange={(e) =>
                      updateField("chairpersonContacts", e.target.value)
                    }
                    placeholder="Chairperson phone number"
                    className={inputClass(errors.chairpersonContacts)}
                  />
                  {errors.chairpersonContacts && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.chairpersonContacts}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2 grid gap-4 rounded-xl border border-border-subtle bg-surface-page/70 p-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="field-placeOfResidence"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Place of Residence <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="field-placeOfResidence"
                      type="text"
                      value={formData.placeOfResidence}
                      onChange={(e) =>
                        updateField("placeOfResidence", e.target.value)
                      }
                      placeholder="Area / Village"
                      className={inputClass(errors.placeOfResidence)}
                    />
                    {errors.placeOfResidence && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.placeOfResidence}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="field-residenceStreet"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Street
                    </label>
                    <input
                      id="field-residenceStreet"
                      type="text"
                      value={formData.residenceStreet}
                      onChange={(e) =>
                        updateField("residenceStreet", e.target.value)
                      }
                      placeholder="Street / Road"
                      className={inputClass()}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="field-residenceNearby"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Nearby
                    </label>
                    <input
                      id="field-residenceNearby"
                      type="text"
                      value={formData.residenceNearby}
                      onChange={(e) =>
                        updateField("residenceNearby", e.target.value)
                      }
                      placeholder="Nearby landmark"
                      className={inputClass()}
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="field-physicalAddress"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Physical Address <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="field-physicalAddress"
                    type="text"
                    value={formData.physicalAddress}
                    onChange={(e) =>
                      updateField("physicalAddress", e.target.value)
                    }
                    placeholder="Detailed physical address"
                    className={inputClass(errors.physicalAddress)}
                  />
                  {errors.physicalAddress && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.physicalAddress}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2 grid gap-4 rounded-xl border border-border-subtle bg-surface-page/70 p-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="field-businessType"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Business Type <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="field-businessType"
                      type="text"
                      value={formData.businessType}
                      onChange={(e) =>
                        updateField("businessType", e.target.value)
                      }
                      placeholder="e.g. Retail shop, Salon"
                      className={inputClass(errors.businessType)}
                    />
                    {errors.businessType && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.businessType}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="field-businessLocation"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Location <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="field-businessLocation"
                      type="text"
                      value={formData.businessLocation}
                      onChange={(e) =>
                        updateField("businessLocation", e.target.value)
                      }
                      placeholder="Market / Street / Area"
                      className={inputClass(errors.businessLocation)}
                    />
                    {errors.businessLocation && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.businessLocation}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="field-businessNearby"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Nearby
                    </label>
                    <input
                      id="field-businessNearby"
                      type="text"
                      value={formData.businessNearby}
                      onChange={(e) =>
                        updateField("businessNearby", e.target.value)
                      }
                      placeholder="Nearby landmark"
                      className={inputClass()}
                    />
                  </div>
                </div>

                <div className="sm:col-span-2 grid gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="field-nextOfKinName"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Next of Kin <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="field-nextOfKinName"
                      type="text"
                      value={formData.nextOfKinName}
                      onChange={(e) =>
                        updateField("nextOfKinName", e.target.value)
                      }
                      placeholder="Full name"
                      className={inputClass(errors.nextOfKinName)}
                    />
                    {errors.nextOfKinName && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.nextOfKinName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="field-nextOfKinRelationship"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Relationship <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="field-nextOfKinRelationship"
                      type="text"
                      value={formData.nextOfKinRelationship}
                      onChange={(e) =>
                        updateField("nextOfKinRelationship", e.target.value)
                      }
                      placeholder="e.g. Spouse, Sibling"
                      className={inputClass(errors.nextOfKinRelationship)}
                    />
                    {errors.nextOfKinRelationship && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.nextOfKinRelationship}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="field-nextOfKinTel"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Tel <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="field-nextOfKinTel"
                      type="tel"
                      inputMode="tel"
                      value={formData.nextOfKinTel}
                      onChange={(e) =>
                        updateField("nextOfKinTel", e.target.value)
                      }
                      placeholder="Phone number"
                      className={inputClass(errors.nextOfKinTel)}
                    />
                    {errors.nextOfKinTel && (
                      <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                        {errors.nextOfKinTel}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* SECTION 2: DETAILS OF LOAN APPLIED FOR */}
            <section className="p-5 sm:p-8" aria-labelledby="section-loan-details">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-50 text-sm font-bold text-navy-900"
                  aria-hidden="true"
                >
                  2
                </span>
                <h2
                  id="section-loan-details"
                  className="text-base font-bold uppercase tracking-[0.04em] text-navy-900"
                >
                  Details of Loan Applied For
                </h2>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="field-amountTaken"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Amount Taken (UGX) <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="field-amountTaken"
                      type="text"
                      inputMode="numeric"
                      value={formData.amountTaken}
                      onChange={(e) => {
                        const formatted = formatUgxInput(e.target.value);
                        syncDerivedLoanAmounts(formatted, formData.interest);
                      }}
                      placeholder="e.g. 500,000"
                      className={`${inputClass(errors.amountTaken)} pr-14 tabular-nums`}
                    />
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 pt-1.5 text-xs font-semibold text-text-muted">
                      UGX
                    </span>
                  </div>
                  {errors.amountTaken && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.amountTaken}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="field-interest"
                    className="block text-sm font-medium text-navy-900"
                  >
                    Interest (UGX) <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="field-interest"
                      type="text"
                      inputMode="numeric"
                      value={formData.interest}
                      onChange={(e) => {
                        const formatted = formatUgxInput(e.target.value);
                        syncDerivedLoanAmounts(formData.amountTaken, formatted);
                      }}
                      placeholder="e.g. 100,000"
                      className={`${inputClass(errors.interest)} pr-14 tabular-nums`}
                    />
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 pt-1.5 text-xs font-semibold text-text-muted">
                      UGX
                    </span>
                  </div>
                  {errors.interest && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.interest}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="field-amountInWords"
                      className="block text-sm font-medium text-navy-900"
                    >
                      In Words <span className="text-red-600">*</span>
                    </label>
                    {wordsEditedManually && (
                      <button
                        type="button"
                        onClick={() => {
                          setWordsEditedManually(false);
                          updateField(
                            "amountInWords",
                            amountToUgxWords(formData.amountTaken)
                          );
                        }}
                        className="text-xs font-medium text-emerald-700 hover:underline"
                      >
                        Auto-fill from amount
                      </button>
                    )}
                  </div>
                  <input
                    id="field-amountInWords"
                    type="text"
                    value={formData.amountInWords}
                    onChange={(e) => {
                      setWordsEditedManually(true);
                      updateField("amountInWords", e.target.value);
                    }}
                    placeholder="Auto-filled from Amount Taken (editable)"
                    className={inputClass(errors.amountInWords)}
                  />
                  {errors.amountInWords && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.amountInWords}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="field-amountAppliedFor"
                      className="block text-sm font-medium text-navy-900"
                    >
                      Amount Applied For (UGX){" "}
                      <span className="text-red-600">*</span>
                    </label>
                    {appliedEditedManually && (
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedEditedManually(false);
                          const sum =
                            parseNumericAmount(formData.amountTaken) +
                            parseNumericAmount(formData.interest);
                          const nextApplied =
                            sum > 0 ? formatUgxInput(String(sum)) : "";
                          syncDerivedLoanAmounts(
                            formData.amountTaken,
                            formData.interest,
                            nextApplied
                          );
                        }}
                        className="text-xs font-medium text-emerald-700 hover:underline"
                      >
                        Recalculate total
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="field-amountAppliedFor"
                      type="text"
                      inputMode="numeric"
                      value={formData.amountAppliedFor}
                      onChange={(e) => {
                        setAppliedEditedManually(true);
                        const formatted = formatUgxInput(e.target.value);
                        const totalNum = parseNumericAmount(formatted);
                        setFormData((prev) => ({
                          ...prev,
                          amountAppliedFor: formatted,
                          dailyRepayment: dailyEditedManually
                            ? prev.dailyRepayment
                            : totalNum > 0
                            ? formatUgxInput(String(Math.ceil(totalNum / 30)))
                            : "",
                        }));
                        clearFieldError("amountAppliedFor");
                      }}
                      placeholder="Auto-calculated (Principal + Interest)"
                      className={`${inputClass(errors.amountAppliedFor)} pr-14 font-semibold tabular-nums`}
                    />
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 pt-1.5 text-xs font-semibold text-text-muted">
                      UGX
                    </span>
                  </div>
                  {errors.amountAppliedFor && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.amountAppliedFor}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2 rounded-xl border border-emerald-600/20 bg-emerald-50/60 p-4 sm:p-5">
                  <p className="text-sm leading-relaxed text-navy-900 sm:text-[15px]">
                    Loan duration <strong>30 days</strong> but the repayment is on
                    an <strong>everyday basis</strong> i.e.{" "}
                    <span className="my-1 inline-flex items-center gap-1.5 align-middle">
                      <input
                        id="field-dailyRepayment"
                        type="text"
                        inputMode="numeric"
                        aria-label="Daily repayment amount in UGX"
                        value={formData.dailyRepayment}
                        onChange={(e) => {
                          setDailyEditedManually(true);
                          updateField(
                            "dailyRepayment",
                            formatUgxInput(e.target.value)
                          );
                        }}
                        placeholder="0"
                        className={`h-10 w-36 rounded-lg border bg-white px-3 text-center text-sm font-bold tabular-nums text-navy-900 focus:border-emerald-600 ${
                          errors.dailyRepayment
                            ? "border-red-500"
                            : "border-emerald-600/40"
                        }`}
                      />
                      <span className="text-sm font-bold text-navy-900">
                        UGX
                      </span>
                    </span>{" "}
                    be paid regularly on both the principal and interest until
                    the 30th day when the whole total loan amount is fully paid.
                  </p>
                  {errors.dailyRepayment && (
                    <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                      {errors.dailyRepayment}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* SECTION 3: PENALTY */}
            <section className="p-5 sm:p-8" aria-labelledby="section-penalty">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-50 text-sm font-bold text-navy-900"
                  aria-hidden="true"
                >
                  3
                </span>
                <div className="flex items-center gap-2">
                  <AlertTriangle
                    className="h-4 w-4 text-amber-600"
                    aria-hidden="true"
                  />
                  <h2
                    id="section-penalty"
                    className="text-base font-bold uppercase tracking-[0.04em] text-navy-900"
                  >
                    Penalty
                  </h2>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-sm leading-relaxed text-amber-950 sm:p-5 sm:text-[15px]">
                Note that failure to pay in time as stipulated above{" "}
                <strong>30% interest</strong> will be applied on the remaining
                balance on the <strong>3rd day</strong> immediately after the
                expiration date and must be paid in a period not exceeding{" "}
                <strong>next 30 days</strong>.
              </div>

              <label
                htmlFor="field-penaltyAcknowledged"
                className={`mt-4 flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  formData.penaltyAcknowledged
                    ? "border-emerald-600 bg-emerald-50/60"
                    : errors.penaltyAcknowledged
                    ? "border-red-500/80 bg-red-50/20"
                    : "border-border-subtle bg-surface-page hover:border-border-strong"
                }`}
              >
                <input
                  id="field-penaltyAcknowledged"
                  type="checkbox"
                  checked={formData.penaltyAcknowledged}
                  onChange={(e) =>
                    updateField("penaltyAcknowledged", e.target.checked)
                  }
                  className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-600"
                />
                <span className="text-sm leading-relaxed text-navy-900">
                  The client has read and understood the 30-day everyday
                  repayment schedule and the 30% penalty policy above.{" "}
                  <span className="text-red-600">*</span>
                </span>
              </label>
              {errors.penaltyAcknowledged && (
                <p role="alert" className="mt-2 text-xs font-medium text-red-700">
                  {errors.penaltyAcknowledged}
                </p>
              )}
            </section>

            {/* SECTION 4: DATES */}
            <section className="p-5 sm:p-8" aria-labelledby="section-dates">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-50 text-sm font-bold text-navy-900"
                  aria-hidden="true"
                >
                  4
                </span>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  <h2
                    id="section-dates"
                    className="text-base font-bold uppercase tracking-[0.04em] text-navy-900"
                  >
                    Loan Dates
                  </h2>
                </div>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="field-effectiveDate"
                    className="block text-sm font-medium text-navy-900"
                  >
                    (a) Effective Date of Loan{" "}
                    <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="field-effectiveDate"
                    type="date"
                    value={formData.effectiveDate}
                    onChange={(e) => handleEffectiveDateChange(e.target.value)}
                    className={inputClass(errors.effectiveDate)}
                  />
                  {errors.effectiveDate && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.effectiveDate}
                    </p>
                  )}
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="field-repaymentDate"
                      className="block text-sm font-medium text-navy-900"
                    >
                      (b) Repayment Date of the Loan{" "}
                      <span className="text-red-600">*</span>
                    </label>
                    {repaymentEditedManually && (
                      <button
                        type="button"
                        onClick={() => {
                          setRepaymentEditedManually(false);
                          updateField(
                            "repaymentDate",
                            addDaysToIsoDate(formData.effectiveDate, 30)
                          );
                        }}
                        className="text-xs font-medium text-emerald-700 hover:underline"
                      >
                        Set +30 days
                      </button>
                    )}
                  </div>
                  <input
                    id="field-repaymentDate"
                    type="date"
                    value={formData.repaymentDate}
                    onChange={(e) => {
                      setRepaymentEditedManually(true);
                      updateField("repaymentDate", e.target.value);
                    }}
                    className={inputClass(errors.repaymentDate)}
                  />
                  {errors.repaymentDate && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                      {errors.repaymentDate}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* SECTION 5: SIGNATURE */}
            <section className="p-5 sm:p-8" aria-labelledby="section-signature">
              <div className="mb-5 flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-50 text-sm font-bold text-navy-900"
                  aria-hidden="true"
                >
                  5
                </span>
                <h2
                  id="section-signature"
                  className="text-base font-bold uppercase tracking-[0.04em] text-navy-900"
                >
                  Signature
                </h2>
              </div>

              <SignaturePadField
                id="field-signatureDataUrl"
                label="Client Signature"
                value={formData.signatureDataUrl}
                initialStrokes={signatureStrokesRef.current}
                error={errors.signatureDataUrl}
                onChange={(dataUrl, strokes) => {
                  if (strokes) signatureStrokesRef.current = strokes;
                  updateField("signatureDataUrl", dataUrl);
                }}
              />
            </section>

            <div className="flex flex-col-reverse gap-3 bg-surface-page px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
              <button
                type="button"
                onClick={handleResetApplication}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border-strong bg-white px-5 text-sm font-medium text-navy-900 transition-colors hover:bg-navy-50"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear Form</span>
              </button>

              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-navy-900 px-7 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-navy-800"
              >
                <span>Continue to Page 2</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: PAGE 2 */}
        {currentStep === 2 && (
          <LoanApplicationPage2
            page1Data={formData}
            data={page2Data}
            onChange={setPage2Data}
            onBack={() => {
              setCurrentStep(1);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onComplete={handleContinueToPage3}
          />
        )}

        {/* STEP 3: PAGE 3 */}
        {currentStep === 3 && (
          <LoanApplicationPage3
            page1Data={formData}
            data={page3Data}
            onChange={setPage3Data}
            onBack={() => {
              setCurrentStep(2);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onComplete={handleContinueToPage4}
          />
        )}

        {/* STEP 4: PAGE 4 */}
        {currentStep === 4 && (
          <LoanApplicationPage4
            page3Data={page3Data}
            data={page4Data}
            onChange={setPage4Data}
            onBack={() => {
              setCurrentStep(3);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onComplete={handleContinueToPage5}
          />
        )}

        {/* STEP 5: PAGE 5 — ACKNOWLEDGEMENT BY STAFF */}
        {currentStep === 5 && (
          <LoanApplicationPage5
            data={page5Data}
            onChange={setPage5Data}
            onBack={() => {
              setCurrentStep(4);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onComplete={() => {
              setCurrentStep(6);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}

        {/* STEP 6: ONE CONTINUOUS DOCUMENT PREVIEW (PAGES 1–5) */}
        {currentStep === 6 && (
          <LoanApplicationDocumentPreview
            branch={session?.branch ?? null}
            page1={formData}
            page2={page2Data}
            page3={page3Data}
            page4={page4Data}
            page5={page5Data}
            onEditPage={(pageNum) => {
              setSubmitError(null);
              setCurrentStep(pageNum);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onReset={isEditMode ? undefined : handleResetApplication}
            onSubmit={handleSubmitToBackend}
            isSubmitting={isSubmitting}
            submitLabel={isEditMode ? "Save Changes" : "Submit Application"}
            submitError={submitError}
            submittedRecord={submittedRecord}
          />
        )}
      </div>
    </div>
  );
}
