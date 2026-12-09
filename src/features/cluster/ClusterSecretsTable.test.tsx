import { screen, within } from '@testing-library/react';
import { renderApp } from '../../test/render';
import { ClusterSecretsTable } from './ClusterSecretsTable';

it('shows secret metadata and links to detail for secrets with or without certificate data', () => {
  renderApp(
    <ClusterSecretsTable
      rows={[
        {
          secret: {
            id: 123,
            namespace: 'elis-smktest',
            name: 'test-secret',
            type: 'kubernetes.io/tls',
            entryType: 'KEY_PAIR',
            expirationDate: '2026-01-28T00:00:000Z',
            certChainDetails: {
              certificates: [],
              issues: [{ type: 'EXPIRED_CERTIFICATE', severity: 'HIGH' }],
            },
          },
          issueSummaryBySeverity: {
            HIGH: { count: 1, issueCountsByType: { EXPIRED_CERTIFICATE: 1 } },
          },
        },
        {
          secret: {
            id: 124,
            namespace: 'elis-smktest',
            name: 'test-config',
            type: 'Opaque',
            entryType: 'UNKNOWN',
            expirationDate: null,
            certChainDetails: { certificates: [], issues: [] },
          },
          issueSummaryBySeverity: {},
        },
      ]}
    />,
  );

  const tlsRow = within(screen.getByRole('row', { name: /test-secret/ }));
  expect(tlsRow.getByRole('link', { name: 'test-secret' })).toHaveAttribute(
    'href',
    '/cluster?namespace=elis-smktest&secretId=123',
  );
  expect(screen.getAllByRole('columnheader').at(-1)).toHaveAccessibleName('Actions');
  expect(
    within(tlsRow.getAllByRole('cell').at(-1)!).getByRole('link', {
      name: 'View secret test-secret',
    }),
  ).toHaveAttribute('href', '/cluster?namespace=elis-smktest&secretId=123');
  expect(tlsRow.getByText('#123')).toBeInTheDocument();
  expect(tlsRow.getByText('kubernetes.io/tls')).toBeInTheDocument();
  expect(tlsRow.getByText('KEY_PAIR')).toBeInTheDocument();
  expect(
    tlsRow.getByText(
      new Date('2026-01-28T00:00:00.000Z').toLocaleDateString('en-US', { dateStyle: 'medium' }),
    ),
  ).toBeInTheDocument();
  expect(tlsRow.getByText('1 high').closest('[data-variant]')).toHaveAttribute(
    'data-variant',
    'dot',
  );

  const opaqueRow = within(screen.getByRole('row', { name: /test-config/ }));
  expect(opaqueRow.getByRole('link', { name: 'test-config' })).toHaveAttribute(
    'href',
    '/cluster?namespace=elis-smktest&secretId=124',
  );
  expect(
    within(opaqueRow.getAllByRole('cell').at(-1)!).getByRole('link', {
      name: 'View secret test-config',
    }),
  ).toHaveAttribute('href', '/cluster?namespace=elis-smktest&secretId=124');
  expect(opaqueRow.getByText('UNKNOWN')).toBeInTheDocument();
  expect(opaqueRow.getByText('None')).toBeInTheDocument();
  expect(opaqueRow.getByText('Clear')).toBeInTheDocument();
});
