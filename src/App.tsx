import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ClientSelection from './components/ClientSelection';
import AgreementPage from './components/AgreementPage';
import AdminPage from './components/Admin';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <Routes>
          <Route path="/" element={<ClientSelection />} />
          <Route path="/agreement" element={<AgreementPage />} />
          <Route path="/adadadmin" element={<AdminPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;