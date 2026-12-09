import { Badge, Code, Table, Text } from '@mantine/core';
import { keystoreDetailsRoute } from '../../../app/routes';
import { IssueSummaryBadges } from '../../../components/certificates/IssueSummaryBadges';
import { KeyContentsBadges } from '../../../components/certificates/KeyContentsBadges';
import { RowActionLink } from '../../../components/navigation/RowActionLink';
import type { VaultCatalogItem } from './catalogTypes';

interface VaultItemsTableProps {
  items: VaultCatalogItem[];
}

export function VaultItemsTable({ items }: VaultItemsTableProps) {
  return (
    <Table.ScrollContainer minWidth={700}>
      <Table verticalSpacing="sm" striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Catalog ID</Table.Th>
            <Table.Th>Property</Table.Th>
            <Table.Th>Store type</Table.Th>
            <Table.Th>Version</Table.Th>
            <Table.Th>Key contents</Table.Th>
            <Table.Th>Issues</Table.Th>
            <Table.Th aria-label="Actions" />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {items.map((item) => (
            <Table.Tr key={item.catalogId}>
              <Table.Td>
                <Text size="sm" fw={600}>
                  #{item.catalogId}
                </Text>
              </Table.Td>
              <Table.Td>
                <Code>{item.property}</Code>
              </Table.Td>
              <Table.Td>
                <Badge variant="outline" color="gray">
                  {item.type}
                </Badge>
              </Table.Td>
              <Table.Td>
                <Text size="sm">v{item.secretVersion}</Text>
              </Table.Td>
              <Table.Td>
                <KeyContentsBadges counts={item.secretSummary.keyCountsByType} />
              </Table.Td>
              <Table.Td>
                <IssueSummaryBadges
                  summary={item.secretSummary.issueSummaryBySeverity}
                  appearance="table"
                />
              </Table.Td>
              <Table.Td>
                <RowActionLink
                  to={keystoreDetailsRoute({
                    engine: item.secretEngine,
                    path: item.path,
                    prop: item.property,
                  })}
                  label={`View keystore #${item.catalogId}`}
                />
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}
