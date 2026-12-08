import { useState, useEffect, useCallback } from 'react';

export const useWakeLock = (initiallyEnabled = false) => {
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);
  const [isSupported, setIsSupported] = useState(false);
  const [isEnabled, setIsEnabled] = useState(initiallyEnabled);

  useEffect(() => {
    setIsSupported('wakeLock' in navigator);
  }, []);

  const requestWakeLock = useCallback(async () => {
    if (!isSupported || !isEnabled) return false;

    try {
      const lock = await navigator.wakeLock.request('screen');
      setWakeLock(lock);
      
      // Handle wake lock release (e.g., when tab becomes hidden)
      lock.addEventListener('release', () => {
        setWakeLock(null);
      });
      
      return true;
    } catch (err) {
      console.warn('Wake Lock request failed:', err);
      return false;
    }
  }, [isSupported, isEnabled]);

  const releaseWakeLock = useCallback(async () => {
    if (wakeLock) {
      try {
        await wakeLock.release();
        setWakeLock(null);
        return true;
      } catch (err) {
        console.warn('Wake Lock release failed:', err);
        return false;
      }
    }
    return true;
  }, [wakeLock]);

  const toggleWakeLock = useCallback(async (enable: boolean) => {
    setIsEnabled(enable);
    if (enable) {
      return await requestWakeLock();
    } else {
      return await releaseWakeLock();
    }
  }, [requestWakeLock, releaseWakeLock]);

  // Auto-reactivate when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && isEnabled && !wakeLock) {
        requestWakeLock();
      }
    };

    const handleFocus = () => {
      if (isEnabled && !wakeLock) {
        requestWakeLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isEnabled, wakeLock, requestWakeLock]);

  // Auto-request wake lock when enabled
  useEffect(() => {
    if (isEnabled && !wakeLock && isSupported) {
      requestWakeLock();
    }
  }, [isEnabled, wakeLock, isSupported, requestWakeLock]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (wakeLock) {
        wakeLock.release().catch(console.warn);
      }
    };
  }, [wakeLock]);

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