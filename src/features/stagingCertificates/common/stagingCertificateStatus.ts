import {
  formatIssueType,
  getHighestIssueSeverity,
} from '../../../components/certificates/issueSummary';
import type {
  StagingCertificateIndicatorModel,
  StagingCertificateIssue,
  StagingCertificateStatus,
  StagingCertificateWorkflowIndicator,
} from './stagingCertificateTypes';

export function formatStagingCertificateIssue(issue: StagingCertificateIssue) {
  return `${issue.severity}: ${formatIssueType(issue.type)}`;
}

export function getWorkflowIndicators(
  status: StagingCertificateStatus,
): StagingCertificateWorkflowIndicator[] {
  const workflow: StagingCertificateWorkflowIndicator[] = [];
  if (status.hasMissingKeyPair) workflow.push('missing-key-pair');
  if (status.hasMissingKeyStore) workflow.push('missing-keystore');
  if (status.hasPendingCertRequest) workflow.push('pending-cert-request');
  return workflow;
}

export function getStagingCertificateIndicatorModel(
  status: StagingCertificateStatus,
): StagingCertificateIndicatorModel {
  return {
    validity: {
      severity: getHighestIssueSeverity(status.issues) ?? 'none',
      issues: status.issues,
    },
    workflow: getWorkflowIndicators(status),
  };
}
