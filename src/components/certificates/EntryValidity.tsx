import { Badge, Tooltip } from '@mantine/core';
import type { KeystoreKeyEntry } from './certificateTypes';
import { IssueTooltipContent } from './IssueTooltipContent';
import { getHighestIssueSeverity, issueSeverityColors } from './issueSummary';

export function EntryValidity({ entry }: { entry: KeystoreKeyEntry | null }) {
  if (!entry)
    return (
      <Badge color="gray" variant="light">
        N/A
      </Badge>
    );
  const severity = getHighestIssueSeverity(entry.issues);
  if (!severity)
    return (
      <Badge color="green" variant="light">
        Yes
      </Badge>
    );

  return (
    <Tooltip multiline label={<IssueTooltipContent issues={entry.issues} />}>
      <Badge
        color={issueSeverityColors[severity]}
        variant="light"
        tabIndex={0}
        data-severity={severity}
      >
        {severity}
      </Badge>
    </Tooltip>
  );
}
