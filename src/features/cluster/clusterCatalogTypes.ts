import type {
  KeystoreCertificate,
  KeystoreIssue,
} from '../../components/certificates/certificateTypes';
import type { IssueSummaryBySeverity } from '../../components/certificates/issueSummary';

export interface ClusterSecret {
  id: number;
  namespace: string;
  name: string;
  type: string;
  entryType: string;
  expirationDate: string | null;
  certChainDetails: {
    certificates: KeystoreCertificate[];
    issues: KeystoreIssue[];
  };
}

export interface ClusterCatalogItem extends Omit<
  ClusterSecret,
  'expirationDate' | 'certChainDetails'
> {
  expirationDate?: string | null;
  certChainDetails?: {
    certificates?: KeystoreCertificate[] | null;
    issues?: KeystoreIssue[] | null;
  } | null;
}

export interface ClusterSummaryData {
  secretCount: number;
  entryTypeCounts: Record<string, number>;
  issueSummaryBySeverity: IssueSummaryBySeverity;
}

export interface ClusterSecretRow {
  secret: ClusterSecret;
  issueSummaryBySeverity: IssueSummaryBySeverity;
}

export interface ClusterNamespace {
  name: string;
  summary: ClusterSummaryData;
  secrets: ClusterSecretRow[];
}

export interface ClusterCatalog {
  summary: ClusterSummaryData;
  namespaces: ClusterNamespace[];
}
