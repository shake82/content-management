import { screen, within } from '@testing-library/react';
import { renderApp } from '../../test/render';
import { ClusterBreadcrumbs } from './ClusterBreadcrumbs';

it('links to ancestor levels and marks the selected secret as current', () => {
  renderApp(<ClusterBreadcrumbs namespace="elis-smktest" secretName="test-secret" />);

  const crumbs = within(screen.getByRole('navigation', { name: 'Cluster path' }));
  expect(crumbs.getByRole('link', { name: 'Cluster View' })).toHaveAttribute('href', '/cluster');
  expect(crumbs.getByRole('link', { name: 'elis-smktest' })).toHaveAttribute(
    'href',
    '/cluster?namespace=elis-smktest',
  );
  expect(crumbs.getByText('test-secret')).toHaveAttribute('aria-current', 'page');
  expect(crumbs.getAllByRole('link')).toHaveLength(2);
});
