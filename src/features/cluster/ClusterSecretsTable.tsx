import { Anchor, Badge, Table } from '@mantine/core';
import { Link } from 'react-router-dom';
import { clusterSecretRoute } from '../../app/routes';
import { IssueSummaryBadges } from '../../components/certificates/IssueSummaryBadges';
import { formatKeystoreDate } from '../../components/certificates/keystoreDisplay';
import { RowActionLink } from '../../components/navigation/RowActionLink';
import type { ClusterSecretRow } from './clusterCatalogTypes';

export function ClusterSecretsTable({ rows }: { rows: readonly ClusterSecretRow[] }) {
  return (
    <Table.ScrollContainer minWidth={700}>
      <Table verticalSpacing="sm" highlightOnHover striped>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Name</Table.Th>
            <Table.Th>ID</Table.Th>
            <Table.Th>Kubernetes type</Table.Th>
            <Table.Th>Entry type</Table.Th>
            <Table.Th>Expiration</Table.Th>
            <Table.Th>Issues</Table.Th>
            <Table.Th scope="col" aria-label="Actions" />
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.map(({ secret, issueSummaryBySeverity }) => {
            const to = clusterSecretRoute(secret.namespace, secret.id);

            return (
              <Table.Tr key={secret.id}>
                <Table.Td>
                  <Anchor component={Link} to={to} size="sm" fw={600}>
                    {secret.name}
                  </Anchor>
                </Table.Td>
                <Table.Td>#{secret.id}</Table.Td>
                <Table.Td>
                  <Badge variant="outline" color="gray">
                    {secret.type}
                  </Badge>
                </Table.Td>
                <Table.Td>
                  <Badge variant="outline" color="gray">
                    {secret.entryType}
                  </Badge>
                </Table.Td>
                <Table.Td>{formatKeystoreDate(secret.expirationDate)}</Table.Td>
                <Table.Td>
                  <IssueSummaryBadges summary={issueSummaryBySeverity} appearance="table" />
                </Table.Td>
                <Table.Td>
                  <RowActionLink to={to} label={`View secret ${secret.name}`} />
                </Table.Td>
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}
