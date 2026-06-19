import React, { useState, useEffect } from 'react';
import { Routes, Route, useLocation, useSearchParams } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';

import { Navbar } from './components/Navbar';
import { LoginModal } from './components/LoginModal';
import { ProtectedRoute } from './components/ProtectedRoute';
import { DeveloperShowcase } from './components/DeveloperShowcase';

import { Home } from './pages/Home';
import { HotelDetails } from './pages/HotelDetails';
import { Checkout } from './pages/Checkout';
import { Manager } from './pages/Manager';
import { BookingHistory } from './pages/BookingHistory';

export const App: React.FC = () => {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Watch for ?triggerLogin=true to automatically show LoginModal (e.g. from ProtectedRoute)
  useEffect(() => {
    if (searchParams.get('triggerLogin') === 'true') {
      setIsLoginOpen(true);
      // Clean query params so it doesn't open repeatedly
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('triggerLogin');
      setSearchParams(newParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  return (
    <div className="min-h-screen bg-premium-dark text-slate-100 flex flex-col justify-between">
      <div>
        {/* Navbar */}
        <Navbar onOpenLogin={() => setIsLoginOpen(true)} />

        {/* Global Login/Register Modal */}
        <LoginModal isOpen={isLoginOpen} onClose={() => setIsLoginOpen(false)} />

        {/* Application Page Routing */}
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            
            <Route 
              path="/hotels/:hotelId" 
              element={<HotelDetails onOpenLogin={() => setIsLoginOpen(true)} />} 
            />
            
            <Route 
              path="/checkout" 
              element={
                <ProtectedRoute>
                  <Checkout />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/history" 
              element={
                <ProtectedRoute>
                  <BookingHistory />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/manager" 
              element={
                <ProtectedRoute allowedRoles={['MANAGER']}>
                  <Manager />
                </ProtectedRoute>
              } 
            />
            
            {/* Fallback route */}
            <Route path="*" element={<Home />} />
          </Routes>
        </AnimatePresence>
      </div>

      {/* Developer credit showcase footer bar */}
      <DeveloperShowcase />

      {/* Global Beautiful Toast Notifications */}
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#0f172a',
            color: '#f8fafc',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            borderRadius: '12px',
            fontSize: '13px',
            fontWeight: 500,
            fontFamily: 'Inter, sans-serif',
            boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.5)',
          },
          success: {
            iconTheme: {
              primary: '#fbbf24',
              secondary: '#030712',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#030712',
            },
          },
        }}
      />
    </div>
  );
};
export default App;
