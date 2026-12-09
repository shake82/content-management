import { Badge, Group, Text, Tooltip } from '@mantine/core';
import { IssueTooltipContent, issueSummaryTooltipItems } from './IssueTooltipContent';
import {
  issueSeverityColors,
  issueSeverityEntries,
  type IssueSummaryBySeverity,
} from './issueSummary';

interface IssueSummaryBadgesProps {
  summary: IssueSummaryBySeverity;
  appearance: 'summary' | 'table';
}

export function IssueSummaryBadges({ summary, appearance }: IssueSummaryBadgesProps) {
  const isSummary = appearance === 'summary';
  const issues = issueSeverityEntries(summary);
  if (isSummary) issues.sort(([left], [right]) => left.localeCompare(right));

  return (
    <Group gap={isSummary ? 6 : 5}>
      {issues.length === 0 &&
        (isSummary ? (
          <Badge variant="light" color="green">
            No issues
          </Badge>
        ) : (
          <Text size="sm" c="green.7">
            Clear
          </Text>
        ))}
      {issues.map(([severity, { count, issueCountsByType }]) => (
        <Tooltip
          key={severity}
          multiline
          events={{ hover: true, focus: true, touch: false }}
          label={
            <IssueTooltipContent issues={issueSummaryTooltipItems(severity, issueCountsByType)} />
          }
        >
          <Badge
            variant={isSummary ? 'light' : 'dot'}
            color={issueSeverityColors[severity]}
            tabIndex={0}
          >
            {count} {severity.toLowerCase()}
          </Badge>
        </Tooltip>
      ))}
    </Group>
  );
}
