import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import './design-polish.css'

createRoot(document.getElementById("root")!).render(<App />);

// The web app stays usable if service workers are blocked, but offline needs a successful first load.
if (import.meta.env.PROD && "serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  void navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {
    console.warn("Code Red: não foi possível preparar o uso offline.");
  });
}
