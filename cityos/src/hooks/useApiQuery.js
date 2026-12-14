import { useState, useEffect, useCallback } from 'react';

// Generic async query hook for Mock API calls (handles loading, error, refetch, and unmount safety)
export const useApiQuery = (fetcher) => {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetcher();
        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to fetch data from API.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [fetcher]);

  const refetch = useCallback(async (customFetcher) => {
    setLoading(true);
    setError(null);
    try {
      const fn = typeof customFetcher === 'function' ? customFetcher : fetcher;
      const result = await fn();
      setData(result);
    } catch (err) {
      setError(err.message || 'Failed to refresh data.');
    } finally {
      setLoading(false);
    }
  }, [fetcher]);

  return { data, setData, loading, error, refetch };
};
