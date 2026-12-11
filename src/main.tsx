import { createRoot } from 'react-dom/client';
import './services/i18n';
import { initPWA } from './pwa/registerSW';
import App from './App.tsx';
import './index.css';

initPWA();

createRoot(document.getElementById('root')!).render(<App />);
