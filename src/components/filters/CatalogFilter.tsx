import { ActionIcon, TextInput, Tooltip } from '@mantine/core';
import { IconSearch, IconX } from '@tabler/icons-react';

interface CatalogFilterProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function CatalogFilter({ label, value, onChange }: CatalogFilterProps) {
  return (
    <TextInput
      aria-label={label}
      placeholder="Filter this level"
      leftSection={<IconSearch size={17} />}
      rightSection={
        value ? (
          <Tooltip label="Clear filter">
            <ActionIcon
              variant="subtle"
              color="gray"
              aria-label="Clear filter"
              onClick={() => onChange('')}
            >
              <IconX size={16} />
            </ActionIcon>
          </Tooltip>
        ) : undefined
      }
      value={value}
      onChange={(event) => onChange(event.currentTarget.value)}
      className="catalog-filter"
    />
  );
}
