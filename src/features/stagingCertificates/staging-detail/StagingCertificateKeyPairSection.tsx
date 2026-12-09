import { KeystoreEntriesTable } from '../../../components/certificates/KeystoreEntriesTable';
import type { KeystoreKeyEntry } from '../../../components/certificates/certificateTypes';
import type { StagingCertificateKeyPair } from '../common/stagingCertificateTypes';

interface StagingCertificateKeyPairSectionProps {
  keyPair?: StagingCertificateKeyPair;
}

function normalizeEntries(entries: KeystoreKeyEntry[]) {
  return entries.map((entry) => ({
    ...entry,
    certificates: entry.certificates ?? [],
    issues: entry.issues ?? [],
    expirationDate: entry.expirationDate ?? null,
    lastModifiedDate: entry.lastModifiedDate ?? null,
  }));
}

export function StagingCertificateKeyPairSection({
  keyPair,
}: StagingCertificateKeyPairSectionProps) {
  if (!keyPair) return null;

  return (
    <KeystoreEntriesTable
      entries={normalizeEntries(keyPair.keyEntries ?? [])}
      title="Key pair entries"
      enableFilters={false}
      showHeader={false}
    />
  );
}
