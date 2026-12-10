import { act, renderHook, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { useApi } from './useApi';

function deferredResponse() {
  let resolve!: (data: string) => void;
  const promise = new Promise<string>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

it('starts a fresh request when its dependencies change and ignores the previous response', async () => {
  const first = deferredResponse();
  const second = deferredResponse();
  const request = vi
    .fn<(page: number) => Promise<string>>()
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(second.promise);
  const { result, rerender } = renderHook(({ page }) => useApi(() => request(page), [page]), {
    initialProps: { page: 1 },
    reactStrictMode: true,
  });

  await waitFor(() => expect(request).toHaveBeenCalledExactlyOnceWith(1));
  rerender({ page: 2 });
  await waitFor(() => expect(request.mock.calls).toEqual([[1], [2]]));

  await act(async () => second.resolve('second page'));
  await act(async () => first.resolve('first page'));

  expect(result.current).toMatchObject({ status: 'success', data: 'second page' });
});
