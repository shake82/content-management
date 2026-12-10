import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { clusterCatalogFixture } from '../../test/fixtures';
import { renderApp } from '../../test/render';
import { ClusterViewPage } from './ClusterViewPage';
import { useClusterCatalog } from './useClusterCatalog';

vi.mock('./useClusterCatalog', () => ({ useClusterCatalog: vi.fn() }));

it('shows the request error and lets the user retry', async () => {
  const refetch = vi.fn();
  vi.mocked(useClusterCatalog).mockReturnValue({
    status: 'error',
    error: new Error('Cluster unavailable'),
    refetch,
  });
  renderApp(<ClusterViewPage />, { route: '/cluster' });

  expect(screen.getByRole('heading', { name: 'Cluster View' })).toBeInTheDocument();
  expect(screen.getByRole('alert')).toHaveTextContent('Cluster unavailable');
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

  expect(refetch).toHaveBeenCalledOnce();
});

it('shows a loading status while fetching the catalog', () => {
  vi.mocked(useClusterCatalog).mockReturnValue({ status: 'loading', refetch: vi.fn() });
  renderApp(<ClusterViewPage />, { route: '/cluster' });

  expect(screen.getByRole('status')).toHaveTextContent('Loading cluster catalog');
});

it('shows zero totals and a message when the catalog is empty', () => {
  vi.mocked(useClusterCatalog).mockReturnValue({ status: 'success', data: [], refetch: vi.fn() });
  renderApp(<ClusterViewPage />, { route: '/cluster' });

  expect(screen.getByText('The cluster catalog is empty.')).toBeInTheDocument();
  const summary = within(screen.getByRole('region', { name: 'Cluster summary' }));
  expect(summary.getByText('0 namespaces')).toBeInTheDocument();
  expect(summary.getByText('0 secrets')).toBeInTheDocument();
});

it('returns to the closest namespace when a secret link is missing', async () => {
  vi.mocked(useClusterCatalog).mockReturnValue({
    status: 'success',
    data: clusterCatalogFixture,
    refetch: vi.fn(),
  });
  renderApp(<ClusterViewPage />, { route: '/cluster?namespace=elis-smktest&secretId=999' });

  expect(screen.getByText('This secret was not found in the namespace.')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('link', { name: 'Back to elis-smktest' }));

  expect(screen.getByRole('link', { name: 'test-secret' })).toHaveAttribute(
    'href',
    '/cluster?namespace=elis-smktest&secretId=123',
  );
});

it('filters each catalog level and clears the query when navigating between levels', async () => {
  const tls = clusterCatalogFixture[0]!;
  const config = {
    ...tls,
    id: 124,
    name: 'service-config',
    type: 'Opaque',
    entryType: 'UNKNOWN',
    expirationDate: null,
    certChainDetails: { certificates: [], issues: [] },
  };
  vi.mocked(useClusterCatalog).mockReturnValue({
    status: 'success',
    data: [tls, config, { ...config, id: 125, namespace: 'shared-services' }],
    refetch: vi.fn(),
  });
  renderApp(<ClusterViewPage />, { route: '/cluster' });
  const user = userEvent.setup();

  fireEvent.change(screen.getByRole('textbox', { name: 'Filter namespaces' }), {
    target: { value: '  HIGH  ' },
  });
  expect(screen.getByText('1 visible')).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'shared-services' })).not.toBeInTheDocument();
  expect(
    within(screen.getByRole('region', { name: 'Cluster summary' })).getByText('2 namespaces'),
  ).toBeInTheDocument();

  await user.click(screen.getByRole('link', { name: 'elis-smktest' }));
  const secretFilter = screen.getByRole('textbox', { name: 'Filter secrets' });
  expect(secretFilter).toHaveValue('');
  expect(screen.getByText('2 visible')).toBeInTheDocument();

  fireEvent.change(secretFilter, { target: { value: 'UNKNOWN' } });
  expect(screen.getByRole('link', { name: 'service-config' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'test-secret' })).not.toBeInTheDocument();
  expect(
    within(screen.getByRole('region', { name: 'Namespace summary' })).getByText('2 secrets'),
  ).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Clear filter' }));
  expect(screen.getByText('2 visible')).toBeInTheDocument();
  fireEvent.change(secretFilter, { target: { value: 'missing' } });
  expect(screen.getByText('No results match “missing”.')).toBeInTheDocument();

  await user.click(
    within(screen.getByRole('navigation', { name: 'Cluster path' })).getByRole('link', {
      name: 'Cluster View',
    }),
  );
  expect(screen.getByRole('textbox', { name: 'Filter namespaces' })).toHaveValue('');
  expect(screen.getByRole('link', { name: 'shared-services' })).toBeInTheDocument();
});
