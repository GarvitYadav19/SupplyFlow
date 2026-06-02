import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function MetricCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendDirection = 'up', 
  description,
  isLoading = false 
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3, cubicBezier: [0.16, 1, 0.3, 1] }}
      className="glass-card p-6 rounded-2xl relative overflow-hidden group min-w-0"
    >
      {/* Background radial soft light glow on card focus */}
      <div className="absolute -top-10 -right-10 w-24 h-24 rounded-full bg-[#6b62f2]/5 filter blur-xl group-hover:bg-[#6b62f2]/10 transition-all duration-500"></div>

      <div className="flex justify-between items-start gap-3 relative z-10">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-muted uppercase tracking-wider font-heading">{title}</p>
          {isLoading ? (
            <div className="h-8 w-24 animate-pulse rounded-lg mt-2" style={{ background: 'var(--bg-input)' }}></div>
          ) : (
            <h3 className="text-xl sm:text-2xl font-bold font-heading tracking-tight mt-1 page-heading truncate">
              {value}
            </h3>
          )}
        </div>
        <div className="p-2.5 rounded-xl transition-all duration-300" style={{ background: 'var(--accent-soft)', border: '1px solid var(--border-subtle)' }}>
          <Icon className="w-5 h-5 text-accent group-hover:scale-110 transition-transform duration-300" />
        </div>
      </div>

      <div className="flex items-center gap-2 mt-4 relative z-10">
        {!isLoading && trend && (
          <span className={`flex items-center gap-0.5 text-xs font-medium px-2 py-0.5 rounded-full ${
            trendDirection === 'up' 
              ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/10' 
              : 'text-rose-500 bg-rose-500/10 border border-rose-500/10'
          }`}>
            {trendDirection === 'up' ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
            {trend}
          </span>
        )}
        <span className="text-xs text-muted font-medium">{description}</span>
      </div>
    </motion.div>
  );
}
