import { createRoot } from 'react-dom/client';
import { App } from './studio/App';
// EMCD DS 2.0: tokens (Brand · Theme · Platform axes) and component CSS, read-only from this repo
import '../../../build/css/ds.css';
import '../../../packages/styles/components.css';
import './styles.css';

createRoot(document.getElementById('root')!).render(<App />);
