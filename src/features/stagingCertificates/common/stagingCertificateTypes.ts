import type {
  KeystoreIssue,
  KeystoreKeyEntry,
} from '../../../components/certificates/certificateTypes';
import type { IssueSeverity } from '../../../components/certificates/issueSummary';

export type StagingCertificateIssue = KeystoreIssue;

export interface StagingCertificateStatus {
  hasMissingKeyPair: boolean;
  hasMissingKeyStore: boolean;
  hasPendingCertRequest: boolean;
  issues: StagingCertificateIssue[];
}

export interface CreateStagingCertificateResponse {
  path: string;
  version: number;
}

export type StagingCertificateStatusLoadState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: StagingCertificateStatus }
  | { status: 'error'; error: Error };

export type StagingCertificateStatusByKey = Record<string, StagingCertificateStatusLoadState>;

export type StagingCertificateWorkflowIndicator =
  | 'missing-key-pair'
  | 'missing-keystore'
  | 'pending-cert-request';

export interface StagingCertificateIndicatorModel {
  validity: {
    severity: IssueSeverity | 'none';
    issues: StagingCertificateIssue[];
  };
  workflow: StagingCertificateWorkflowIndicator[];
}

export interface StagingCertificateRequestInfo {
  certificateRequest: { type: string };
  privateKey: { type: string };
  vaultPath: string;
}

export interface StagingCertificateKeyPair {
  type: string;
  issueSeveritySummary?: Partial<Record<IssueSeverity, Record<string, number>>>;
  keyEntries: KeystoreKeyEntry[];
}

export interface StagingCertificateDetail {
  hasMissingKeyStore: boolean;
  keyPair?: StagingCertificateKeyPair;
  certificateRequestInfo: StagingCertificateRequestInfo | null;
}

export interface CompleteCertificateRequestPayload {
  cert: string;
  parentChain: string;
}

export type GenerateKeyStorePayload = string;
