export type IssueSummaryBySeverity = Partial<
  Record<
    IssueSeverity,
    {
      count: number;
      issueCountsByType: Record<string, number>;
    }
  >
>;

export const issueSeverityColors = {
  HIGH: 'red',
  MEDIUM: 'orange',
  LOW: 'yellow',
} as const;

export type IssueSeverity = keyof typeof issueSeverityColors;

const severityRank: Record<IssueSeverity, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };

export function issueSeverityEntries<T>(summary: Partial<Record<IssueSeverity, T>>) {
  return Object.entries(summary) as [IssueSeverity, T][];
}

export function getHighestIssueSeverity(
  issues: readonly { severity: IssueSeverity }[],
): IssueSeverity | undefined {
  let highest: IssueSeverity | undefined;
  for (const { severity } of issues) {
    if (!highest || severityRank[severity] > severityRank[highest]) highest = severity;
  }
  return highest;
}

export function mergeIssueSummary(target: IssueSummaryBySeverity, source: IssueSummaryBySeverity) {
  for (const [severity, summary] of issueSeverityEntries(source)) {
    const counts = (target[severity] ??= { count: 0, issueCountsByType: Object.create(null) });
    counts.count += summary.count;
    for (const [type, count] of Object.entries(summary.issueCountsByType)) {
      counts.issueCountsByType[type] = (counts.issueCountsByType[type] ?? 0) + count;
    }
  }
}

export function formatIssueType(value: string) {
  return value
    .toLocaleLowerCase()
    .split('_')
    .filter(Boolean)
    .map((word) => word[0]!.toLocaleUpperCase() + word.slice(1))
    .join(' ');
}

export function formatIssueDetails(issueCounts: Record<string, number>) {
  return Object.entries(issueCounts)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([type, count]) => `${type.toLocaleLowerCase().replaceAll('_', ' ')}: ${count}`)
    .join(', ');
}
