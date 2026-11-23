import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { applyUiScale, loadUiScale } from './utils/uiScale';
import { isDesktop } from './desktop/env';

// Theme classes must be on <html> before the first paint: the shared Writree palette everywhere,
// plus the desktop-only layer inside the desktop app.
document.documentElement.classList.add('writree');
if (isDesktop) document.documentElement.classList.add('desktop');

// Size the interface before the first paint so the app never opens at the wrong scale.
applyUiScale(loadUiScale());

createRoot(document.getElementById('root')!).render(<App />);
