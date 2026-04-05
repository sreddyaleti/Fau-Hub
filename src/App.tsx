import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import Accommodations from './pages/Accommodations';
import Marketplace from './pages/Marketplace';
import Forum from './pages/Forum';
import Profile from './pages/Profile';
import { motion, AnimatePresence } from 'motion/react';

const PageTransition: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    transition={{ duration: 0.3, ease: 'easeOut' }}
  >
    {children}
  </motion.div>
);

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-surface text-on-surface flex flex-col">
          <main className="flex-1 pb-24">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<PageTransition><Home /></PageTransition>} />
                <Route path="/stays" element={<PageTransition><Accommodations /></PageTransition>} />
                <Route path="/marketplace" element={<PageTransition><Marketplace /></PageTransition>} />
                <Route path="/forum" element={<PageTransition><Forum /></PageTransition>} />
                <Route path="/profile" element={<PageTransition><Profile /></PageTransition>} />
              </Routes>
            </AnimatePresence>
          </main>
          <BottomNav />
        </div>
      </Router>
    </AuthProvider>
  );
}
