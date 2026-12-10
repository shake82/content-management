import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type DependencyList,
} from 'react';
import type { ApiState } from '../api/apiState';

export function useApi<T>(
  request: () => Promise<T>,
  dependencies: DependencyList = [],
): ApiState<T> {
  const runRequest = useEffectEvent(request);
  const lastRequest = useRef<{ inputs: DependencyList; promise: Promise<T> } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<Omit<ApiState<T>, 'refetch'>>({ status: 'idle' });

  useEffect(() => {
    let active = true;
    setState((previous) => ({ ...previous, status: 'loading', error: undefined }));

    const inputs = [attempt, ...dependencies];
    const previous = lastRequest.current;
    // StrictMode replays effects with the same inputs. New inputs or a retry start a new request.
    const sameInputs =
      previous &&
      previous.inputs.length === inputs.length &&
      inputs.every((input, index) => Object.is(input, previous.inputs[index]));
    const current = sameInputs ? previous : { inputs, promise: runRequest() };
    lastRequest.current = current;

    current.promise
      .then((data) => {
        if (active) setState({ status: 'success', data });
      })
      .catch((reason: unknown) => {
        if (active) {
          const error = reason instanceof Error ? reason : new Error('Unexpected API error');
          setState({ status: 'error', error });
        }
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- The caller supplies the values that trigger a fresh request.
  }, [attempt, ...dependencies]);

  const refetch = useCallback(() => setAttempt((value) => value + 1), []);
  return { ...state, refetch };
}
