import { useCallback, useEffect, useRef, useState } from 'react';
import { junctionApi, type JunctionState } from '../services/junctionApi';

/**
 * Polls the live Smart Junction engine. With autoStart the junction is
 * started the first time the AI service is reachable and found stopped.
 */
export function useJunction({ interval = 1000, autoStart = false } = {}) {
  const [state, setState] = useState<JunctionState | null>(null);
  const [error, setError] = useState('');
  const started = useRef(false);

  const refresh = useCallback(async () => {
    try {
      const s = await junctionApi.state();
      if (autoStart && !s.running && !started.current) {
        started.current = true;
        await junctionApi.start();
      }
      setState(s);
      setError('');
    } catch {
      setError('AI service offline');
    }
  }, [autoStart]);

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, interval);
    return () => clearInterval(id);
  }, [refresh, interval]);

  const markManual = () => {
    started.current = true;
  };

  return { state, error, refresh, markManual };
}

/** Polls any junction endpoint on an interval. */
export function usePoll<T>(fn: () => Promise<T>, interval = 3000) {
  const [data, setData] = useState<T | null>(null);
  const ref = useRef(fn);
  ref.current = fn;
  const refresh = useCallback(async () => {
    try {
      setData(await ref.current());
    } catch {
      /* keep last value */
    }
  }, []);
  useEffect(() => {
    refresh();
    const id = setInterval(refresh, interval);
    return () => clearInterval(id);
  }, [refresh, interval]);
  return { data, refresh };
}
