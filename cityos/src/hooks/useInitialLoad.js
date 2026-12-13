import { useState, useEffect, useCallback } from 'react';

// Brief loading state for smooth skeleton UI on page mount & manual refresh
export const useInitialLoad = (delayMs = 450) => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);

  const triggerReload = useCallback(
    (onDone) => {
      setLoading(true);
      setTimeout(() => {
        if (onDone) onDone();
        setLoading(false);
      }, delayMs);
    },
    [delayMs]
  );

  return { loading, triggerReload };
};
