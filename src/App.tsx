import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import ChatPage from './pages/ChatPage';
import SchemesPage from './pages/SchemesPage';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* This route should be first to show the landing page at the root URL */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/schemes" element={<SchemesPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;