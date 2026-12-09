import { act, renderHook, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { getClusterCatalog } from '../../api/clusterApi';
import { clusterCatalogFixture } from '../../test/fixtures';
import { useClusterCatalog } from './useClusterCatalog';

vi.mock('../../api/clusterApi', () => ({ getClusterCatalog: vi.fn() }));

it('makes one initial request in StrictMode and starts a new request on retry', async () => {
  const failure = new Error('Catalog unavailable');
  vi.mocked(getClusterCatalog)
    .mockRejectedValueOnce(failure)
    .mockResolvedValueOnce(clusterCatalogFixture);

  const { result } = renderHook(useClusterCatalog, { reactStrictMode: true });

  await waitFor(() => expect(result.current.status).toBe('error'));
  expect(result.current.error).toBe(failure);
  expect(getClusterCatalog).toHaveBeenCalledTimes(1);

  act(() => result.current.refetch());

  await waitFor(() => expect(result.current.status).toBe('success'));
  expect(result.current.data).toEqual(clusterCatalogFixture);
  expect(getClusterCatalog).toHaveBeenCalledTimes(2);
});
