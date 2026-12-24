import '@fontsource/bagel-fat-one/latin.css';
import '@fontsource-variable/onest/index.css';
import './styles/base.css';
import './styles/screens.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router';
import { App } from './App.jsx';
import { createStore } from './data/createStore.js';

// Hash addresses are for hosts that can't send every path to index.html.
const Router = import.meta.env.VITE_ROUTER === 'hash' ? HashRouter : BrowserRouter;

createStore().then((store) => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <Router>
        <App store={store} />
      </Router>
    </StrictMode>,
  );
});
