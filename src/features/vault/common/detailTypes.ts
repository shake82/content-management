import type { KeystoreKeyEntry } from '../../../components/certificates/certificateTypes';

export interface KeystoreDetails {
  version: number;
  secretMetadata: SecretMetadata;
  versions: KeystoreVersion[];
}

export interface SecretMetadata {
  type: string;
  keyEntries: KeystoreKeyEntry[];
}

export interface KeystoreVersion {
  createdDate: string;
  version: number;
}

export interface KeystoreComparisonEntry {
  alias: string;
  comparisonResult: string;
  sourceKeyEntry: KeystoreKeyEntry | null;
  targetKeyEntry: KeystoreKeyEntry | null;
}

export interface KeystoreComparison {
  keyEntries: KeystoreComparisonEntry[];
}
