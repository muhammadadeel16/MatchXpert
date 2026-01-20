import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import { APIProvider } from './contextAPI';
import { ProfileProvider } from './context/ProfileContext';

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <BrowserRouter>
      <APIProvider>
        <ProfileProvider>
          <App />
        </ProfileProvider>
      </APIProvider>
    </BrowserRouter>
  </React.StrictMode>
);
