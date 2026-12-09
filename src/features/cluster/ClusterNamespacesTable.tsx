import { Anchor, Group, Table } from '@mantine/core';
import { IconFolder } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { clusterNamespaceRoute } from '../../app/routes';
import { IssueSummaryBadges } from '../../components/certificates/IssueSummaryBadges';
import { KeyContentsBadges } from '../../components/certificates/KeyContentsBadges';
import { RowActionLink } from '../../components/navigation/RowActionLink';
import type { ClusterNamespace } from './clusterCatalogTypes';

export function ClusterNamespacesTable({
  namespaces,
}: {
  namespaces: readonly ClusterNamespace[];
}) {
  return (
    <Table.ScrollContainer minWidth={680}>
      <Table verticalSpacing="md" highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Namespace</Table.Th>
            <Table.Th>Secrets</Table.Th>
            <Table.Th>Contents</Table.Th>
            <Table.Th>Issues</Table.Th>
            <Table.Th scope="col" aria-label="Actions" />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {namespaces.map(({ name, summary }) => {
            const to = clusterNamespaceRoute(name);

            return (
              <Table.Tr key={name}>
                <Table.Td>
                  <Group gap="sm" wrap="nowrap">
                    <IconFolder
                      size={19}
                      color="var(--mantine-color-blue-7)"
                      fill="var(--mantine-color-blue-1)"
                      aria-hidden="true"
                    />
                    <Anchor component={Link} to={to} size="sm" fw={600}>
                      {name}
                    </Anchor>
                  </Group>
                </Table.Td>
                <Table.Td>{summary.secretCount}</Table.Td>
                <Table.Td>
                  <KeyContentsBadges counts={summary.entryTypeCounts} />
                </Table.Td>
                <Table.Td>
                  <IssueSummaryBadges summary={summary.issueSummaryBySeverity} appearance="table" />
                </Table.Td>
                <Table.Td>
                  <RowActionLink to={to} label={`Open ${name}`} />
                </Table.Td>
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}
