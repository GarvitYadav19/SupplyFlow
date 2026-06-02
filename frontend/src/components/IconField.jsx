import React from 'react';

/** Input/select wrapper with left icon — fixes overlap via consistent padding */
export function IconField({ icon: Icon, children, className = '' }) {
  return (
    <div className={`input-icon-wrap ${className}`}>
      {Icon && <Icon className="input-icon" aria-hidden />}
      {children}
    </div>
  );
}

export function iconInputClass(extra = '') {
  return `glass-input has-icon-left w-full text-sm ${extra}`.trim();
}

export function iconSelectClass(extra = '') {
  return `glass-input has-icon-left has-icon-right w-full text-sm appearance-none cursor-pointer ${extra}`.trim();
}
