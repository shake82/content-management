import { Badge, Group, Text, Tooltip } from '@mantine/core';
import { IssueTooltipContent, issueSummaryTooltipItems } from './IssueTooltipContent';
import { issueSeverityColors, issueSeverityEntries, type IssueSummaryBySeverity } from './issueSummary';

const appearances = {
  summary: { variant: 'light', size: undefined, gap: 6 },
  group: { variant: 'dot', size: 'sm', gap: 5 },
  record: { variant: 'dot', size: undefined, gap: 5 },
} as const;

interface IssueSummaryBadgesProps {
  summary: IssueSummaryBySeverity;
  appearance: keyof typeof appearances;
}

export function IssueSummaryBadges({ summary, appearance }: IssueSummaryBadgesProps) {
  const { variant, size, gap } = appearances[appearance];
  const issues = issueSeverityEntries(summary);
  if (appearance === 'summary') issues.sort(([left], [right]) => left.localeCompare(right));

  return (
    <Group gap={gap}>
      {issues.length === 0 && (appearance === 'summary'
        ? <Badge variant="light" color="green">No issues</Badge>
        : <Text size="sm" c="green.7">Clear</Text>)}
      {issues.map(([severity, { count, issueCountsByType }]) => (
        <Tooltip
          key={severity}
          multiline
          events={{ hover: true, focus: true, touch: false }}
          label={<IssueTooltipContent issues={issueSummaryTooltipItems(severity, issueCountsByType)} />}
        >
          <Badge variant={variant} size={size} color={issueSeverityColors[severity]} tabIndex={0}>
            {count} {severity.toLowerCase()}
          </Badge>
        </Tooltip>
      ))}
    </Group>
  );
}
