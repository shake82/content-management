import { ActionIcon, Group, Table, Text, Tooltip } from '@mantine/core';
import { IconChevronRight, IconFolder } from '@tabler/icons-react';
import { IssueSummaryBadges } from '../../../components/certificates/IssueSummaryBadges';
import { KeyContentsBadges } from '../../../components/certificates/KeyContentsBadges';
import type { VaultTreeNode } from './catalogTypes';

interface VaultTableProps {
  folders: VaultTreeNode[];
  onOpen: (folder: VaultTreeNode) => void;
}

export function VaultTable({ folders, onOpen }: VaultTableProps) {
  return (
    <Table.ScrollContainer minWidth={680}>
      <Table verticalSpacing="md" highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Folder</Table.Th>
            <Table.Th>Stores</Table.Th>
            <Table.Th>Key contents</Table.Th>
            <Table.Th>Issues</Table.Th>
            <Table.Th aria-label="Actions" />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {folders.map((folder) => (
            <Table.Tr key={folder.fullPath}>
              <Table.Td>
                <Group gap="sm" wrap="nowrap">
                  <IconFolder
                    size={19}
                    color="var(--mantine-color-blue-7)"
                    fill="var(--mantine-color-blue-1)"
                  />
                  <div>
                    <Text
                      component="button"
                      className="folder-link"
                      fw={600}
                      onClick={() => onOpen(folder)}
                    >
                      {folder.name}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {folder.fullPath}
                    </Text>
                  </div>
                </Group>
              </Table.Td>
              <Table.Td>
                <Text size="sm" fw={600}>
                  {folder.aggregate.itemCount}
                </Text>
              </Table.Td>
              <Table.Td>
                <KeyContentsBadges counts={folder.aggregate.keyCountByType} />
              </Table.Td>
              <Table.Td>
                <IssueSummaryBadges
                  summary={folder.aggregate.issueSummaryBySeverity}
                  appearance="table"
                />
              </Table.Td>
              <Table.Td>
                <Tooltip label={`Open ${folder.name}`}>
                  <ActionIcon
                    variant="subtle"
                    color="blue"
                    aria-label={`Open ${folder.name}`}
                    onClick={() => onOpen(folder)}
                  >
                    <IconChevronRight size={18} />
                  </ActionIcon>
                </Tooltip>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}
