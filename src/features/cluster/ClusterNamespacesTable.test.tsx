import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/render';
import { ClusterNamespacesTable } from './ClusterNamespacesTable';

it('shows namespace totals and links to its secrets from the name and trailing action', async () => {
  renderApp(
    <ClusterNamespacesTable
      namespaces={[
        {
          name: 'elis-smktest',
          summary: {
            secretCount: 3,
            entryTypeCounts: { KEY_PAIR: 2, UNKNOWN: 1 },
            issueSummaryBySeverity: {
              HIGH: { count: 1, issueCountsByType: { EXPIRED_CERTIFICATE: 1 } },
            },
          },
          secrets: [],
        },
      ]}
    />,
  );

  const namespaceRow = within(screen.getByRole('row', { name: /elis-smktest/ }));
  expect(namespaceRow.getByRole('link', { name: 'elis-smktest' })).toHaveAttribute(
    'href',
    '/cluster?namespace=elis-smktest',
  );
  expect(namespaceRow.getByRole('cell', { name: '3' })).toBeInTheDocument();
  expect(namespaceRow.getByText('2 key pair')).toBeInTheDocument();
  expect(namespaceRow.getByText('1 unknown')).toBeInTheDocument();
  expect(namespaceRow.getByText('1 high').closest('[data-variant]')).toHaveAttribute(
    'data-variant',
    'dot',
  );
  expect(screen.getAllByRole('columnheader').at(-1)).toHaveAccessibleName('Actions');
  const action = within(namespaceRow.getAllByRole('cell').at(-1)!).getByRole('link', {
    name: 'Open elis-smktest',
  });
  expect(action).toHaveAttribute('href', '/cluster?namespace=elis-smktest');
  await userEvent.hover(action);
  expect(await screen.findByRole('tooltip')).toHaveTextContent('Open elis-smktest');
});
