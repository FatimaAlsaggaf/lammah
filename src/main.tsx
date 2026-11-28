import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSaudiFontAssets } from './utils/saudiFontLoader';

registerSaudiFontAssets();

createRoot(document.getElementById('root')!).render(<App />);
