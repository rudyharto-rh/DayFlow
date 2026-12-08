import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  registerSW({
    immediate: true,
    onOfflineReady() {
      window.dispatchEvent(new CustomEvent('dayflow:offline-ready'));
    },
    onNeedRefresh() {
      window.dispatchEvent(new CustomEvent('dayflow:update-ready'));
    },
    onRegisterError() {
      // Silently ignore in restricted preview iframes
    },
  });
}

createRoot(document.getElementById('root')!).render(<App />);
