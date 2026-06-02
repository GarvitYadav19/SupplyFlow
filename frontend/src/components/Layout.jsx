import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Menu,
  X,
  PanelLeftClose,
  PanelLeft,
  Sparkles,
} from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import SidebarNavItem from './SidebarNavItem';
import ThemeToggle from './ThemeToggle';
import { useTheme } from '../context/ThemeContext';

const menuItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/products', label: 'Products', icon: Package },
  { path: '/customers', label: 'Customers', icon: Users },
  { path: '/orders', label: 'Orders', icon: ShoppingCart },
];

const SIDEBAR_OPEN = 248;
const SIDEBAR_COLLAPSED = 72;

export default function Layout({ children }) {
  const [isOpen, setIsOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { theme } = useTheme();

  const activeLabel = menuItems.find((item) => item.path === location.pathname)?.label || 'SupplyFlow';
  const sidebarWidth = isOpen ? SIDEBAR_OPEN : SIDEBAR_COLLAPSED;

  const toastStyle = {
    background: theme === 'light' ? 'rgba(255,255,255,0.92)' : 'rgba(20,20,22,0.92)',
    color: theme === 'light' ? '#1d1d1f' : '#fff',
    border: `1px solid ${theme === 'light' ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)'}`,
    backdropFilter: 'blur(12px)',
  };

  return (
    <div className="min-h-screen flex font-body relative overflow-hidden text-primary" style={{ background: 'var(--bg-app)' }}>
      <div className="ambient-glow -top-40 -left-40 animate-pulse-slow" />
      <div
        className="ambient-glow bottom-16 right-16 opacity-80"
        style={{ background: `radial-gradient(circle, var(--ambient-2) 0%, transparent 70%)` }}
      />

      <Toaster
        position="top-right"
        toastOptions={{
          style: toastStyle,
          success: { iconTheme: { primary: '#6b62f2', secondary: theme === 'light' ? '#fff' : '#fff' } },
        }}
      />

      {/* Desktop sidebar */}
      <motion.aside
        animate={{ width: sidebarWidth }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="hidden md:flex flex-col h-screen glass-panel sticky top-0 z-40 shrink-0 overflow-hidden"
      >
        <div
          className={`h-16 flex items-center border-b shrink-0 ${isOpen ? 'justify-between px-4' : 'justify-center px-2'}`}
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className={`flex items-center gap-2.5 min-w-0 ${!isOpen ? 'justify-center w-full' : ''}`}>
            <div className="w-9 h-9 rounded-xl bg-accent-gradient flex items-center justify-center shadow-accent-glow shrink-0">
              <Sparkles className="w-[18px] h-[18px] text-white" />
            </div>
            {isOpen && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-semibold text-base font-heading tracking-tight page-heading truncate"
              >
                SupplyFlow
              </motion.span>
            )}
          </div>
          {isOpen && (
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-lg text-muted hover:text-primary hover:bg-[var(--table-row-hover)] transition-colors"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}
        </div>

        <nav className={`flex-1 py-4 space-y-1 overflow-y-auto overflow-x-hidden ${isOpen ? 'px-3' : 'px-2'}`}>
          {menuItems.map((item) => (
            <SidebarNavItem
              key={item.path}
              item={item}
              isActive={location.pathname === item.path}
              collapsed={!isOpen}
            />
          ))}
        </nav>

        <div
          className={`shrink-0 border-t p-3 space-y-2 ${!isOpen ? 'flex flex-col items-center' : ''}`}
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {!isOpen && (
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="p-2.5 rounded-lg text-muted hover:text-primary hover:bg-[var(--table-row-hover)] transition-colors w-full flex justify-center"
              data-tooltip="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <PanelLeft className="w-4 h-4" />
            </button>
          )}
          <ThemeToggle collapsed={!isOpen} />
        </div>
      </motion.aside>

      {/* Mobile top bar */}
      <header
        className="md:hidden fixed top-0 left-0 right-0 z-40 h-14 flex items-center justify-between px-4 glass-panel"
        style={{ borderBottom: '1px solid var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-accent-gradient flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-sm font-heading page-heading">SupplyFlow</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle collapsed />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg glass-button"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mobile-drawer-backdrop md:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="mobile-drawer glass-panel md:hidden"
            >
              <div className="flex items-center justify-between mb-4 px-1">
                <span className="text-sm font-semibold font-heading text-primary">Menu</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="p-2 rounded-lg icon-btn"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {menuItems.map((item) => (
                <div key={item.path} onClick={() => setMobileOpen(false)}>
                  <SidebarNavItem
                    item={item}
                    isActive={location.pathname === item.path}
                    collapsed={false}
                  />
                </div>
              ))}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen md:min-h-0 md:h-screen overflow-hidden pt-14 md:pt-0 relative z-10">
        <header
          className="hidden md:flex h-16 items-center px-6 lg:px-8 shrink-0"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div>
            <h1 className="text-lg font-semibold font-heading page-heading">{activeLabel}</h1>
            <p className="text-xs text-muted mt-0.5">Inventory & order operations</p>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
