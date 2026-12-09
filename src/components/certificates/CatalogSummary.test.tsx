import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/render';
import { CatalogSummary } from './CatalogSummary';

it('renders totals and entry types from props and reveals issue details on hover', async () => {
  renderApp(
    <CatalogSummary
      label="Inventory summary"
      totals={[
        { count: 1, label: 'namespaces', singularLabel: 'namespace' },
        { count: 3, label: 'secrets', singularLabel: 'secret' },
        { count: 4, label: 'stores' },
      ]}
      entryTypeCounts={{ UNKNOWN: 1, KEY_PAIR: 2 }}
      issueSummaryBySeverity={{ HIGH: { count: 2, issueCountsByType: { EXPIRED_CERTIFICATE: 2 } } }}
    />,
  );

  const summary = within(screen.getByRole('region', { name: 'Inventory summary' }));
  expect(summary.getByText('1 namespace')).toBeInTheDocument();
  expect(summary.getByText('3 secrets')).toBeInTheDocument();
  expect(summary.getByText('4 stores')).toBeInTheDocument();
  expect(
    summary.getAllByText(/^(2 key pair|1 unknown)$/).map((badge) => badge.textContent),
  ).toEqual(['2 key pair', '1 unknown']);
  expect(summary.getByText('2 high').closest('[data-variant]')).toHaveAttribute(
    'data-variant',
    'light',
  );
  await userEvent.hover(summary.getByText('2 high'));
  expect(await screen.findByText('HIGH: Expired Certificate (2)')).toBeInTheDocument();
});
