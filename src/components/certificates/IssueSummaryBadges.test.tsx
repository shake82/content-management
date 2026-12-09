import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../../test/render';
import { IssueSummaryBadges } from './IssueSummaryBadges';

it('shows issue counts and reveals the breakdown on keyboard focus', async () => {
  const user = userEvent.setup();
  renderApp(
    <IssueSummaryBadges
      appearance="table"
      summary={{
        HIGH: { count: 3, issueCountsByType: { EXPIRED_CERTIFICATE: 2, REVOKED_CERTIFICATE: 1 } },
        LOW: { count: 1, issueCountsByType: { EXPIRING_SOON: 1 } },
      }}
    />,
  );

  expect(screen.getByText('1 low')).toBeInTheDocument();
  await user.tab();
  expect(document.activeElement).toHaveTextContent('3 high');
  expect(document.activeElement).toHaveAttribute('data-variant', 'dot');
  expect(document.activeElement).not.toHaveAttribute('data-size');
  const tooltip = await screen.findByRole('tooltip');
  expect(within(tooltip).getByText('HIGH: Expired Certificate (2)')).toBeInTheDocument();
  expect(within(tooltip).getByText('HIGH: Revoked Certificate')).toBeInTheDocument();
});
