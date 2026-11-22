import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { applyUiScale, loadUiScale } from './utils/uiScale';
import { isDesktop } from './desktop/env';

// The desktop app has its own look; the class must be on <html> before the first paint.
if (isDesktop) document.documentElement.classList.add('desktop');

// Size the interface before the first paint so the app never opens at the wrong scale.
applyUiScale(loadUiScale());

createRoot(document.getElementById('root')!).render(<App />);
