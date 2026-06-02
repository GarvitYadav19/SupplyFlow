import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function SidebarNavItem({ item, isActive, collapsed }) {
  const Icon = item.icon;

  return (
    <Link to={item.path} className="block" title={collapsed ? item.label : undefined}>
      <div
        className={`sidebar-nav-item ${isActive ? 'sidebar-nav-item--active' : ''} ${collapsed ? 'sidebar-nav-item--collapsed' : ''}`}
        data-tooltip={collapsed ? item.label : undefined}
      >
        {isActive && !collapsed && (
          <motion.div
            layoutId="activeIndicator"
            className="sidebar-nav-item__indicator"
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          />
        )}
        {isActive && collapsed && (
          <span className="sidebar-nav-item__dot" />
        )}
        <Icon className={`sidebar-nav-item__icon ${isActive ? 'sidebar-nav-item__icon--active' : ''}`} />
        {!collapsed && <span className="sidebar-nav-item__label">{item.label}</span>}
      </div>
    </Link>
  );
}
