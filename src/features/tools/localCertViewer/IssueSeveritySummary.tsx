import { Badge, Group, Stack, Text } from '@mantine/core';
import {
  formatIssueDetails,
  issueSeverityColors,
  issueSeverityEntries,
} from '../../../components/certificates/issueSummary';
import type { ParsedSecretResponse } from './localCertViewerTypes';

export function IssueSeveritySummary({
  summary,
}: {
  summary: ParsedSecretResponse['issueSeveritySummary'];
}) {
  const severities = issueSeverityEntries(summary).filter(
    ([, counts]) => Object.keys(counts).length > 0,
  );

  if (severities.length === 0)
    return (
      <Text size="sm" c="dimmed">
        No parser issues found.
      </Text>
    );

  return (
    <Stack gap="xs">
      {severities.map(([severity, counts]) => (
        <Group key={severity} gap="sm" align="flex-start">
          <Badge color={issueSeverityColors[severity]} variant="light">
            {severity}
          </Badge>
          <Text size="sm">{formatIssueDetails(counts)}</Text>
        </Group>
      ))}
    </Stack>
  );
}
