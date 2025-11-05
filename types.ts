export enum VerificationStatus {
  PENDING = 'pending',
  VERIFYING = 'verifying',
  VERIFIED = 'verified',
  UNVERIFIED = 'unverified',
}

export interface SolutionStep {
  id: number;
  text: string;
  status: VerificationStatus;
  comment: string;
  leanCode: string;
}