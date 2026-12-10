import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { catalogFixture } from '../test/fixtures';
import { renderApp } from '../test/render';
import { getCurrentUser } from '../api/userApi';
import { getVaultCatalog } from '../api/vaultApi';
import { getCertificateCatalog } from '../api/certificateApi';
import { certificateCatalogFixture } from '../features/certificates/certificateCatalogTestFixture';
import { App } from './App';

vi.mock('../api/userApi', () => ({ getCurrentUser: vi.fn() }));
vi.mock('../api/vaultApi', () => ({ getVaultCatalog: vi.fn() }));
vi.mock('../api/certificateApi', () => ({ getCertificateCatalog: vi.fn() }));
vi.mock('../api/issueStatusApi', () => ({
  getIssueStatus: vi.fn().mockResolvedValue({ vaultIssues: null, clusterIssues: null }),
}));

it('redirects to the default Vault View and renders the application header', async () => {
  vi.mocked(getCurrentUser).mockResolvedValue({
    name: 'Maya Chen',
    email: 'maya@example.com',
    permissions: {},
  });
  vi.mocked(getVaultCatalog).mockResolvedValue(catalogFixture);
  renderApp(<App />);

  expect(screen.getByText('PHO')).toBeInTheDocument();
  expect(await screen.findByRole('heading', { name: 'Vault View' })).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: 'Vault View' })).toHaveLength(2);
  expect(screen.getAllByRole('link', { name: 'Vault View' })[0]).toHaveAttribute(
    'data-variant',
    'light',
  );
  expect(screen.getByText('Maya Chen')).toBeInTheDocument();
});

it('reuses the loaded vault catalog when navigating between paths', async () => {
  vi.mocked(getCurrentUser).mockResolvedValue({
    name: 'Maya Chen',
    email: 'maya@example.com',
    permissions: {},
  });
  vi.mocked(getVaultCatalog).mockClear();
  vi.mocked(getVaultCatalog).mockResolvedValue(catalogFixture);
  renderApp(<App />, { route: '/vault' });

  await screen.findByRole('heading', { name: 'Vault View' });
  await userEvent.click(screen.getByRole('button', { name: 'Open engine-a' }));

  expect(screen.getByRole('link', { name: 'payments' })).toHaveAttribute('aria-current', 'page');
  expect(getVaultCatalog).toHaveBeenCalledOnce();
});

it('renders Certificate View at its header navigation route', async () => {
  vi.mocked(getCurrentUser).mockResolvedValue({
    name: 'Maya Chen',
    email: 'maya@example.com',
    permissions: {},
  });
  vi.mocked(getCertificateCatalog).mockResolvedValue(certificateCatalogFixture);
  renderApp(<App />, { route: '/certificates' });

  expect(await screen.findByRole('heading', { name: 'Certificate View' })).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: 'Certificate View' })[0]).toHaveAttribute(
    'data-variant',
    'light',
  );
  expect(screen.getByText('Payments leaf certificate')).toBeInTheDocument();
});

it('renders Local Cert Viewer at its tools route and returns home via the logo', async () => {
  vi.mocked(getCurrentUser).mockResolvedValue({
    name: 'Maya Chen',
    email: 'maya@example.com',
    permissions: {},
  });
  vi.mocked(getVaultCatalog).mockResolvedValue(catalogFixture);
  renderApp(<App />, { route: '/tools/local-cert-viewer' });

  expect(await screen.findByRole('heading', { name: 'Local Cert Viewer' })).toBeInTheDocument();
  expect(screen.getByRole('tab', { name: 'Upload file' })).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /Tools/ })[0]).toHaveAttribute(
    'data-variant',
    'light',
  );

  const logo = screen.getByRole('link', { name: 'PHO home' });
  expect(logo).toHaveAttribute('href', '/');
  await userEvent.click(logo);
  expect(await screen.findByRole('heading', { name: 'Vault View' })).toBeInTheDocument();
});

it('renders Certificate Request Generator at its tools route', async () => {
  vi.mocked(getCurrentUser).mockResolvedValue({
    name: 'Maya Chen',
    email: 'maya@example.com',
    permissions: {},
  });
  renderApp(<App />, { route: '/tools/certificate-request-generator' });

  expect(
    await screen.findByRole('heading', { name: 'Certificate Request Generator' }),
  ).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Generate request' })).toBeInTheDocument();
  expect(screen.getAllByRole('button', { name: /Tools/ })[0]).toHaveAttribute(
    'data-variant',
    'light',
  );
});

it('redirects removed placeholder routes to Vault View', async () => {
  vi.mocked(getCurrentUser).mockResolvedValue({
    name: 'Maya Chen',
    email: 'maya@example.com',
    permissions: {},
  });
  vi.mocked(getVaultCatalog).mockResolvedValue(catalogFixture);

  renderApp(<App />, { route: '/reports' });

  expect(await screen.findByRole('heading', { name: 'Vault View' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Reports' })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Settings' })).not.toBeInTheDocument();
});
