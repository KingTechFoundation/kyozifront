export type ClientType = "new" | "old";

export interface LoanApplicationPage1Data {
  // 1. Personal Data
  clientType: ClientType;
  fullNames: string;
  contacts: string;
  chairpersonName: string;
  chairpersonContacts: string;
  placeOfResidence: string;
  residenceStreet: string;
  residenceNearby: string;
  physicalAddress: string;
  businessType: string;
  businessLocation: string;
  businessNearby: string;
  nextOfKinName: string;
  nextOfKinRelationship: string;
  nextOfKinTel: string;

  // 2. Details of Loan Applied For
  amountTaken: string;
  amountInWords: string;
  interest: string;
  amountAppliedFor: string;
  dailyRepayment: string;

  // 3. Penalty acknowledgment
  penaltyAcknowledged: boolean;

  // 4. Dates
  effectiveDate: string;
  repaymentDate: string;

  // 5. Client Signature
  signatureDataUrl: string;
}

export interface GuarantorEntry {
  name: string;
  phone: string;
  signatureDataUrl: string;
  date: string;
}

export interface LoanApplicationPage2Data {
  // 6. Guarantor Consent Declaration
  declarantName: string;
  residentOf: string;
  zone: string;
  telNo: string;
  workingAt: string;
  borrowerNameKnown: string;
  recommendedLoanAmount: string;

  // Up to 3 guarantor entries (Guarantor 1 required; 2 & 3 optional)
  guarantors: [GuarantorEntry, GuarantorEntry, GuarantorEntry];

  // Translation / understanding evidence
  consentWitnessName: string;
  consentWitnessSignatureDataUrl: string;

  // 7. Acceptance
  acceptanceConfirmed: boolean;
  borrowerName: string;
  borrowerSignatureDataUrl: string;
  thumbPrintDataUrl: string;
  acceptanceDate: string;
}

export interface LoanApplicationPage3Data {
  // Republic of Uganda — Loan Security Agreement
  agreementDate: string;
  ownerName: string;
  residentOf: string;
  zone: string;
  telNo: string;
  workingAt: string;
  securityItem: string;
  loanAmount: string;
  securityConsentConfirmed: boolean;

  // Borrower block
  borrowerName: string;
  borrowerSignatureDataUrl: string;
  borrowerTel: string;

  // Witness block
  witnessName: string;
  witnessSignatureDataUrl: string;
  witnessTel: string;
}

export interface LoanApplicationPage4Data {
  // The Republic of Uganda — Loan Agreement
  agreementDate: string;
  borrowerName: string;
  borrowerAddress: string;
  durationMonths: string;
  effectiveDate: string;
  maturityDate: string;
  principal: string;
  interest: string;
  totalRepayable: string;
  agreementConfirmed: boolean;
}

export interface StaffSignatureBlock {
  name: string;
  signatureDataUrl: string;
  date: string;
}

export interface LoanApplicationPage5Data {
  // Acknowledgement by Staff
  fieldOfficer1: StaffSignatureBlock;
  fieldOfficer2: StaffSignatureBlock;
  disbursementAmount: string;
  clientName: string;
  principalAmount: string;
  interestAmount: string;
  visitConfirmed: boolean;
  cashier: StaffSignatureBlock;
  supervisor: StaffSignatureBlock;
}

export interface LoanApplicationPayload {
  page1: LoanApplicationPage1Data;
  page2: LoanApplicationPage2Data;
  page3: LoanApplicationPage3Data;
  page4: LoanApplicationPage4Data;
  page5: LoanApplicationPage5Data;
}

export type LoanApplicationStatus =
  | "pending_approval"
  | "approved"
  | "rejected"
  | "disbursed";

export interface LoanApplicationSummary {
  id: string;
  referenceCode: string;
  branchId: string;
  branchName: string;
  branchCode: string;
  submittedById: string;
  submittedByName: string;
  status: LoanApplicationStatus;
  clientType: ClientType;
  clientName: string;
  clientContacts: string;
  principalAmount: number;
  interestAmount: number;
  totalRepayable: number;
  dailyRepayment: number;
  effectiveDate: string | null;
  repaymentDate: string | null;
  approvedAt: string | null;
  rejectedAt: string | null;
  disbursedAmount: number;
  disbursedByName: string | null;
  disbursedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LoanApplicationRecord
  extends LoanApplicationSummary,
    LoanApplicationPayload {
  approvedByName: string | null;
  rejectedByName: string | null;
  lastEditedByName: string | null;
  lastEditedAt: string | null;
  approvalNote: string;
}

export type LoanPage1FieldErrors = Partial<
  Record<keyof LoanApplicationPage1Data, string>
>;

export type LoanPage2FieldErrors = Partial<Record<string, string>>;

export type LoanPage3FieldErrors = Partial<
  Record<keyof LoanApplicationPage3Data, string>
>;

export type LoanPage4FieldErrors = Partial<
  Record<keyof LoanApplicationPage4Data, string>
>;

export type LoanPage5FieldErrors = Partial<Record<string, string>>;
