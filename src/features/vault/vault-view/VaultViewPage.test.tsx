import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router-dom';
import { vi } from 'vitest';
import { catalogFixture } from '../../../test/fixtures';
import { renderApp } from '../../../test/render';
import { useVaultCatalog } from './useVaultCatalog';
import { VaultViewPage } from './VaultViewPage';

vi.mock('./useVaultCatalog', () => ({ useVaultCatalog: vi.fn() }));

function LocationProbe() {
  return <output aria-label="Current URL">{useLocation().pathname}</output>;
}

function renderVault(route: string, data = catalogFixture) {
  vi.mocked(useVaultCatalog).mockReturnValue({ status: 'success', data, refetch: vi.fn() });
  renderApp(
    <Routes>
      <Route
        path="/vault/*"
        element={
          <>
            <VaultViewPage />
            <LocationProbe />
          </>
        }
      />
    </Routes>,
    { route },
  );
}

it('loads its folder from the URL and keeps breadcrumb navigation in sync', async () => {
  renderVault('/vault/engine-b/apps/dev/search', [catalogFixture[1]]);

  expect(screen.getByRole('heading', { name: 'Vault View' })).toBeInTheDocument();
  expect(screen.getByLabelText('Current URL').textContent).toBe('/vault/engine-b/apps/dev/search');
  expect(screen.getByRole('link', { name: 'search' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('region', { name: 'Current folder summary' })).toHaveTextContent(
    '1 stores',
  );
  expect(screen.queryByRole('heading', { name: 'Folders' })).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Key store records' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'View keystore #2' })).toHaveAttribute(
    'href',
    '/vault/keystore?engine=engine-b&path=apps%2Fdev%2Fsearch&prop=truststore',
  );
  await userEvent.click(screen.getByRole('link', { name: 'dev' }));
  expect(screen.getByLabelText('Current URL').textContent).toBe('/vault/engine-b/apps/dev');
  expect(screen.getByRole('button', { name: 'search' })).toBeInTheDocument();

  await userEvent.click(screen.getByRole('link', { name: 'Vault' }));
  expect(screen.getByLabelText('Current URL').textContent).toBe('/vault');
  expect(screen.getByRole('button', { name: 'engine-b' })).toBeInTheDocument();
});

it('opens the sole root folder once and lets the Vault breadcrumb return to the root', async () => {
  renderVault('/vault', [catalogFixture[0]]);

  expect(screen.getByLabelText('Current URL').textContent).toBe('/vault/engine-a');

  await userEvent.click(screen.getByRole('button', { name: 'apps' }));
  expect(screen.getByLabelText('Current URL').textContent).toBe(
    '/vault/engine-a/apps/prod/payments',
  );
  expect(screen.getByRole('link', { name: 'View keystore #1' })).toBeInTheDocument();

  await userEvent.click(screen.getByRole('link', { name: 'Vault' }));
  expect(screen.getByLabelText('Current URL').textContent).toBe('/vault');
  expect(screen.getByRole('link', { name: 'Vault' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('button', { name: 'engine-a' })).toBeInTheDocument();
});

it('stops at the first branch when opening a folder', async () => {
  const store = catalogFixture[0];
  renderVault('/vault/engine-a', [
    store,
    { ...store, catalogId: 2, path: 'apps/prod/identity/primary' },
  ]);

  await userEvent.click(screen.getByRole('button', { name: 'Open apps' }));
  expect(screen.getByLabelText('Current URL').textContent).toBe('/vault/engine-a/apps/prod');
  expect(screen.getByRole('button', { name: 'identity' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'payments' })).toBeInTheDocument();
});

it('stops at a folder containing both a keystore record and a subfolder', async () => {
  const store = catalogFixture[0];
  renderVault('/vault/engine-a', [store, { ...store, catalogId: 2, path: 'apps/prod' }]);

  await userEvent.click(screen.getByRole('button', { name: 'apps' }));
  expect(screen.getByLabelText('Current URL').textContent).toBe('/vault/engine-a/apps/prod');
  expect(screen.getByRole('link', { name: 'View keystore #2' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'payments' })).toBeInTheDocument();
});

it('stays at the root when it has no folders', () => {
  renderVault('/vault', []);

  expect(screen.getByLabelText('Current URL').textContent).toBe('/vault');
  expect(screen.queryByRole('heading', { name: 'Folders' })).not.toBeInTheDocument();
});
