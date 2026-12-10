import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { renderApp } from '../../test/render';
import { CatalogFilter } from './CatalogFilter';

it('reports and displays the current filter value', async () => {
  function Harness() {
    const [value, setValue] = useState('');
    return <CatalogFilter label="Filter folders and records" value={value} onChange={setValue} />;
  }
  renderApp(<Harness />);

  const input = screen.getByRole('textbox', { name: 'Filter folders and records' });
  fireEvent.change(input, { target: { value: 'platform' } });
  expect(input).toHaveValue('platform');

  await userEvent.click(screen.getByRole('button', { name: 'Clear filter' }));
  expect(input).toHaveValue('');
  expect(screen.queryByRole('button', { name: 'Clear filter' })).not.toBeInTheDocument();
});
