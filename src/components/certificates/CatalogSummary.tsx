import { Badge, Group, Stack, Text } from '@mantine/core';
import { IssueSummaryBadges } from './IssueSummaryBadges';
import type { IssueSummaryBySeverity } from './issueSummary';

interface CatalogSummaryProps {
  label: string;
  totals: readonly { count: number; label: string; singularLabel?: string }[];
  entryTypeCounts: Readonly<Record<string, number>>;
  issueSummaryBySeverity: IssueSummaryBySeverity;
}

export function CatalogSummary({
  label,
  totals,
  entryTypeCounts,
  issueSummaryBySeverity,
}: CatalogSummaryProps) {
  const entryTypes = Object.entries(entryTypeCounts).sort(([left], [right]) =>
    left.localeCompare(right),
  );

  return (
    <div className="summary-strip" role="region" aria-label={label}>
      <Stack gap={6}>
        <Text size="xs" fw={700} tt="uppercase" c="dimmed">
          Contents
        </Text>
        <Group gap={6}>
          {totals.map(({ count, label, singularLabel }) => (
            <Badge key={label} variant="filled" color="dark">
              {count} {count === 1 ? (singularLabel ?? label) : label}
            </Badge>
          ))}
          {entryTypes.map(([type, count]) => (
            <Badge key={type} variant="light" color="blue">
              {count} {type.toLowerCase().replaceAll('_', ' ')}
            </Badge>
          ))}
        </Group>
      </Stack>
      <Stack gap={6}>
        <Text size="xs" fw={700} tt="uppercase" c="dimmed">
          Certificate issues
        </Text>
        <IssueSummaryBadges summary={issueSummaryBySeverity} appearance="summary" />
      </Stack>
    </div>
  );
}
