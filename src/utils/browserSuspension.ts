// Record only a freeze explicitly signalled by the browser, not a hidden tab.
export function observeBrowserSuspension(
  doc: Pick<Document, 'addEventListener' | 'removeEventListener'>,
  win: Pick<Window, 'addEventListener' | 'removeEventListener'>,
  isSessionRunning: () => boolean,
  record: (start: number, end: number) => void,
  now: () => number = Date.now,
  onFreeze?: () => void,
) {
  let since: number | null = null;
  const freeze = () => {
    if (since === null && isSessionRunning()) {
      since = now();
      onFreeze?.();
    }
  };
  const resume = () => {
    if (since === null) return;
    const start = since;
    since = null;
    const end = now();
    if (isSessionRunning() && end >= start) record(start, end);
  };
  const hide = (event: PageTransitionEvent) => { if (event.persisted) freeze(); };
  const show = (event: PageTransitionEvent) => { if (event.persisted) resume(); };
  doc.addEventListener('freeze', freeze);
  doc.addEventListener('resume', resume);
  win.addEventListener('pagehide', hide);
  win.addEventListener('pageshow', show);
  return () => {
    doc.removeEventListener('freeze', freeze);
    doc.removeEventListener('resume', resume);
    win.removeEventListener('pagehide', hide);
    win.removeEventListener('pageshow', show);
  };
}
