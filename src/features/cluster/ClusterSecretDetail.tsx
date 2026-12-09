import { Badge, Group, Stack, Text, Title } from '@mantine/core';
import { useState } from 'react';
import { CertificateDetailsModal } from '../../components/certificates/CertificateDetailsModal';
import { CertificateTree } from '../../components/certificates/CertificateTree';
import type {
  KeystoreCertificate,
  KeystoreKeyEntry,
} from '../../components/certificates/certificateTypes';
import { formatIssueType, issueSeverityColors } from '../../components/certificates/issueSummary';
import {
  formatKeystoreDate,
  getExpiredDateStyle,
} from '../../components/certificates/keystoreDisplay';
import type { ClusterSecret } from './clusterCatalogTypes';

export function ClusterSecretDetail({ secret }: { secret: ClusterSecret }) {
  const [selectedCertificate, setSelectedCertificate] = useState<KeystoreCertificate | null>(null);
  const { certificates, issues } = secret.certChainDetails;
  const entry: KeystoreKeyEntry = {
    alias: secret.name,
    entryType: secret.entryType,
    certificates,
    expirationDate: secret.expirationDate,
    issues,
    lastModifiedDate: null,
  };
  const metadata = [
    { label: 'Namespace', value: secret.namespace },
    { label: 'Secret ID', value: secret.id },
    { label: 'Secret type', value: secret.type },
    { label: 'Entry type', value: secret.entryType },
    {
      label: 'Expiration',
      value: formatKeystoreDate(secret.expirationDate),
      style: getExpiredDateStyle(secret.expirationDate),
    },
  ];

  return (
    <section aria-labelledby="cluster-secret-heading">
      <Stack gap="md" pb="sm">
        <Title id="cluster-secret-heading" order={2} size="h4">
          {secret.name}
        </Title>
        <Group component="dl" gap="xl" my={0}>
          {metadata.map(({ label, value, style }) => (
            <div key={label}>
              <Text component="dt" size="xs" fw={700} c="dimmed">
                {label}
              </Text>
              <Text component="dd" size="sm" m={0} style={style}>
                {value}
              </Text>
            </div>
          ))}
        </Group>
        <Stack gap={4}>
          <Title order={3} size="h5">
            Certificate issues
          </Title>
          {issues.length === 0 && (
            <Text size="sm" c="dimmed">
              No issues reported
            </Text>
          )}
          {issues.map(({ severity, type }, index) => (
            <Group key={`${severity}-${type}-${index}`} gap="xs">
              <Badge variant="light" color={issueSeverityColors[severity]}>
                {severity}
              </Badge>
              <Text size="sm">{formatIssueType(type)}</Text>
            </Group>
          ))}
        </Stack>
        <Stack gap="xs">
          <Title order={3} size="h5">
            Certificate chain
          </Title>
          <CertificateTree entry={entry} onSelect={setSelectedCertificate} />
        </Stack>
      </Stack>
      <CertificateDetailsModal
        certificate={selectedCertificate}
        onClose={() => setSelectedCertificate(null)}
      />
    </section>
  );
}
