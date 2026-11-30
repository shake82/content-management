import type { IssueSeverity } from '../components/certificates/issueSummary';
import { getJson } from './apiClient';

export interface IssueStatus {
  vaultIssues: IssueSeverity | null;
  clusterIssues: IssueSeverity | null;
}

export function getIssueStatus(): Promise<IssueStatus> {
  return getJson<IssueStatus>('/secret/issues.json');
}
