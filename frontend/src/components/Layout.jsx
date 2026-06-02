import React, { useState, useEffect } from 'react';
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
import { useIsDesktop } from '../hooks/useMediaQuery';

const menuItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/products', label: 'Products', icon: Package },
  { path: '/customers', label: 'Customers', icon: Users },
  { path: '/orders', label: 'Orders', icon: ShoppingCart },
];

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { theme } = useTheme();
  const isDesktop = useIsDesktop();

  const activeLabel = menuItems.find((item) => item.path === location.pathname)?.label || 'SupplyFlow';

  // Close mobile drawer on navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (!isDesktop && mobileOpen) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
    document.body.style.overflow = '';
  }, [mobileOpen, isDesktop]);

  const toastStyle = {
    background: theme === 'light' ? 'rgba(255,255,255,0.92)' : 'rgba(20,20,22,0.92)',
    color: theme === 'light' ? '#1d1d1f' : '#fff',
    border: `1px solid ${theme === 'light' ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)'}`,
    backdropFilter: 'blur(12px)',
  };

  return (
    <div className="app-shell">
      <div className="ambient-glow -top-40 -left-40 animate-pulse-slow pointer-events-none" />
      <div
        className="ambient-glow bottom-16 right-16 opacity-80 pointer-events-none"
        style={{ background: `radial-gradient(circle, var(--ambient-2) 0%, transparent 70%)` }}
      />

      <Toaster
        position="top-center"
        toastOptions={{
          style: toastStyle,
          success: { iconTheme: { primary: '#6b62f2', secondary: '#fff' } },
        }}
      />

      {/* Desktop sidebar — never rendered on mobile (fixes Framer Motion width override) */}
      {isDesktop && (
        <aside
          className={`desktop-sidebar glass-panel ${sidebarOpen ? 'desktop-sidebar--open' : 'desktop-sidebar--collapsed'}`}
        >
          <div
            className={`sidebar-header ${sidebarOpen ? 'sidebar-header--open' : 'sidebar-header--collapsed'}`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-accent-gradient flex items-center justify-center shadow-accent-glow shrink-0">
                <Sparkles className="w-[18px] h-[18px] text-white" />
              </div>
              {sidebarOpen && (
                <span className="font-semibold text-base font-heading tracking-tight page-heading truncate">
                  SupplyFlow
                </span>
              )}
            </div>
            {sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-lg text-muted hover:text-primary hover:bg-[var(--table-row-hover)] transition-colors touch-target"
                aria-label="Collapse sidebar"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )}
          </div>

          <nav className={`sidebar-nav ${sidebarOpen ? 'px-3' : 'px-2'}`}>
            {menuItems.map((item) => (
              <SidebarNavItem
                key={item.path}
                item={item}
                isActive={location.pathname === item.path}
                collapsed={!sidebarOpen}
              />
            ))}
          </nav>

          <div className={`sidebar-footer ${!sidebarOpen ? 'sidebar-footer--collapsed' : ''}`}>
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="p-2.5 rounded-lg text-muted hover:text-primary hover:bg-[var(--table-row-hover)] transition-colors w-full flex justify-center touch-target"
                data-tooltip="Expand sidebar"
                aria-label="Expand sidebar"
              >
                <PanelLeft className="w-4 h-4" />
              </button>
            )}
            <ThemeToggle collapsed={!sidebarOpen} />
          </div>
        </aside>
      )}

      {/* Mobile top bar */}
      {!isDesktop && (
        <header className="mobile-header glass-panel">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-accent-gradient flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-sm font-heading page-heading truncate">{activeLabel}</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2.5 rounded-lg glass-button touch-target"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>
      )}

      {/* Mobile drawer overlay */}
      <AnimatePresence>
        {!isDesktop && mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mobile-drawer-backdrop"
              onClick={() => setMobileOpen(false)}
              aria-hidden
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 350 }}
              className="mobile-drawer glass-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
            >
              <div className="flex items-center justify-between mb-2 px-1 shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-accent-gradient flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-sm font-semibold font-heading text-primary">SupplyFlow</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="icon-btn touch-target"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto space-y-1 py-2">
                {menuItems.map((item) => (
                  <div key={item.path} onClick={() => setMobileOpen(false)}>
                    <SidebarNavItem
                      item={item}
                      isActive={location.pathname === item.path}
                      collapsed={false}
                    />
                  </div>
                ))}
              </nav>

              <div className="shrink-0 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                <ThemeToggle collapsed={false} />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content — full width on mobile */}
      <div className="app-main">
        {isDesktop && (
          <header className="desktop-page-header">
            <div>
              <h1 className="text-lg font-semibold font-heading page-heading">{activeLabel}</h1>
              <p className="text-xs text-muted mt-0.5">Inventory & order operations</p>
            </div>
          </header>
        )}

        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}
