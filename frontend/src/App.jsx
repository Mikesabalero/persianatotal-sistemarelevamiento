import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Páginas
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ObraDetailPage from './pages/ObraDetailPage';
import ObraFormPage from './pages/ObraFormPage';
import CortinaFormPage from './pages/CortinaFormPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Ruta pública */}
          <Route path="/login" element={<LoginPage />} />

          {/* Rutas protegidas */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/obras/nueva"
            element={
              <ProtectedRoute>
                <ObraFormPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/obras/:id"
            element={
              <ProtectedRoute>
                <ObraDetailPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/obras/:id/editar"
            element={
              <ProtectedRoute>
                <ObraFormPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/obras/:id/cortinas/nueva"
            element={
              <ProtectedRoute>
                <CortinaFormPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/obras/:id/cortinas/:itemId/editar"
            element={
              <ProtectedRoute>
                <CortinaFormPage />
              </ProtectedRoute>
            }
          />

          {/* Ruta por defecto */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
