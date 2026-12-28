import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/fonts.css';
import './styles/base-and-pages.css';
import './styles/responsive-layout.css';
import './styles/chat-and-motion.css';
import './styles/studio-workspace.css';
import './styles/editorial-refinements.css';
import './styles/foundation.css';
import { App } from './App.jsx';
import './styles/studio.css';
import './styles/showcase.css';
import './styles/album.css';
import './styles/desk.css';
import './styles/roles.css';
import './styles/studio-motion.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
