import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/render';
import { NavMenu } from './NavMenu';

const currentUser = {
  name: 'Taylor Morgan',
  email: 'taylor@example.com',
  permissions: {},
};

it('highlights the active route and exposes grouped tool destinations', async () => {
  renderApp(<NavMenu />, { route: '/tools/local-cert-viewer', currentUser });

  expect(screen.getByRole('button', { name: /Tools/ })).toHaveAttribute('data-variant', 'light');
  expect(screen.getByRole('link', { name: 'Certificate View' })).toHaveAttribute(
    'href',
    '/certificates',
  );
  expect(screen.queryByRole('link', { name: 'Reports' })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Settings' })).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /Tools/ }));
  expect(screen.getByText('Local Cert Viewer').closest('a')).toHaveAttribute(
    'href',
    '/tools/local-cert-viewer',
  );
  expect(screen.getByText('Local Cert Viewer').closest('a')).toHaveAttribute('data-active', 'true');
  expect(screen.getByText('Local Cert Viewer').closest('a')).toHaveAttribute(
    'aria-current',
    'page',
  );
  expect(screen.getByText('Certificate Request Generator').closest('a')).toHaveAttribute(
    'href',
    '/tools/certificate-request-generator',
  );
  expect(screen.queryByText('Import certificates')).not.toBeInTheDocument();
  expect(screen.queryByText('Audit history')).not.toBeInTheDocument();
});

it('places Cluster View after Vault View and highlights it at a secret URL', async () => {
  renderApp(<NavMenu />, { route: '/cluster?namespace=elis-smktest&secretId=123', currentUser });

  const vault = screen.getByRole('link', { name: 'Vault View' });
  const cluster = screen.getByRole('link', { name: 'Cluster View' });
  expect(screen.getAllByRole('link').slice(0, 2)).toEqual([vault, cluster]);
  expect(cluster).toHaveAttribute('href', '/cluster');
  expect(cluster).toHaveAttribute('data-variant', 'light');
  expect(screen.getByRole('link', { name: 'Certificate View' })).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: /Tools/ }));
  expect(screen.getByText('Local Cert Viewer')).toBeInTheDocument();
  expect(screen.getByText('Certificate Request Generator')).toBeInTheDocument();
});

it('provides the severity as a link description without opening a tooltip', async () => {
  const user = userEvent.setup();
  renderApp(<NavMenu issueStatus={{ vaultIssues: 'HIGH', clusterIssues: 'MEDIUM' }} />, {
    currentUser,
  });

  const cluster = screen.getByRole('link', { name: 'Cluster View' });
  expect(cluster).toHaveAccessibleDescription('Highest unresolved issue severity: MEDIUM');
  await user.hover(cluster);
  expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

  await user.tab();
  const vault = screen.getByRole('link', { name: 'Vault View' });
  expect(vault).toHaveFocus();
  expect(vault).toHaveAccessibleDescription('Highest unresolved issue severity: HIGH');
  expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
});
