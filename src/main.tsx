import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { preloadRouteForPath } from './lib/routePrefetch';

async function bootstrap() {
  const rootEl = document.getElementById('root')!;
  const pathname = window.location.pathname;

  // Ensure the active route's lazy chunk is already loaded before hydration
  await preloadRouteForPath(pathname);

  if (rootEl.hasChildNodes() && !pathname.startsWith('/admin')) {
    hydrateRoot(rootEl, <App />);
  } else {
    createRoot(rootEl).render(<App />);
  }
}

void bootstrap();
