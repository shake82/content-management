import type { KeystoreKeyEntry } from '../../../components/certificates/certificateTypes';
import type { IssueSeverity } from '../../../components/certificates/issueSummary';

export type SecretSourceType = 'file' | 'text';

export type ParseSecretRequest =
  | { sourceType: 'file'; file: File }
  | { sourceType: 'text'; content: string; fileName?: string };

export interface ParsedSecretResponse {
  type: string;
  issueSeveritySummary: Partial<Record<IssueSeverity, Record<string, number>>>;
  keyEntries: KeystoreKeyEntry[];
}
