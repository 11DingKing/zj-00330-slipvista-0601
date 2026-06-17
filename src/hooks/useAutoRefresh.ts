import { useEffect, useRef } from 'react';

export const useAutoRefresh = (
  callback: () => void,
  interval: number = 5000,
  enabled: boolean = true
) => {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;

    const timer = setInterval(() => {
      callbackRef.current();
    }, interval);

    return () => clearInterval(timer);
  }, [interval, enabled]);
};
