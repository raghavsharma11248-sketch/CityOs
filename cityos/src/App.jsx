import { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { IssuesProvider } from './context/IssuesContext';
import { ParkingProvider } from './context/ParkingContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Sidebar from './components/layout/Sidebar';
import { PageSkeleton } from './components/ui/Skeleton';

// Lazy-loaded pages (Route-level code splitting)
const Login              = lazy(() => import('./pages/Login'));
const Dashboard          = lazy(() => import('./pages/Dashboard'));
const Traffic            = lazy(() => import('./pages/Traffic'));
const Parking            = lazy(() => import('./pages/Parking'));
const Issues             = lazy(() => import('./pages/Issues'));
const Settings           = lazy(() => import('./pages/Settings'));
const ElectricityMonitor = lazy(() => import('./pages/ElectricityMonitor'));
const AccidentTracker    = lazy(() => import('./pages/AccidentTracker'));
const BusControl         = lazy(() => import('./pages/BusControl'));

// Login screen skeleton fallback
const LoginSkeleton = () => (
  <div className="h-screen w-full bg-[#0B0F19] flex items-center justify-center">
    <div className="w-96 h-[460px] bg-[#1A2235] border border-[#2A3441] rounded-xl animate-pulse" />
  </div>
);

// Layout wrapper — sidebar visible rehta hai jab page chunk lazy-load ho raha ho
const AppLayout = ({ darkMode, setDarkMode, children }) => (
  <div className={`flex h-screen overflow-hidden transition-colors duration-300 ${
    darkMode ? 'bg-[#0B0F19] text-white' : 'bg-gray-100 text-gray-900'
  }`}>
    <Sidebar darkMode={darkMode} setDarkMode={setDarkMode} />
    <div className="flex-1 p-8 flex flex-col h-screen overflow-y-auto">
      <Suspense fallback={<PageSkeleton darkMode={darkMode} />}>
        {children}
      </Suspense>
    </div>
  </div>
);

function App() {
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    const root = document.documentElement;
    darkMode ? root.classList.add('dark') : root.classList.remove('dark');
  }, [darkMode]);

  return (
    <BrowserRouter>
      <AuthProvider>
        <IssuesProvider>
          <ParkingProvider>
            <Routes>
              {/* Public route */}
              <Route path="/login" element={
                <Suspense fallback={<LoginSkeleton />}>
                  <Login />
                </Suspense>
              } />

              {/* Protected routes — login zaroori */}
              <Route path="/" element={
                <ProtectedRoute>
                  <AppLayout darkMode={darkMode} setDarkMode={setDarkMode}>
                    <Dashboard darkMode={darkMode} setDarkMode={setDarkMode} />
                  </AppLayout>
                </ProtectedRoute>
              } />

              <Route path="/traffic" element={
                <ProtectedRoute>
                  <AppLayout darkMode={darkMode} setDarkMode={setDarkMode}>
                    <Traffic darkMode={darkMode} />
                  </AppLayout>
                </ProtectedRoute>
              } />

              <Route path="/parking" element={
                <ProtectedRoute>
                  <AppLayout darkMode={darkMode} setDarkMode={setDarkMode}>
                    <Parking darkMode={darkMode} />
                  </AppLayout>
                </ProtectedRoute>
              } />

              <Route path="/issues" element={
                <ProtectedRoute>
                  <AppLayout darkMode={darkMode} setDarkMode={setDarkMode}>
                    <Issues darkMode={darkMode} />
                  </AppLayout>
                </ProtectedRoute>
              } />

              <Route path="/settings" element={
                <ProtectedRoute>
                  <AppLayout darkMode={darkMode} setDarkMode={setDarkMode}>
                    <Settings darkMode={darkMode} setDarkMode={setDarkMode} />
                  </AppLayout>
                </ProtectedRoute>
              } />

              {/* Admin-only routes */}
              <Route path="/electricity" element={
                <ProtectedRoute adminOnly>
                  <AppLayout darkMode={darkMode} setDarkMode={setDarkMode}>
                    <ElectricityMonitor darkMode={darkMode} />
                  </AppLayout>
                </ProtectedRoute>
              } />

              <Route path="/accidents" element={
                <ProtectedRoute adminOnly>
                  <AppLayout darkMode={darkMode} setDarkMode={setDarkMode}>
                    <AccidentTracker darkMode={darkMode} />
                  </AppLayout>
                </ProtectedRoute>
              } />

              <Route path="/buscontrol" element={
                <ProtectedRoute adminOnly>
                  <AppLayout darkMode={darkMode} setDarkMode={setDarkMode}>
                    <BusControl darkMode={darkMode} />
                  </AppLayout>
                </ProtectedRoute>
              } />

              {/* Koi aur URL → Dashboard */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ParkingProvider>
        </IssuesProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
