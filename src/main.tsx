import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Loading } from './components/ui';
import { MarketplaceProvider } from './context/MarketplaceContext';
import { ToastProvider } from './context/ToastContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <ToastProvider>
        <MarketplaceProvider fallback={<Loading />}>
          {/* Page changes apply at once, together with sign-out or an emptied cart. Otherwise a guard can redirect first. */}
          <BrowserRouter basename={import.meta.env.BASE_URL} useTransitions={false}>
            <App />
          </BrowserRouter>
        </MarketplaceProvider>
      </ToastProvider>
    </ErrorBoundary>
  </StrictMode>,
);
