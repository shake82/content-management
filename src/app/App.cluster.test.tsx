import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useNavigate } from 'react-router-dom';
import { vi } from 'vitest';
import issueStatus from '../../public/api/secret/issues.json';
import clusterCatalog from '../../public/api/secret/k8scatalog.json';
import { getJson } from '../api/apiClient';
import { getCurrentUser } from '../api/userApi';
import { catalogFixture } from '../test/fixtures';
import { renderApp } from '../test/render';
import { App } from './App';

vi.mock('../api/apiClient', () => ({ getJson: vi.fn() }));
vi.mock('../api/userApi', () => ({ getCurrentUser: vi.fn() }));

const user = { name: 'Maya Chen', email: 'maya@example.com', permissions: {} };

function HistoryControls() {
  const navigate = useNavigate();
  return <button onClick={() => navigate(-1)}>Go back</button>;
}

it('loads startup data once in StrictMode and reuses the cluster catalog during navigation', async () => {
  vi.mocked(getCurrentUser).mockResolvedValue(user);
  vi.mocked(getJson)
    .mockClear()
    .mockImplementation(async (url) => {
      if (url === '/secret/issues.json') return issueStatus;
      if (url === '/secret/vaultcatalog.json') return catalogFixture;
      return clusterCatalog;
    });
  renderApp(
    <>
      <App />
      <HistoryControls />
    </>,
    { route: '/vault', reactStrictMode: true },
  );
  const interaction = userEvent.setup();

  const clusterDescription = 'Highest unresolved issue severity: MEDIUM';
  const vaultDescription = 'Highest unresolved issue severity: HIGH';
  const clusterLinks = await screen.findAllByRole('link', {
    name: 'Cluster View',
    description: clusterDescription,
  });
  const vaultLinks = screen.getAllByRole('link', {
    name: 'Vault View',
    description: vaultDescription,
  });
  expect(clusterLinks).toHaveLength(2);
  expect(vaultLinks).toHaveLength(2);
  for (const link of clusterLinks) {
    expect(link.parentElement).toHaveStyle('--indicator-color: var(--mantine-color-orange-filled)');
    expect(link.parentElement?.querySelector('.mantine-Indicator-indicator')).toBeInTheDocument();
  }
  for (const link of vaultLinks) {
    expect(link.parentElement).toHaveStyle('--indicator-color: var(--mantine-color-red-filled)');
    expect(link.parentElement?.querySelector('.mantine-Indicator-indicator')).toBeInTheDocument();
  }
  expect(getJson).toHaveBeenCalledTimes(2);
  expect(getJson).toHaveBeenCalledWith('/secret/issues.json');
  expect(getJson).toHaveBeenCalledWith('/secret/vaultcatalog.json');
  expect(getCurrentUser).toHaveBeenCalledOnce();

  await interaction.click(
    within(screen.getByRole('banner')).getByRole('link', { name: 'Cluster View' }),
  );
  const rootSummary = within(await screen.findByRole('region', { name: 'Cluster summary' }));
  expect(rootSummary.getByText('2 namespaces')).toBeInTheDocument();
  expect(rootSummary.getByText('2 secrets')).toBeInTheDocument();
  expect(rootSummary.getByText('1 medium')).toBeInTheDocument();

  await interaction.click(screen.getByRole('link', { name: 'Open elis-smktest' }));
  expect(
    within(screen.getByRole('region', { name: 'Namespace summary' })).getByText('1 secret'),
  ).toBeInTheDocument();
  screen.getByRole('link', { name: 'View secret test-secret' }).focus();
  await interaction.keyboard('{Enter}');
  expect(screen.getByText('MEDIUM')).toBeInTheDocument();
  expect(screen.getByText('Expired Certificate')).toBeInTheDocument();
  await interaction.click(screen.getByRole('button', { name: 'Cert3' }));
  const dialog = within(await screen.findByRole('dialog'));
  expect(dialog.getByText('CN=FINAL,C=US')).toBeInTheDocument();
  await interaction.click(dialog.getByRole('button', { name: 'Close certificate details' }));

  await interaction.click(screen.getByRole('button', { name: 'Go back' }));
  expect(screen.getByRole('link', { name: 'test-secret' })).toBeInTheDocument();
  await interaction.click(
    within(screen.getByRole('navigation', { name: 'Cluster path' })).getByRole('link', {
      name: 'Cluster View',
    }),
  );
  expect(screen.getByRole('table')).toHaveTextContent('shared-services');
  expect(
    screen.getAllByRole('link', { name: 'Cluster View', description: clusterDescription }),
  ).toHaveLength(2);
  expect(getJson).toHaveBeenCalledTimes(3);
  expect(getJson).toHaveBeenCalledWith('/secret/k8scatalog.json');
});

it('loads a direct link to a certificate-free secret and links back to its namespace', async () => {
  vi.mocked(getCurrentUser).mockResolvedValue(user);
  vi.mocked(getJson)
    .mockClear()
    .mockImplementation(async (url) =>
      url === '/secret/issues.json' ? { vaultIssues: 'LOW', clusterIssues: null } : clusterCatalog,
    );
  renderApp(<App />, { route: '/cluster?namespace=shared-services&secretId=124' });

  expect(await screen.findByRole('heading', { name: 'service-config' })).toBeInTheDocument();
  expect(screen.getByText('UNKNOWN')).toBeInTheDocument();
  expect(screen.getByText('No certificates are attached to this entry.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'shared-services' })).toHaveAttribute(
    'href',
    '/cluster?namespace=shared-services',
  );
  const vaultLinks = screen.getAllByRole('link', {
    name: 'Vault View',
    description: 'Highest unresolved issue severity: LOW',
  });
  expect(vaultLinks).toHaveLength(2);
  for (const link of vaultLinks) {
    expect(link.parentElement).toHaveStyle('--indicator-color: var(--mantine-color-yellow-filled)');
    expect(link.parentElement?.querySelector('.mantine-Indicator-indicator')).toBeInTheDocument();
  }
  for (const link of screen.getAllByRole('link', { name: 'Cluster View' })) {
    expect(
      link.parentElement?.querySelector('.mantine-Indicator-indicator'),
    ).not.toBeInTheDocument();
  }
  expect(getJson).toHaveBeenCalledTimes(2);
  expect(getJson).toHaveBeenCalledWith('/secret/issues.json');
  expect(getJson).toHaveBeenCalledWith('/secret/k8scatalog.json');
});
