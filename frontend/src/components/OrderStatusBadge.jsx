import React from 'react';

export default function OrderStatusBadge({ status }) {
  const statusStyles = {
    completed: 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20',
    pending: 'text-amber-400 bg-amber-500/10 border border-amber-500/20',
    cancelled: 'text-rose-500 bg-rose-500/10 border border-rose-500/20',
  };

  const lowerStatus = status ? status.toLowerCase() : 'pending';
  const label = status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Pending';

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wider font-heading capitalize ${statusStyles[lowerStatus] || statusStyles.pending}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 animate-pulse" />
      {label}
    </span>
  );
}
