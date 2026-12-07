import { Badge, Group } from '@mantine/core';

interface KeyContentsBadgesProps {
  counts: Readonly<Record<string, number>>;
}

export function KeyContentsBadges({ counts }: KeyContentsBadgesProps) {
  return (
    <Group gap={5}>
      {Object.entries(counts).map(([type, count]) => (
        <Badge key={type} variant="light" color="blue">
          {count} {type.replaceAll('_', ' ').toLocaleLowerCase()}
        </Badge>
      ))}
    </Group>
  );
}
