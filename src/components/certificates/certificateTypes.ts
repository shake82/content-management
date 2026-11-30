import type { IssueSeverity } from './issueSummary';

export interface KeystoreIssue {
  type: string;
  severity: IssueSeverity;
}

export interface KeystoreCertificate {
  shortName?: string;
  shortname?: string;
  startDate: string | null;
  endDate: string | null;
  revocationDate: string | null;
  version: number;
  subject: string;
  issuer: string;
  hexSerialNumber: string;
  fingerpring?: string;
  fingerprint?: string;
}

export interface KeystoreKeyEntry {
  alias: string;
  entryType: string;
  certificates: KeystoreCertificate[] | null;
  expirationDate: string | null;
  issues: KeystoreIssue[];
  lastModifiedDate: string | null;
}
