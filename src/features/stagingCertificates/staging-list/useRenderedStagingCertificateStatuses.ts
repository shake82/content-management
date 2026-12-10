import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import {
  getStagingCertificateStatus,
  STAGING_CERTIFICATE_STATUS_CONCURRENCY,
} from '../../../api/stagingCertificateApi';
import type {
  StagingCertificateStatusByKey,
  StagingCertificateStatusLoadState,
} from '../common/stagingCertificateTypes';

export function useRenderedStagingCertificateStatuses(visibleKeys: string[]) {
  const [statuses, setStatuses] = useState<StagingCertificateStatusByKey>({});
  const [retryAttempt, setRetryAttempt] = useState(0);
  const statusesRef = useRef(statuses);
  const mountedRef = useRef(true);
  // Drive status loading by the contents of the rendered page.
  const visibleKeySignature = JSON.stringify(visibleKeys);

  const updateStatus = useCallback((key: string, status: StagingCertificateStatusLoadState) => {
    const next = { ...statusesRef.current, [key]: status };
    statusesRef.current = next;
    setStatuses(next);
  }, []);

  useEffect(() => {
    // React development mode can mount, clean up, and remount effects; reset before starting workers.
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadVisibleStatuses = useEffectEvent(() => {
    const keysToLoad = [...new Set(visibleKeys)].filter((key) => {
      const existing = statusesRef.current[key];
      return !existing || existing.status === 'idle';
    });

    if (keysToLoad.length === 0) return;

    // Shared by the worker functions below so only three status requests are active at a time.
    let nextIndex = 0;

    // Claim the keys before launching workers so effect replay sees them as loading.
    const next = { ...statusesRef.current };
    keysToLoad.forEach((key) => {
      next[key] = { status: 'loading' };
    });
    statusesRef.current = next;
    setStatuses(next);

    // Each worker publishes its own result immediately, then pulls another key from the queue.
    async function runNext(): Promise<void> {
      const key = keysToLoad[nextIndex];
      nextIndex += 1;
      if (!key) return;

      try {
        const status = await getStagingCertificateStatus(key);
        if (mountedRef.current) {
          updateStatus(key, { status: 'success', data: status });
        }
      } catch (reason: unknown) {
        if (mountedRef.current) {
          updateStatus(key, {
            status: 'error',
            error: reason instanceof Error ? reason : new Error('Unexpected API error'),
          });
        }
      }

      if (mountedRef.current) await runNext();
    }

    void Promise.all(
      Array.from(
        { length: Math.min(STAGING_CERTIFICATE_STATUS_CONCURRENCY, keysToLoad.length) },
        () => runNext(),
      ),
    );
  });

  useEffect(() => {
    loadVisibleStatuses();
  }, [retryAttempt, visibleKeySignature]);

  const retryStatus = useCallback(
    (key: string) => {
      if (statusesRef.current[key]?.status === 'loading') return;
      updateStatus(key, { status: 'idle' });
      setRetryAttempt((attempt) => attempt + 1);
    },
    [updateStatus],
  );

  return { statuses, retryStatus };
}
