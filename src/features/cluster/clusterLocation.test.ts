import { clusterNamespaceRoute, clusterSecretRoute, routes } from '../../app/routes';
import { readClusterLocation } from './clusterLocation';

it('encodes namespace names and resolves each cluster level', () => {
  const namespace = 'payments & billing';
  const rootUrl = new URL(routes.cluster, 'https://pho.example');
  const namespaceUrl = new URL(clusterNamespaceRoute(namespace), rootUrl);
  const secretUrl = new URL(clusterSecretRoute(namespace, 123), rootUrl);

  expect(namespaceUrl.search).toBe('?namespace=payments+%26+billing');
  expect(secretUrl.search).toBe('?namespace=payments+%26+billing&secretId=123');
  expect(readClusterLocation(rootUrl.searchParams)).toEqual({ kind: 'root' });
  expect(readClusterLocation(namespaceUrl.searchParams)).toEqual({ kind: 'namespace', namespace });
  expect(readClusterLocation(secretUrl.searchParams)).toEqual({
    kind: 'secret',
    namespace,
    secretId: 123,
  });
});

it('rejects missing or ambiguous namespaces and malformed secret IDs', () => {
  expect(readClusterLocation(new URLSearchParams('secretId=123'))).toEqual({ kind: 'invalid' });
  expect(readClusterLocation(new URLSearchParams('namespace=+'))).toEqual({ kind: 'invalid' });
  expect(readClusterLocation(new URLSearchParams('namespace=payments&namespace=sales'))).toEqual({
    kind: 'invalid',
  });
  expect(readClusterLocation(new URLSearchParams('namespace=payments&secretId=1e2'))).toEqual({
    kind: 'invalid',
    namespace: 'payments',
  });
  expect(
    readClusterLocation(new URLSearchParams('namespace=payments&secretId=9007199254740992')),
  ).toEqual({ kind: 'invalid', namespace: 'payments' });
  expect(
    readClusterLocation(new URLSearchParams('namespace=payments&secretId=1&secretId=2')),
  ).toEqual({ kind: 'invalid', namespace: 'payments' });
});
