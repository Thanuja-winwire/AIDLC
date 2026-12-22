import { DependencyList, useCallback, useEffect, useRef, useState } from 'react';

interface AsyncState<T> {
  data?: T;
  error?: unknown;
  loading: boolean;
}

/**
 * Loads data when `deps` change. `reload` fetches again while the current data stays on screen.
 * Responses that arrive after a newer request has started are ignored.
 */
export function useAsync<T>(load: () => Promise<T>, deps: DependencyList = []) {
  const [state, setState] = useState<AsyncState<T>>({ loading: true });
  const [version, setVersion] = useState(0);
  const loadedVersion = useRef(0);

  useEffect(() => {
    let active = true;
    const isReload = loadedVersion.current !== version;
    loadedVersion.current = version;
    setState((current) => (isReload && current.data !== undefined ? current : { loading: true }));
    load().then(
      (data) => active && setState({ data, loading: false }),
      (error: unknown) => active && setState({ error, loading: false }),
    );
    return () => {
      active = false;
    };
    // `load` is recreated on every render, so the caller's deps decide when to run again.
  }, [...deps, version]);

  const reload = useCallback(() => setVersion((value) => value + 1), []);
  const setData = useCallback((data: T) => setState({ data, loading: false }), []);

  return { ...state, reload, setData };
}
