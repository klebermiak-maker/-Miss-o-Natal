import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {ErrorBoundary} from './components/ErrorBoundary.tsx';
import './index.css';

// Tier 1 Demo Key Quota Defense: detect Google Maps Platform auth/quota failures at boot
if (typeof window !== 'undefined') {
  const dispatchGmpQuota = () => {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  };

  (window as Window & { gm_authFailure?: () => void }).gm_authFailure = () => {
    dispatchGmpQuota();
  };

  const originalConsoleError = console.error.bind(console);
  console.error = (...args: unknown[]) => {
    try {
      const text = args.map((a) => (typeof a === 'string' ? a : String(a ?? ''))).join(' ');
      if (/OverQuotaMapError|QuotaExceededError|OVER_QUERY_LIMIT|RESOURCE_EXHAUSTED/i.test(text)) {
        dispatchGmpQuota();
      }
    } catch {
      // Ignore inspection errors
    }
    originalConsoleError(...args);
  };
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
