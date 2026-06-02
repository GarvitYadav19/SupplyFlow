import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  ShoppingCart, 
  Database,
  Menu,
  X,
  ChevronRight,
  Sparkles,
  Wifi,
  WifiOff
} from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';
import { analyticsApi } from '../services/api';

const menuItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/products', label: 'Products', icon: Package },
  { path: '/customers', label: 'Customers', icon: Users },
  { path: '/orders', label: 'Orders', icon: ShoppingCart },
];

export default function Layout({ children }) {
  const [isOpen, setIsOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking'); // checking, online, offline
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    checkStatus();
    // Poll backend status every 15 seconds
    const interval = setInterval(checkStatus, 15000);
    return () => clearInterval(interval);
  }, []);

  const checkStatus = async () => {
    try {
      // Direct health check
      const response = await fetch(import.meta.env.VITE_API_BASE_URL ? import.meta.env.VITE_API_BASE_URL.replace('/api', '') : 'http://localhost:8000');
      if (response.ok) {
        setBackendStatus('online');
      } else {
        setBackendStatus('offline');
      }
    } catch {
      setBackendStatus('offline');
    }
  };

  const handleSeed = async () => {
    setIsSeeding(true);
    const loadingToast = toast.loading('Synchronizing and seeding high-tech catalog...');
    try {
      await analyticsApi.seedDatabase();
      toast.success('Stunning futuristic catalog and sales history seeded!', { id: loadingToast });
      // Force reload or re-navigate to update data
      window.location.reload();
    } catch (err) {
      console.error(err);
      toast.error('Failed to connect to backend api to seed data.', { id: loadingToast });
    } finally {
      setIsSeeding(false);
    }
  };

  // Find active item label
  const activeLabel = menuItems.find(item => item.path === location.pathname)?.label || 'SupplyFlow';

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex font-body relative overflow-hidden">
      {/* Floating Ambient Glowing Orbs */}
      <div className="ambient-glow -top-40 -left-40 animate-pulse-slow"></div>
      <div className="ambient-glow bottom-20 right-20" style={{ background: 'radial-gradient(circle, rgba(107, 98, 242, 0.05) 0%, rgba(0, 0, 0, 0) 70%)' }}></div>
      
      {/* Setup Toast Notifications */}
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: 'rgba(20, 20, 20, 0.9)',
            color: '#fff',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            backdropFilter: 'blur(10px)',
          },
          success: {
            iconTheme: {
              primary: '#6b62f2',
              secondary: '#fff',
            },
          },
        }} 
      />

      {/* DESKTOP SIDEBAR */}
      <motion.div 
        animate={{ width: isOpen ? 260 : 76 }}
        transition={{ duration: 0.4, cubicBezier: [0.16, 1, 0.3, 1] }}
        className="hidden md:flex flex-col h-screen glass-panel sticky top-0 z-40 overflow-hidden shrink-0"
      >
        {/* Brand Logo & Header */}
        <div className="h-20 flex items-center justify-between px-6 border-b border-white/5">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-xl bg-accent-gradient flex items-center justify-center shadow-accent-glow shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            {isOpen && (
              <motion.span 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="font-semibold text-lg font-heading tracking-wide bg-gradient-to-r from-white via-white to-gray-400 bg-clip-text text-transparent"
              >
                SupplyFlow
              </motion.span>
            )}
          </div>
          {isOpen && (
            <button 
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <ChevronRight className="w-5 h-5 transform rotate-180" />
            </button>
          )}
        </div>

        {/* Sidebar Nav Links */}
        <div className="flex-1 py-6 px-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}>
                <div className={`flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 group relative ${
                  isActive 
                    ? 'bg-white/5 text-white border border-white/10 shadow-lg' 
                    : 'text-secondaryText hover:text-white hover:bg-white/[0.02] border border-transparent'
                }`}>
                  {/* Glowing left highlight */}
                  {isActive && (
                    <motion.div 
                      layoutId="activeIndicator"
                      className="absolute left-1 w-1.5 h-6 rounded-full bg-[#6b62f2] shadow-[0_0_10px_#6b62f2]"
                    />
                  )}
                  
                  <Icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'text-[#6b62f2]' : 'group-hover:scale-110'}`} />
                  {isOpen && <span className="font-medium text-sm">{item.label}</span>}
                </div>
              </Link>
            );
          })}
        </div>

        {/* Sidebar Footer (Trigger Seed & Tech Meta) */}
        <div className="p-4 border-t border-white/5 space-y-3">
          {isOpen && (
            <button 
              onClick={handleSeed}
              disabled={isSeeding}
              className="w-full flex items-center justify-center gap-2 accent-button py-2.5 text-xs font-semibold"
            >
              <Database className="w-4 h-4" />
              {isSeeding ? 'Seeding Catalog...' : 'Seed Beautiful Data'}
            </button>
          )}
          <div className="flex items-center justify-center gap-2 py-1 text-xs">
            {backendStatus === 'online' ? (
              <>
                <Wifi className="w-4 h-4 text-emerald-400" />
                {isOpen && <span className="text-emerald-400 font-medium">API System Active</span>}
              </>
            ) : backendStatus === 'offline' ? (
              <>
                <WifiOff className="w-4 h-4 text-rose-500 animate-pulse" />
                {isOpen && <span className="text-rose-500 font-semibold">API Disconnected</span>}
              </>
            ) : (
              <>
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                {isOpen && <span className="text-amber-400">Verifying Link...</span>}
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* MOBILE NAVBAR DRAWERS */}
      <div className="md:hidden w-full absolute top-0 left-0 right-0 z-40 h-16 flex items-center justify-between px-6 glass-panel">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent-gradient flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-md font-heading tracking-wide">SupplyFlow</span>
        </div>
        
        <button 
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* MOBILE MENU OVERLAY */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden fixed top-16 left-0 right-0 glass-panel z-30 p-6 flex flex-col gap-3"
          >
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link 
                  key={item.path} 
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                >
                  <div className={`flex items-center gap-4 px-4 py-3.5 rounded-xl ${
                    isActive ? 'bg-white/5 border border-white/10 text-white' : 'text-secondaryText hover:text-white'
                  }`}>
                    <Icon className="w-5 h-5 text-[#6b62f2]" />
                    <span className="font-medium text-sm">{item.label}</span>
                  </div>
                </Link>
              );
            })}
            <div className="border-t border-white/5 pt-4 mt-2 space-y-4">
              <button 
                onClick={() => { setMobileOpen(false); handleSeed(); }}
                disabled={isSeeding}
                className="w-full flex items-center justify-center gap-2 accent-button py-3 text-sm font-semibold"
              >
                <Database className="w-4 h-4" />
                Seeding Catalogue
              </button>
              <div className="flex items-center justify-center gap-2 text-xs">
                {backendStatus === 'online' ? (
                  <span className="text-emerald-400 flex items-center gap-1.5"><Wifi className="w-4 h-4" /> Connected</span>
                ) : (
                  <span className="text-rose-500 flex items-center gap-1.5"><WifiOff className="w-4 h-4" /> Disconnected</span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden pt-16 md:pt-0 relative z-10">
        {/* Floating Header Bar */}
        <header className="h-20 hidden md:flex items-center justify-between px-10 border-b border-white/5 shrink-0">
          <div>
            <h1 className="text-xl font-semibold font-heading tracking-wide bg-gradient-to-r from-white via-white to-gray-400 bg-clip-text text-transparent">
              {activeLabel}
            </h1>
            <p className="text-xs text-secondaryText">Real-time SaaS Inventory Operations</p>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Quick mini-seeding buttons on nav for immediate wow factor */}
            <button 
              onClick={handleSeed}
              disabled={isSeeding}
              className="glass-button px-4 py-2 text-xs font-semibold flex items-center gap-2 hover:border-[#6b62f2]/50"
            >
              <Database className="w-3.5 h-3.5 text-[#6b62f2]" />
              Seed Database
            </button>
            <div className="px-4 py-2 rounded-xl bg-white/5 border border-white/8 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-secondaryText font-medium">Enterprise Workspace</span>
            </div>
          </div>
        </header>

        {/* PAGE CONTENT CONTAINER */}
        <main className="flex-1 overflow-y-auto p-6 md:p-10 relative z-10">
          {children}
        </main>
      </div>

      {/* Collapsed side drawer toggler */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="hidden md:flex absolute bottom-6 left-6 w-10 h-10 rounded-full bg-white/5 border border-white/10 items-center justify-center text-gray-400 hover:text-white hover:border-[#6b62f2] transition-all duration-300 z-50 shadow-premium"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}
