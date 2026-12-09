import { clusterCatalogFixture } from '../../test/fixtures';
import { buildClusterCatalog } from './buildClusterCatalog';
import type { ClusterSecret } from './clusterCatalogTypes';

it('groups and sorts secrets while rolling up entry types and every reported issue', () => {
  const tls = clusterCatalogFixture[0]!;
  const expired = tls.certChainDetails.issues[0]!;
  const secrets: ClusterSecret[] = [
    { ...tls, id: 3, namespace: 'zebra' },
    {
      ...tls,
      id: 2,
      namespace: 'alpha',
      certChainDetails: {
        ...tls.certChainDetails,
        issues: [expired, expired, { severity: 'HIGH', type: 'REVOKED_CERTIFICATE' }],
      },
    },
    {
      ...tls,
      id: 1,
      namespace: 'alpha',
      type: 'Opaque',
      entryType: 'UNKNOWN',
      expirationDate: null,
      certChainDetails: { certificates: [], issues: [] },
    },
  ];

  const { summary, namespaces } = buildClusterCatalog(secrets);

  expect(summary).toEqual({
    secretCount: 3,
    entryTypeCounts: { KEY_PAIR: 2, UNKNOWN: 1 },
    issueSummaryBySeverity: {
      HIGH: { count: 4, issueCountsByType: { EXPIRED_CERTIFICATE: 3, REVOKED_CERTIFICATE: 1 } },
    },
  });
  expect(namespaces.map(({ name }) => name)).toEqual(['alpha', 'zebra']);
  expect(namespaces[0]?.summary).toEqual({
    secretCount: 2,
    entryTypeCounts: { KEY_PAIR: 1, UNKNOWN: 1 },
    issueSummaryBySeverity: {
      HIGH: { count: 3, issueCountsByType: { EXPIRED_CERTIFICATE: 2, REVOKED_CERTIFICATE: 1 } },
    },
  });
  expect(namespaces[0]?.secrets.map(({ secret }) => secret.id)).toEqual([1, 2]);
  expect(namespaces[0]?.secrets[0]?.issueSummaryBySeverity).toEqual({});
  expect(namespaces[0]?.secrets[1]?.issueSummaryBySeverity.HIGH?.count).toBe(3);
  expect(namespaces[1]?.summary.issueSummaryBySeverity.HIGH?.count).toBe(1);
});
