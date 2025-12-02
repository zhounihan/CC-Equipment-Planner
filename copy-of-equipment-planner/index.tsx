import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import { ProjectProvider } from './contexts/ProjectContext';
import { EquipmentProvider } from './contexts/EquipmentContext';
import { UIProvider } from './contexts/UIContext';
import { GoogleCalendarProvider } from './contexts/GoogleCalendarContext';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <AuthProvider>
      <EquipmentProvider>
        <ProjectProvider>
          <UIProvider>
            <GoogleCalendarProvider>
              <App />
            </GoogleCalendarProvider>
          </UIProvider>
        </ProjectProvider>
      </EquipmentProvider>
    </AuthProvider>
  </React.StrictMode>
);