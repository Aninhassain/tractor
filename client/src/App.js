import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Components
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Pages
import Dashboard from './pages/Dashboard';
import TractorList from './pages/TractorList';
import TractorForm from './pages/TractorForm';
import TractorDetail from './pages/TractorDetail';
import UsageLogs from './pages/UsageLogs';
import UsageForm from './pages/UsageForm';
import Alerts from './pages/Alerts';
import HealthCheck from './pages/HealthCheck';

// Services
import { healthApi } from './services/api';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [alertCount, setAlertCount] = useState(0);

  // Fetch alert count on mount
  useEffect(() => {
    const fetchAlertCount = async () => {
      try {
        const response = await healthApi.getAlerts();
        setAlertCount(response.data.alertCount || 0);
      } catch (error) {
        console.error('Failed to fetch alerts:', error);
      }
    };

    fetchAlertCount();
    // Refresh alert count every 5 minutes
    const interval = setInterval(fetchAlertCount, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        {/* Sidebar */}
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        {/* Main Content */}
        <div className="lg:ml-64">
          {/* Header */}
          <Header
            onMenuClick={() => setSidebarOpen(true)}
            alertCount={alertCount}
          />

          {/* Page Content */}
          <main className="p-4 lg:p-6">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/tractors" element={<TractorList />} />
              <Route path="/tractors/add" element={<TractorForm />} />
              <Route path="/tractors/edit/:id" element={<TractorForm />} />
              <Route path="/tractors/:id" element={<TractorDetail />} />
              <Route path="/usage" element={<UsageLogs />} />
              <Route path="/usage/add" element={<UsageForm />} />
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/health-check" element={<HealthCheck />} />
            </Routes>
          </main>
        </div>

        {/* Toast Notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#333',
              color: '#fff',
            },
            success: {
              style: {
                background: '#10b981',
              },
            },
            error: {
              style: {
                background: '#ef4444',
              },
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;
