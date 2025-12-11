import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/Layout/AppLayout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Visits from './pages/Visits';
import Medications from './pages/Medications';
import Allergies from './pages/Allergies';
import UserManagement from './pages/UserManagement';
import AuditLogs from './pages/AuditLogs';

// Ant Design theme configuration
const theme = {
  token: {
    colorPrimary: '#1890ff',
    borderRadius: 6,
    wireframe: false,
  },
  components: {
    Button: {
      borderRadius: 6,
    },
    Card: {
      borderRadius: 8,
    },
    Input: {
      borderRadius: 6,
    },
    Select: {
      borderRadius: 6,
    },
  },
};

// Layout wrapper for protected routes
const ProtectedLayout = ({ children, requiredRole }) => (
  <ProtectedRoute requiredRole={requiredRole}>
    <AppLayout>{children}</AppLayout>
  </ProtectedRoute>
);

function App() {
  return (
    <ConfigProvider theme={theme}>
      <AuthProvider>
        <Router>
          <div className="App">
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              
              {/* Protected routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedLayout>
                    <Dashboard />
                  </ProtectedLayout>
                }
              />
              
              <Route
                path="/patients"
                element={
                  <ProtectedLayout>
                    <Patients />
                  </ProtectedLayout>
                }
              />
              
              <Route
                path="/visits"
                element={
                  <ProtectedLayout>
                    <Visits />
                  </ProtectedLayout>
                }
              />
              
              <Route
                path="/medications"
                element={
                  <ProtectedLayout>
                    <Medications />
                  </ProtectedLayout>
                }
              />
              
              <Route
                path="/allergies"
                element={
                  <ProtectedLayout>
                    <Allergies />
                  </ProtectedLayout>
                }
              />
              
              {/* Admin only routes */}
              <Route
                path="/users"
                element={
                  <ProtectedLayout requiredRole="admin">
                    <UserManagement />
                  </ProtectedLayout>
                }
              />
              
              <Route
                path="/audit"
                element={
                  <ProtectedLayout requiredRole="admin">
                    <AuditLogs />
                  </ProtectedLayout>
                }
              />
              
              {/* Default redirect */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              
              {/* 404 Page */}
              <Route
                path="*"
                element={
                  <ProtectedLayout>
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <h1 className="text-4xl font-bold text-gray-800 mb-4">404</h1>
                        <p className="text-gray-600 mb-4">Page not found</p>
                        <button 
                          onClick={() => window.history.back()}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                        >
                          Go Back
                        </button>
                      </div>
                    </div>
                  </ProtectedLayout>
                }
              />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ConfigProvider>
  );
}

export default App;