import { Code, Modal, Table } from '@mantine/core';
import type { KeystoreCertificate } from './certificateTypes';
import { formatKeystoreDate, getExpiredDateStyle } from './keystoreDisplay';

interface CertificateDetailsModalProps {
  certificate: KeystoreCertificate | null;
  onClose: () => void;
}

export function CertificateDetailsModal({ certificate, onClose }: CertificateDetailsModalProps) {
  const showRevocationDate = Boolean(certificate?.revocationDate?.trim());

  return (
    <Modal
      opened={Boolean(certificate)}
      onClose={onClose}
      title="Certificate Detail"
      size="lg"
      closeButtonProps={{ 'aria-label': 'Close certificate details' }}
    >
      {certificate && (
        <Table verticalSpacing="sm" className="certificate-details-table">
          <Table.Tbody>
            <Table.Tr>
              <Table.Th>Subject</Table.Th>
              <Table.Td className="certificate-details-long-value">{certificate.subject}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Th>Issuer</Table.Th>
              <Table.Td className="certificate-details-long-value">{certificate.issuer}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Th>Serial Number</Table.Th>
              <Table.Td>
                <Code>{certificate.hexSerialNumber}</Code>
              </Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Th>Start Date</Table.Th>
              <Table.Td>{formatKeystoreDate(certificate.startDate)}</Table.Td>
            </Table.Tr>
            <Table.Tr>
              <Table.Th>End Date</Table.Th>
              <Table.Td style={getExpiredDateStyle(certificate.endDate)}>
                {formatKeystoreDate(certificate.endDate)}
              </Table.Td>
            </Table.Tr>
            {showRevocationDate && (
              <Table.Tr>
                <Table.Th>Revocation Date</Table.Th>
                <Table.Td style={getExpiredDateStyle(certificate.revocationDate)}>
                  {formatKeystoreDate(certificate.revocationDate)}
                </Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      )}
    </Modal>
  );
}
