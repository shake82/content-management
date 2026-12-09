import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/render';
import { CertificateCatalogTable } from './CertificateCatalogTable';
import { certificateCatalogFixture } from './certificateCatalogTestFixture';

it('renders certificate columns, validity details, and expanded chain and references', async () => {
  renderApp(<CertificateCatalogTable items={certificateCatalogFixture.content} />);

  expect(screen.getByRole('columnheader', { name: 'Type' })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: 'Is Valid' })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
  expect(screen.getByRole('columnheader', { name: 'Expiration' })).toBeInTheDocument();
  expect(screen.getByText('Payments leaf certificate')).toBeInTheDocument();

  await userEvent.hover(screen.getByText('No'));
  expect(await screen.findByText('HIGH: expiring certificate')).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Expand Payments leaf certificate' }));
  expect(
    screen.getByRole('button', { name: 'Collapse Payments leaf certificate' }),
  ).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('heading', { name: 'Certificate chain' })).toBeInTheDocument();
  expect(screen.getByText('Root CA')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'References' })).toBeInTheDocument();
  expect(
    screen.getByRole('link', { name: 'apps/prod/payments (opens in a new tab)' }),
  ).toHaveAttribute(
    'href',
    '/vault/keystore?engine=kubernetes&path=apps%2Fprod%2Fpayments&prop=keystore',
  );
});

it('opens details for the selected root or leaf certificate', async () => {
  const user = userEvent.setup();
  renderApp(<CertificateCatalogTable items={certificateCatalogFixture.content} />);

  await user.click(screen.getByRole('button', { name: 'Expand Payments leaf certificate' }));
  await user.click(screen.getByRole('button', { name: 'Root CA' }));

  const rootDialog = await screen.findByRole('dialog', { name: 'Certificate Detail' });
  expect(within(rootDialog).getByText('0x02')).toBeInTheDocument();
  await user.click(within(rootDialog).getByRole('button', { name: 'Close certificate details' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  const leafButton = screen.getByRole('button', { name: 'Payments leaf' });
  leafButton.focus();
  await user.keyboard('{Enter}');

  const leafDialog = await screen.findByRole('dialog', { name: 'Certificate Detail' });
  expect(within(leafDialog).getByText('0x03')).toBeInTheDocument();
  expect(within(leafDialog).getByText('CN=PAYMENTS,C=US')).toBeInTheDocument();
});
