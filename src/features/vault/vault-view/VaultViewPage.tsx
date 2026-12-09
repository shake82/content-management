import { Box, Divider, Group, Stack, Text, Title } from '@mantine/core';
import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { routes, vaultPathRoute } from '../../../app/routes';
import { CatalogSummary } from '../../../components/certificates/CatalogSummary';
import { StatusView } from '../../../components/feedback/StatusView';
import { CatalogFilter } from '../../../components/filters/CatalogFilter';
import { buildVaultTree } from './buildVaultTree';
import type { VaultTreeNode } from './catalogTypes';
import { VaultBreadcrumbs } from './VaultBreadcrumbs';
import { VaultItemsTable } from './VaultItemsTable';
import { VaultTable } from './VaultTable';
import { useVaultCatalog } from './useVaultCatalog';
import { getNodeByPath, getVisibleFolders } from './vaultSelectors';

export function VaultViewPage() {
  const { status, data, error, refetch } = useVaultCatalog();
  const navigateTo = useNavigate();
  const { '*': routePath = '' } = useParams();
  const path = routePath.replace(/^\/+|\/+$/g, '');
  const [filter, setFilter] = useState('');
  const [canAutoOpenRootFolder, setCanAutoOpenRootFolder] = useState(!path);
  const tree = useMemo(() => (data ? buildVaultTree(data) : undefined), [data]);

  useEffect(() => {
    setFilter('');
    if (path) setCanAutoOpenRootFolder(false);
  }, [path]);

  const openFolder = (folder: VaultTreeNode) => {
    let destination = folder;
    while (destination.items.length === 0) {
      const children = Object.values(destination.children);
      if (children.length !== 1) break;
      destination = children[0];
    }
    navigateTo(vaultPathRoute(destination.fullPath));
  };

  if (status === 'idle' || status === 'loading') return <StatusView kind="loading" />;
  if (status === 'error')
    return <StatusView kind="error" message={error?.message} onRetry={refetch} />;
  if (!tree) return <StatusView kind="empty" message="The vault catalog is empty." />;

  const node = getNodeByPath(tree, path);
  if (!node) return <Navigate to={routes.vault} replace />;

  if (canAutoOpenRootFolder && !path && node.items.length === 0) {
    const children = Object.values(node.children);
    if (children.length === 1)
      return <Navigate to={vaultPathRoute(children[0].fullPath)} replace />;
  }

  const folders = getVisibleFolders(node, filter);
  const filteredItems = node.items.filter((item) => {
    const query = filter.trim().toLocaleLowerCase();
    if (!query) return true;
    return [item.catalogId, item.property, item.type, item.secretEngine]
      .join(' ')
      .toLocaleLowerCase()
      .includes(query);
  });

  const noMatches = folders.length === 0 && filteredItems.length === 0;
  return (
    <Box mx="auto">
      <Group justify="space-between" align="flex-end" mb="lg" className="page-heading">
        <div>
          <Text className="page-eyebrow">Certificate inventory</Text>
          <Title order={1} size="h2">
            Vault View
          </Title>
          <Text c="dimmed" size="sm" mt={4}>
            Browse key stores and certificate health by secret path.
          </Text>
        </div>
        <CatalogFilter label="Filter folders and records" value={filter} onChange={setFilter} />
      </Group>

      <Stack gap="lg">
        <VaultBreadcrumbs path={path} />
        <CatalogSummary
          label="Current folder summary"
          totals={[{ count: node.aggregate.itemCount, label: 'stores' }]}
          entryTypeCounts={node.aggregate.keyCountByType}
          issueSummaryBySeverity={node.aggregate.issueSummaryBySeverity}
        />
        {folders.length > 0 && (
          <section aria-labelledby="folder-heading">
            <Group justify="space-between" mb="xs">
              <Title id="folder-heading" order={2} size="h4">
                Folders
              </Title>
              <Text size="sm" c="dimmed">
                {folders.length} visible
              </Text>
            </Group>
            <Divider />
            <VaultTable folders={folders} onOpen={openFolder} />
          </section>
        )}

        {filteredItems.length > 0 && (
          <section aria-labelledby="record-heading">
            <Group justify="space-between" mb="xs">
              <Title id="record-heading" order={2} size="h4">
                Key store records
              </Title>
              <Text size="sm" c="dimmed">
                {filteredItems.length} visible
              </Text>
            </Group>
            <Divider />
            <VaultItemsTable items={filteredItems} />
          </section>
        )}
        {filter && noMatches && (
          <StatusView kind="empty" message={`No results match “${filter}”.`} />
        )}
      </Stack>
    </Box>
  );
}
