import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { applyUiScale, loadUiScale } from './utils/uiScale';

// Size the interface before the first paint so the app never opens at the wrong scale.
applyUiScale(loadUiScale());

createRoot(document.getElementById('root')!).render(<App />);
