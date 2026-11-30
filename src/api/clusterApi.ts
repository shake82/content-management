import type { ClusterCatalogItem, ClusterSecret } from '../features/cluster/clusterCatalogTypes';
import { getJson } from './apiClient';

export async function getClusterCatalog(): Promise<ClusterSecret[]> {
  const items = await getJson<ClusterCatalogItem[]>('/secret/k8scatalog.json');

  if (!Array.isArray(items)) {
    throw new Error('Unexpected cluster catalog response.');
  }

  return items.map((item) => ({
    ...item,
    expirationDate: item.expirationDate ?? null,
    certChainDetails: {
      certificates: item.certChainDetails?.certificates ?? [],
      issues: item.certChainDetails?.issues ?? [],
    },
  }));
}
