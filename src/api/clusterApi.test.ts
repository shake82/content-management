import { vi } from 'vitest';
import sample from '../../sample.json';
import { getJson } from './apiClient';
import { getClusterCatalog } from './clusterApi';

vi.mock('./apiClient', () => ({ getJson: vi.fn() }));

it('loads the full mock catalog and preserves secrets with optional certificate data', async () => {
  const configSecret = {
    id: 124,
    namespace: 'shared-services',
    name: 'service-config',
    type: 'Opaque',
    entryType: 'UNKNOWN',
  };
  const issue = { severity: 'HIGH', type: 'EXPIRED_CERTIFICATE' };
  const secretWithIssue = {
    ...configSecret,
    id: 125,
    certChainDetails: { certificates: null, issues: [issue] },
  };
  vi.mocked(getJson).mockResolvedValueOnce([...sample, configSecret, secretWithIssue]);

  expect(await getClusterCatalog()).toEqual([
    ...sample,
    { ...configSecret, expirationDate: null, certChainDetails: { certificates: [], issues: [] } },
    { ...secretWithIssue, expirationDate: null, certChainDetails: { certificates: [], issues: [issue] } },
  ]);
  expect(getJson).toHaveBeenCalledWith('/secret/k8scatalog.json');
});

it('rejects a response that does not contain a catalog array', async () => {
  vi.mocked(getJson).mockResolvedValueOnce({ items: sample });

  await expect(getClusterCatalog()).rejects.toThrow('Unexpected cluster catalog response.');
});
