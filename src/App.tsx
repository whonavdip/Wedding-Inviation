import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { InvitationProvider } from './store/useInvitationStore';
import { KankotriStudioPage } from './pages/KankotriStudioPage';
import { ReceptionPage } from './pages/ReceptionPage';
import { UpdateReceptionDetailsPage } from './pages/UpdateReceptionDetailsPage';

export const App: React.FC = () => {
  return (
    <InvitationProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ReceptionPage />} />
          <Route path="/reception" element={<Navigate to="/" replace />} />
          <Route path="/kankotri-studio" element={<KankotriStudioPage />} />
          <Route path="/update-reception-details" element={<UpdateReceptionDetailsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </InvitationProvider>
  );
};

export default App;
