import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import WorkerDetails from './pages/WorkerDetails';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="worker/:id" element={<WorkerDetails />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
