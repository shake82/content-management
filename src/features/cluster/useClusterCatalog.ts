import { useCallback, useRef } from 'react';
import type { ApiState } from '../../api/apiState';
import { getClusterCatalog } from '../../api/clusterApi';
import { useApi } from '../../hooks/useApi';
import type { ClusterSecret } from './clusterCatalogTypes';

export function useClusterCatalog(): ApiState<ClusterSecret[]> {
  const request = useRef<Promise<ClusterSecret[]> | null>(null);
  const { refetch, ...state } = useApi(() => {
    // StrictMode can rerun the effect on the same mount before the request settles.
    request.current ??= getClusterCatalog();
    return request.current;
  });

  const retry = useCallback(() => {
    request.current = null;
    refetch();
  }, [refetch]);

  return { ...state, refetch: retry };
}
