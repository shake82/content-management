import { getClusterCatalog } from '../../api/clusterApi';
import { useApi } from '../../hooks/useApi';

export function useClusterCatalog() {
  return useApi(getClusterCatalog);
}
