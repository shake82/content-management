import { Stack, Text } from '@mantine/core';
import type { KeystoreIssue } from './certificateTypes';
import { formatIssueType, type IssueSeverity } from './issueSummary';

interface IssueTooltipItem extends KeystoreIssue {
  count?: number;
}

export function IssueTooltipContent({ issues }: { issues: IssueTooltipItem[] }) {
  return (
    <Stack gap={2}>
      {issues.map((issue, index) => (
        <Text size="xs" key={`${issue.severity}-${issue.type}-${index}`}>
          {issue.severity}: {formatIssueType(issue.type)}
          {issue.count && issue.count > 1 ? ` (${issue.count})` : ''}
        </Text>
      ))}
    </Stack>
  );
}

export function issueSummaryTooltipItems(
  severity: IssueSeverity,
  issueCounts: Record<string, number>,
) {
  return Object.entries(issueCounts)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([type, count]) => ({ severity, type, count }));
}
