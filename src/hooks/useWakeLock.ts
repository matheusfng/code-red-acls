import { useState, useEffect, useCallback, useRef } from 'react';

export const useWakeLock = (initiallyEnabled = false) => {
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);
  const [isSupported] = useState(() => typeof navigator !== 'undefined' && 'wakeLock' in navigator);
  const [isEnabled, setIsEnabled] = useState(initiallyEnabled);
  const enabledRef = useRef(initiallyEnabled);
  const mountRef = useRef<symbol | null>(null);
  const currentLock = useRef<WakeLockSentinel | null>(null);
  const pendingRequest = useRef<{ mount: symbol; result: Promise<boolean> } | null>(null);

  const clearWakeLock = useCallback((lock: WakeLockSentinel) => {
    if (currentLock.current !== lock) return;
    currentLock.current = null;
    if (mountRef.current) setWakeLock(null);
  }, []);

  const requestWakeLock = useCallback(async (): Promise<boolean> => {
    const mount = mountRef.current;
    if (!mount || !isSupported || !enabledRef.current || document.hidden) {
      return false;
    }
    if (currentLock.current && !currentLock.current.released) return true;

    const pending = pendingRequest.current;
    if (pending) {
      if (pending.mount === mount) return pending.result;
      // After an effect restart, wait for the previous mount's request to finish.
      await pending.result;
      if (mountRef.current !== mount) return false;
      return requestWakeLock();
    }

    const request = (async () => {
      try {
        const lock = await navigator.wakeLock.request('screen');
        if (mountRef.current !== mount || !enabledRef.current) {
          await lock.release();
          return false;
        }
        if (lock.released) return false;

        currentLock.current = lock;
        lock.addEventListener('release', () => clearWakeLock(lock), { once: true });
        setWakeLock(lock);
        return true;
      } catch (err) {
        console.warn('Wake Lock request failed:', err);
        return false;
      }
    })().finally(() => {
      pendingRequest.current = null;
    });

    pendingRequest.current = { mount, result: request };
    return request;
  }, [isSupported, clearWakeLock]);

  const releaseWakeLock = useCallback(async () => {
    const lock = currentLock.current;
    if (!lock) return true;

    try {
      await lock.release();
      clearWakeLock(lock);
      return true;
    } catch (err) {
      console.warn('Wake Lock release failed:', err);
      return false;
    }
  }, [clearWakeLock]);

  const toggleWakeLock = useCallback((enable: boolean) => {
    enabledRef.current = enable;
    setIsEnabled(enable);
    return enable ? requestWakeLock() : releaseWakeLock();
  }, [requestWakeLock, releaseWakeLock]);

  useEffect(() => {
    mountRef.current = Symbol();
    const reacquireWakeLock = () => {
      void requestWakeLock();
    };

    document.addEventListener('visibilitychange', reacquireWakeLock);
    window.addEventListener('focus', reacquireWakeLock);

    return () => {
      mountRef.current = null;
      document.removeEventListener('visibilitychange', reacquireWakeLock);
      window.removeEventListener('focus', reacquireWakeLock);
      void releaseWakeLock();
    };
  }, [requestWakeLock, releaseWakeLock]);

  // Auto-request wake lock when enabled
  useEffect(() => {
    if (isEnabled && !wakeLock) void requestWakeLock();
  }, [isEnabled, wakeLock, requestWakeLock]);

  return {
    wakeLock,
    isSupported,
    isEnabled,
    isActive: !!wakeLock,
    requestWakeLock,
    releaseWakeLock,
    toggleWakeLock,
  };
};
