import { useState, useEffect, useCallback } from 'react';

export const useWakeLock = () => {
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    setIsSupported('wakeLock' in navigator);
  }, []);

  const requestWakeLock = useCallback(async () => {
    if (!isSupported) return false;

    try {
      const lock = await navigator.wakeLock.request('screen');
      setWakeLock(lock);
      return true;
    } catch (err) {
      console.warn('Wake Lock request failed:', err);
      return false;
    }
  }, [isSupported]);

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
    if (enable) {
      return await requestWakeLock();
    } else {
      return await releaseWakeLock();
    }
  }, [requestWakeLock, releaseWakeLock]);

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
    isActive: !!wakeLock,
    requestWakeLock,
    releaseWakeLock,
    toggleWakeLock,
  };
};