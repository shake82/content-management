import { Anchor, Breadcrumbs, Text } from '@mantine/core';
import { Link } from 'react-router-dom';
import { clusterNamespaceRoute, routes } from '../../app/routes';

interface ClusterBreadcrumbsProps {
  namespace?: string;
  secretName?: string;
}

export function ClusterBreadcrumbs({ namespace, secretName }: ClusterBreadcrumbsProps) {
  return (
    <Breadcrumbs component="nav" separator="/" aria-label="Cluster path">
      {namespace !== undefined && (
        <Anchor component={Link} to={routes.cluster}>
          Cluster View
        </Anchor>
      )}
      {namespace !== undefined && secretName !== undefined && (
        <Anchor component={Link} to={clusterNamespaceRoute(namespace)}>
          {namespace}
        </Anchor>
      )}
      <Text component="span" fw={600} aria-current="page">
        {secretName ?? namespace ?? 'Cluster View'}
      </Text>
    </Breadcrumbs>
  );
}
