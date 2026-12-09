import { Anchor, Divider, Group, Stack, Text, Title } from '@mantine/core';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { clusterNamespaceRoute, routes } from '../../app/routes';
import { CatalogSummary } from '../../components/certificates/CatalogSummary';
import { StatusView } from '../../components/feedback/StatusView';
import { CatalogFilter } from '../../components/filters/CatalogFilter';
import { ClusterBreadcrumbs } from './ClusterBreadcrumbs';
import { ClusterNamespacesTable } from './ClusterNamespacesTable';
import { ClusterSecretDetail } from './ClusterSecretDetail';
import { ClusterSecretsTable } from './ClusterSecretsTable';
import { buildClusterCatalog } from './buildClusterCatalog';
import { readClusterLocation } from './clusterLocation';
import { useClusterCatalog } from './useClusterCatalog';

export function ClusterViewPage() {
  const [searchParams] = useSearchParams();
  const location = readClusterLocation(searchParams);
  const { data, status, error, refetch } = useClusterCatalog();
  const [filter, setFilter] = useState('');
  const catalog = useMemo(() => data && buildClusterCatalog(data), [data]);
  const namespaceName = 'namespace' in location ? location.namespace : undefined;
  const namespace = catalog?.namespaces.find(({ name }) => name === namespaceName);
  const secret =
    location.kind === 'secret'
      ? namespace?.secrets.find(({ secret }) => secret.id === location.secretId)?.secret
      : undefined;

  useEffect(() => {
    setFilter('');
  }, [location.kind, namespaceName]);

  const query = filter.trim().toLocaleLowerCase();
  const noMatches = `No results match “${filter}”.`;
  const showFilter =
    status === 'success' &&
    (location.kind === 'root' || (location.kind === 'namespace' && namespace !== undefined));

  let content: ReactNode;
  if (status === 'error') {
    content = <StatusView kind="error" message={error?.message} onRetry={refetch} />;
  } else if (status !== 'success' || !catalog) {
    content = <StatusView kind="loading" message="Loading cluster catalog..." />;
  } else if (secret) {
    content = <ClusterSecretDetail key={secret.id} secret={secret} />;
  } else if (location.kind === 'namespace' && namespace) {
    const visibleSecrets = namespace.secrets.filter(
      ({ secret }) =>
        !query ||
        [secret.id, secret.name, secret.type, secret.entryType, secret.namespace]
          .join(' ')
          .toLocaleLowerCase()
          .includes(query),
    );
    content = (
      <>
        <CatalogSummary
          label="Namespace summary"
          totals={[
            { count: namespace.summary.secretCount, label: 'secrets', singularLabel: 'secret' },
          ]}
          entryTypeCounts={namespace.summary.entryTypeCounts}
          issueSummaryBySeverity={namespace.summary.issueSummaryBySeverity}
        />
        {visibleSecrets.length > 0 ? (
          <section aria-labelledby="cluster-secrets-heading">
            <Group justify="space-between" mb="xs">
              <Title id="cluster-secrets-heading" order={2} size="h4">
                Secrets
              </Title>
              <Text size="sm" c="dimmed">
                {visibleSecrets.length} visible
              </Text>
            </Group>
            <Divider />
            <ClusterSecretsTable rows={visibleSecrets} />
          </section>
        ) : (
          <StatusView kind="empty" message={noMatches} />
        )}
      </>
    );
  } else if (location.kind === 'root') {
    const visibleNamespaces = catalog.namespaces.filter(
      ({ name, summary }) =>
        !query ||
        [name, ...Object.keys(summary.issueSummaryBySeverity)]
          .join(' ')
          .toLocaleLowerCase()
          .includes(query),
    );
    content = (
      <>
        <CatalogSummary
          label="Cluster summary"
          totals={[
            { count: catalog.namespaces.length, label: 'namespaces', singularLabel: 'namespace' },
            { count: catalog.summary.secretCount, label: 'secrets', singularLabel: 'secret' },
          ]}
          entryTypeCounts={catalog.summary.entryTypeCounts}
          issueSummaryBySeverity={catalog.summary.issueSummaryBySeverity}
        />
        {visibleNamespaces.length > 0 ? (
          <section aria-labelledby="cluster-namespaces-heading">
            <Group justify="space-between" mb="xs">
              <Title id="cluster-namespaces-heading" order={2} size="h4">
                Namespaces
              </Title>
              <Text size="sm" c="dimmed">
                {visibleNamespaces.length} visible
              </Text>
            </Group>
            <Divider />
            <ClusterNamespacesTable namespaces={visibleNamespaces} />
          </section>
        ) : (
          <StatusView
            kind="empty"
            message={catalog.namespaces.length === 0 ? 'The cluster catalog is empty.' : noMatches}
          />
        )}
      </>
    );
  } else {
    const message =
      location.kind === 'invalid'
        ? 'This cluster link is invalid.'
        : namespace
          ? 'This secret was not found in the namespace.'
          : 'This namespace was not found.';
    content = (
      <Stack align="center" gap="xs">
        <StatusView kind="empty" message={message} />
        <Anchor
          component={Link}
          to={namespace ? clusterNamespaceRoute(namespace.name) : routes.cluster}
        >
          {namespace ? `Back to ${namespace.name}` : 'Back to Cluster View'}
        </Anchor>
      </Stack>
    );
  }

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-end" className="page-heading">
        <Title order={1} size="h2">
          Cluster View
        </Title>
        {showFilter && (
          <CatalogFilter
            label={location.kind === 'root' ? 'Filter namespaces' : 'Filter secrets'}
            value={filter}
            onChange={setFilter}
          />
        )}
      </Group>
      {status === 'success' && (
        <ClusterBreadcrumbs namespace={namespace?.name} secretName={secret?.name} />
      )}
      {content}
    </Stack>
  );
}
