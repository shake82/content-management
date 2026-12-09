import { Navigate, Route, Routes } from 'react-router-dom';
import { useRef, type ReactNode } from 'react';
import { getIssueStatus, type IssueStatus } from '../api/issueStatusApi';
import { AppLayout } from '../components/layout/AppLayout';
import { RouteErrorBoundary } from '../components/feedback/RouteErrorBoundary';
import { CertificateViewPage } from '../features/certificates/CertificateViewPage';
import { ClusterViewPage } from '../features/cluster/ClusterViewPage';
import { KeystoreDetailsPage } from '../features/vault/keystore-detail/KeystoreDetailsPage';
import { VaultViewPage } from '../features/vault/vault-view/VaultViewPage';
import { LocalCertViewerPage } from '../features/tools/localCertViewer/LocalCertViewerPage';
import { CertificateRequestGeneratorPage } from '../features/tools/certificateRequestGenerator/CertificateRequestGeneratorPage';
import { StagingCertificateDetailPage } from '../features/stagingCertificates/staging-detail/StagingCertificateDetailPage';
import { StagingCertificatesPage } from '../features/stagingCertificates/staging-list/StagingCertificatesPage';
import { CurrentUserProvider } from '../features/user/CurrentUserContext';
import { RequirePermission } from '../features/user/RequirePermission';
import { useApi } from '../hooks/useApi';
import { permissions } from './navigation';
import { routes } from './routes';

function protectedPage(permission: string, page: ReactNode) {
  return <RequirePermission permission={permission}>{page}</RequirePermission>;
}

function routePage(page: ReactNode) {
  return <RouteErrorBoundary>{page}</RouteErrorBoundary>;
}

function AppRoutes({ issueStatus }: { issueStatus?: IssueStatus }) {
  return (
    <Routes>
      <Route element={<AppLayout issueStatus={issueStatus} />}>
        <Route index element={<Navigate to={routes.vault} replace />} />
        <Route path={routes.vaultKeystore} element={routePage(<KeystoreDetailsPage />)} />
        <Route path={`${routes.vault}/*`} element={routePage(<VaultViewPage />)} />
        <Route path={routes.cluster} element={routePage(<ClusterViewPage />)} />
        <Route path={routes.certificates} element={routePage(<CertificateViewPage />)} />
        <Route
          path={routes.stagingCertificates}
          element={routePage(
            protectedPage(permissions.manageStagingCertificates, <StagingCertificatesPage />),
          )}
        />
        <Route
          path={`${routes.stagingCertificateDetail}/*`}
          element={routePage(
            protectedPage(permissions.manageStagingCertificates, <StagingCertificateDetailPage />),
          )}
        />
        <Route path={routes.toolsLocalCertViewer} element={routePage(<LocalCertViewerPage />)} />
        <Route
          path={routes.toolsCertificateRequestGenerator}
          element={routePage(<CertificateRequestGeneratorPage />)}
        />
        <Route path="*" element={<Navigate to={routes.vault} replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  const issueStatusRequest = useRef<Promise<IssueStatus> | null>(null);
  const { data: issueStatus } = useApi(() => {
    // Reuse the startup request when StrictMode reruns effects.
    issueStatusRequest.current ??= getIssueStatus();
    return issueStatusRequest.current;
  });

  return (
    <CurrentUserProvider>
      <AppRoutes issueStatus={issueStatus} />
    </CurrentUserProvider>
  );
}
