import { ActionIcon, Badge, Group, Loader, Tooltip } from '@mantine/core';
import {
  IconAlertTriangle,
  IconClock,
  IconKeyOff,
  IconRefresh,
  IconServerOff,
} from '@tabler/icons-react';
import { issueSeverityColors } from '../../../components/certificates/issueSummary';
import {
  formatStagingCertificateIssue,
  getStagingCertificateIndicatorModel,
} from './stagingCertificateStatus';
import type {
  StagingCertificateIndicatorModel,
  StagingCertificateStatusLoadState,
  StagingCertificateWorkflowIndicator,
} from './stagingCertificateTypes';

const workflowLabels: Record<StagingCertificateWorkflowIndicator, string> = {
  'missing-key-pair': 'Missing key pair',
  'missing-keystore': 'Missing keystore',
  'pending-cert-request': 'Pending certificate request',
};

const workflowColors: Record<StagingCertificateWorkflowIndicator, string> = {
  'missing-key-pair': 'red',
  'missing-keystore': 'orange',
  'pending-cert-request': 'blue',
};

function WorkflowIcon({ workflow }: { workflow: StagingCertificateWorkflowIndicator }) {
  if (workflow === 'missing-key-pair') return <IconKeyOff size={15} />;
  if (workflow === 'missing-keystore') return <IconServerOff size={15} />;
  return <IconClock size={15} />;
}

function severityLabel(severity: StagingCertificateIndicatorModel['validity']['severity']) {
  if (severity === 'none') return 'Valid';
  return `${severity[0]}${severity.slice(1).toLocaleLowerCase()} severity issues`;
}

export function StagingCertificateValidityIndicators({
  state,
  onRetry,
}: {
  state: StagingCertificateStatusLoadState | undefined;
  onRetry?: () => void;
}) {
  if (!state || state.status === 'idle' || state.status === 'loading') {
    return (
      <Group
        gap={6}
        wrap="wrap"
        aria-label="Status loading"
        className="staging-certificate-status-badges"
      >
        <Loader size="xs" />
        <Badge color="gray" variant="light" className="staging-certificate-status-badge">
          Loading
        </Badge>
      </Group>
    );
  }

  if (state.status === 'error') {
    return (
      <Group gap={6} wrap="wrap" className="staging-certificate-status-badges">
        <Tooltip label={state.error.message}>
          <Badge
            color="red"
            variant="light"
            leftSection={<IconAlertTriangle size={13} />}
            className="staging-certificate-status-badge"
          >
            Error
          </Badge>
        </Tooltip>
        {onRetry && (
          <Tooltip label="Retry status">
            <ActionIcon
              aria-label="Retry status"
              size="sm"
              variant="subtle"
              color="red"
              onClick={onRetry}
            >
              <IconRefresh size={15} />
            </ActionIcon>
          </Tooltip>
        )}
      </Group>
    );
  }

  const model = getStagingCertificateIndicatorModel(state.data);
  const { severity } = model.validity;
  const issueLabels = model.validity.issues.map(formatStagingCertificateIssue);
  const validityBadge = (
    <Badge
      color={severity === 'none' ? 'green' : issueSeverityColors[severity]}
      variant={severity === 'none' ? 'light' : 'dot'}
      tabIndex={issueLabels.length > 0 ? 0 : undefined}
      aria-label={severityLabel(severity)}
      className="staging-certificate-status-badge"
    >
      {severity === 'none' ? 'Valid' : severity}
    </Badge>
  );

  return (
    <Group gap={6} wrap="wrap" className="staging-certificate-status-badges">
      {issueLabels.length > 0 ? (
        <Tooltip label={issueLabels.join('\n')} multiline>
          {validityBadge}
        </Tooltip>
      ) : (
        validityBadge
      )}
      {model.workflow.map((workflow) => (
        <Tooltip label={workflowLabels[workflow]} key={workflow}>
          <Badge
            color={workflowColors[workflow]}
            variant="light"
            leftSection={<WorkflowIcon workflow={workflow} />}
            aria-label={workflowLabels[workflow]}
            className="staging-certificate-status-badge"
          >
            {workflowLabels[workflow]}
          </Badge>
        </Tooltip>
      ))}
    </Group>
  );
}
