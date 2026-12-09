export type ClusterLocation =
  | { kind: 'root' }
  | { kind: 'namespace'; namespace: string }
  | { kind: 'secret'; namespace: string; secretId: number }
  | { kind: 'invalid'; namespace?: string };

export function readClusterLocation(params: URLSearchParams): ClusterLocation {
  const [namespace, extraNamespace] = params.getAll('namespace');
  const [rawSecretId, extraSecretId] = params.getAll('secretId');

  if (namespace === undefined && rawSecretId === undefined) return { kind: 'root' };
  if (!namespace?.trim() || extraNamespace !== undefined) return { kind: 'invalid' };
  if (rawSecretId === undefined) return { kind: 'namespace', namespace };

  const secretId = Number(rawSecretId);
  if (
    extraSecretId !== undefined ||
    !/^-?\d+$/.test(rawSecretId) ||
    !Number.isSafeInteger(secretId)
  ) {
    return { kind: 'invalid', namespace };
  }

  return { kind: 'secret', namespace, secretId };
}
