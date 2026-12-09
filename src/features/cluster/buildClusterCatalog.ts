import type { KeystoreIssue } from '../../components/certificates/certificateTypes';
import type { IssueSummaryBySeverity } from '../../components/certificates/issueSummary';
import type {
  ClusterCatalog,
  ClusterNamespace,
  ClusterSecret,
  ClusterSummaryData,
} from './clusterCatalogTypes';

function emptySummary(): ClusterSummaryData {
  return {
    secretCount: 0,
    entryTypeCounts: Object.create(null),
    issueSummaryBySeverity: Object.create(null),
  };
}

function countSecret(summary: ClusterSummaryData, entryType: string) {
  summary.secretCount += 1;
  summary.entryTypeCounts[entryType] = (summary.entryTypeCounts[entryType] ?? 0) + 1;
}

function countIssue(summary: IssueSummaryBySeverity, { severity, type }: KeystoreIssue) {
  const counts = (summary[severity] ??= { count: 0, issueCountsByType: Object.create(null) });
  counts.count += 1;
  counts.issueCountsByType[type] = (counts.issueCountsByType[type] ?? 0) + 1;
}

export function buildClusterCatalog(secrets: readonly ClusterSecret[]): ClusterCatalog {
  const summary = emptySummary();
  const byNamespace = new Map<string, ClusterNamespace>();

  for (const secret of secrets) {
    let namespace = byNamespace.get(secret.namespace);
    if (!namespace) {
      namespace = { name: secret.namespace, summary: emptySummary(), secrets: [] };
      byNamespace.set(secret.namespace, namespace);
    }

    countSecret(summary, secret.entryType);
    countSecret(namespace.summary, secret.entryType);

    const issueSummaryBySeverity: IssueSummaryBySeverity = Object.create(null);
    for (const issue of secret.certChainDetails.issues) {
      countIssue(issueSummaryBySeverity, issue);
      countIssue(namespace.summary.issueSummaryBySeverity, issue);
      countIssue(summary.issueSummaryBySeverity, issue);
    }
    namespace.secrets.push({ secret, issueSummaryBySeverity });
  }

  const namespaces = [...byNamespace.values()].sort((left, right) =>
    left.name.localeCompare(right.name),
  );
  for (const namespace of namespaces) {
    namespace.secrets.sort(
      (left, right) =>
        left.secret.name.localeCompare(right.secret.name) || left.secret.id - right.secret.id,
    );
  }

  return { summary, namespaces };
}
