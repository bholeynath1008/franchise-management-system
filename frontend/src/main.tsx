import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';
import App from './App';
import { store } from './app/store';
import './i18n';
import './index.css';

// Apply saved theme
const savedTheme = localStorage.getItem('ff_theme') || 'dark';
document.documentElement.classList.toggle('light', savedTheme === 'light');
document.documentElement.classList.toggle('dark', savedTheme === 'dark');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster
          position="bottom-right"
          toastOptions={{
            classNames: {
              toast: 'bg-card border border-border text-foreground',
              description: 'text-muted-foreground',
            },
          }}
        />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
