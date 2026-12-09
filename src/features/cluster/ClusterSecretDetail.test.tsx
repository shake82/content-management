import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { clusterCatalogFixture } from '../../test/fixtures';
import { renderApp } from '../../test/render';
import { ClusterSecretDetail } from './ClusterSecretDetail';

const secret = clusterCatalogFixture[0]!;
const expiredStyle = { color: 'var(--mantine-color-red-6)' };

it('highlights an expired date, colors issues by severity, and opens certificates', async () => {
  renderApp(
    <ClusterSecretDetail
      secret={{
        ...secret,
        expirationDate: '2020-01-28T00:00:000Z',
        certChainDetails: {
          ...secret.certChainDetails,
          issues: [
            ...secret.certChainDetails.issues,
            { severity: 'MEDIUM', type: 'WEAK_SIGNATURE' },
            { severity: 'LOW', type: 'LONG_VALIDITY' },
            { severity: 'HIGH', type: 'REVOKED_CERTIFICATE' },
          ],
        },
      }}
    />,
  );

  expect(screen.getByRole('heading', { name: 'test-secret' })).toBeInTheDocument();
  expect(screen.getByText('kubernetes.io/tls')).toBeInTheDocument();
  expect(screen.getByText('Expiration').nextElementSibling).toHaveStyle(expiredStyle);
  expect(screen.getByText('Expired Certificate')).toBeInTheDocument();
  const highLabels = screen.getAllByText('HIGH');
  expect(highLabels).toHaveLength(2);
  for (const label of highLabels) {
    expect(label.closest('[data-variant="light"]')).toHaveStyle(
      '--badge-bg: var(--mantine-color-red-light)',
    );
  }
  expect(screen.getByText('MEDIUM').closest('[data-variant="light"]')).toHaveStyle(
    '--badge-bg: var(--mantine-color-orange-light)',
  );
  expect(screen.getByText('LOW').closest('[data-variant="light"]')).toHaveStyle(
    '--badge-bg: var(--mantine-color-yellow-light)',
  );
  expect(screen.getByRole('button', { name: 'Cert1' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Cert2' })).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Cert3' }));

  const dialog = within(await screen.findByRole('dialog'));
  expect(dialog.getByText('CN=FINAL,C=US')).toBeInTheDocument();
  expect(dialog.getByText('CN=MID,C=US')).toBeInTheDocument();
  expect(dialog.getByText('0x02')).toBeInTheDocument();
  expect(dialog.getByText('End Date')).toBeInTheDocument();
});

it('shows an unknown entry type and an empty chain for a secret without certificates', () => {
  renderApp(
    <ClusterSecretDetail
      secret={{
        ...secret,
        entryType: 'UNKNOWN',
        expirationDate: null,
        certChainDetails: { certificates: [], issues: [] },
      }}
    />,
  );

  expect(screen.getByText('UNKNOWN')).toBeInTheDocument();
  expect(screen.getByText('Expiration').nextElementSibling).toHaveTextContent('None');
  expect(screen.getByText('Expiration').nextElementSibling).not.toHaveStyle(expiredStyle);
  expect(screen.getByText('No issues reported')).toBeInTheDocument();
  expect(screen.getByText('No certificates are attached to this entry.')).toBeInTheDocument();
});

it('shows a future expiration in the default text color', () => {
  renderApp(<ClusterSecretDetail secret={{ ...secret, expirationDate: '2400-01-28T12:00:00Z' }} />);

  expect(screen.getByText('Expiration').nextElementSibling).not.toHaveStyle(expiredStyle);
});
