import { ActionIcon, Tooltip } from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';
import { Link } from 'react-router-dom';

interface RowActionLinkProps {
  to: string;
  label: string;
}

export function RowActionLink({ to, label }: RowActionLinkProps) {
  return (
    <Tooltip label={label}>
      <ActionIcon component={Link} to={to} variant="subtle" color="blue" aria-label={label}>
        <IconChevronRight size={18} />
      </ActionIcon>
    </Tooltip>
  );
}
