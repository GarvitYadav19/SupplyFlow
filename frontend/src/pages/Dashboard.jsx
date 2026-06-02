import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  DollarSign, 
  ShoppingCart, 
  Package, 
  Users, 
  AlertTriangle, 
  TrendingUp,
  ArrowRight,
  Database,
  Sparkles
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart, 
  Pie, 
  Cell
} from 'recharts';
import { Link } from 'react-router-dom';
import { analyticsApi } from '../services/api';
import MetricCard from '../components/MetricCard';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';
import { formatINR, formatINRAxis } from '../utils/format';

const COLORS = ['#6b62f2', '#8b5cf6', '#a78bfa', '#c084fc', '#e879f9'];

export default function Dashboard() {
  const { isLight } = useTheme();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);

  const chartGrid = isLight ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)';
  const chartAxis = isLight ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.4)';
  const tooltipStyle = {
    backgroundColor: isLight ? 'rgba(255,255,255,0.96)' : 'rgba(12,12,14,0.96)',
    border: `1px solid ${isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.1)'}`,
    borderRadius: '10px',
    color: isLight ? '#1d1d1f' : '#fff',
    fontFamily: 'DM Sans',
    fontSize: '12px',
    boxShadow: isLight ? '0 8px 24px rgba(0,0,0,0.08)' : '0 8px 24px rgba(0,0,0,0.4)',
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await analyticsApi.getDashboardStats();
      setStats(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load real-time database statistics.');
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    const loadingToast = toast.loading('Synchronizing and seeding high-tech catalog...');
    try {
      await analyticsApi.seedDatabase();
      toast.success('Stunning futuristic catalog and sales history seeded!');
      fetchStats();
    } catch (err) {
      console.error(err);
      toast.error('Failed to connect to backend api to seed data.');
    } finally {
      setSeeding(false);
      toast.dismiss(loadingToast);
    }
  };

  // Format currency (INR)
  const formatCurrency = (val) => formatINR(val);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } }
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-pulse">
        {/* Metric Cards Skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-white/5 border border-white/5 rounded-2xl"></div>
          ))}
        </div>
        {/* Charts Skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-white/5 border border-white/5 rounded-2xl"></div>
          <div className="h-96 bg-white/5 border border-white/5 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  // Handle empty database case gracefully with beautiful premium CTA
  const isEmpty = !stats || stats.total_products === 0;

  if (isEmpty) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="h-[70vh] flex flex-col items-center justify-center text-center p-8 max-w-xl mx-auto space-y-6"
      >
        <div className="w-16 h-16 rounded-2xl bg-[#6b62f2]/10 border border-[#6b62f2]/20 flex items-center justify-center text-[#6b62f2] shadow-accent-glow">
          <Database className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold font-heading text-primary">No data yet</h2>
          <p className="text-muted text-sm max-w-md leading-relaxed">
            Load sample products, customers, and orders to preview the dashboard and charts.
          </p>
        </div>
        <button
          onClick={handleSeed}
          disabled={seeding}
          className="accent-button px-6 py-3 font-semibold text-sm flex items-center gap-2"
        >
          <Database className="w-4 h-4" />
          {seeding ? 'Loading sample data...' : 'Load sample data'}
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-5 sm:space-y-6"
    >
      {/* 1. METRICS GRID */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <MetricCard 
          title="Total Revenue" 
          value={formatCurrency(stats.total_revenue)} 
          icon={DollarSign}
          trend="+28.4%"
          trendDirection="up"
          description="from last quarter"
        />
        <MetricCard 
          title="Total Orders" 
          value={stats.total_orders.toString()} 
          icon={ShoppingCart}
          trend="+12.5%"
          trendDirection="up"
          description="completed transactions"
        />
        <MetricCard 
          title="Active Products" 
          value={stats.total_products.toString()} 
          icon={Package}
          description="monitored in warehouse"
        />
        <MetricCard 
          title="Global Customers" 
          value={stats.total_customers.toString()} 
          icon={Users}
          trend="+4.8%"
          trendDirection="up"
          description="registered clients"
        />
      </motion.div>

      {/* 2. CHARTS SECTION */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Revenue Area Chart */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl flex flex-col min-h-0 md:min-h-[320px] lg:min-h-[380px]">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4 sm:mb-6">
            <div>
              <h3 className="text-sm sm:text-md font-bold font-heading text-primary">Revenue Trajectory</h3>
              <p className="text-xs text-muted">Monthly revenue</p>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-emerald-400 font-semibold px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 w-fit shrink-0">
              <TrendingUp className="w-3.5 h-3.5" />
              Sustained Growth
            </div>
          </div>
          <div className="chart-container flex-1 w-full min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.revenue_trends} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6b62f2" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6b62f2" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} vertical={false} />
                <XAxis dataKey="name" stroke={chartAxis} fontSize={10} tickLine={false} axisLine={false} />
                <YAxis
                  stroke={chartAxis}
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatINRAxis}
                />
                <Tooltip contentStyle={tooltipStyle} formatter={(value) => [formatCurrency(value), 'Revenue']} />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#6b62f2" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Pie Chart */}
        <div className="glass-card p-6 rounded-2xl flex flex-col min-h-0 md:min-h-[320px] lg:min-h-[380px]">
          <div>
            <h3 className="text-sm sm:text-md font-bold font-heading text-primary">Inventory Distribution</h3>
            <p className="text-xs text-muted">Products by category</p>
          </div>
          
          <div className="chart-container flex items-center justify-center my-3 sm:my-4">
            {stats.category_shares.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={stats.category_shares}
                    cx="50%"
                    cy="50%"
                    innerRadius="55%"
                    outerRadius="78%"
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {stats.category_shares.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-xs text-muted">No categories available</div>
            )}
          </div>

          <div className="space-y-1.5 shrink-0">
            {stats.category_shares.slice(0, 3).map((item, idx) => (
              <div key={item.name} className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                  <span className="text-muted font-medium">{item.name}</span>
                </div>
                <span className="text-primary font-semibold">{item.value} items</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* 3. ALERTS & RECENT SECTION */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Low Stock Alerts (Requires stock < 10) */}
        <div className="glass-card p-6 rounded-2xl lg:col-span-2 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4 sm:mb-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <div>
                <h3 className="text-md font-bold font-heading text-primary">Critical Low Stock Alerts</h3>
                <p className="text-xs text-muted">Below 10 units in stock</p>
              </div>
            </div>
            {stats.low_stock_count > 0 && (
              <span className="px-2.5 py-1 text-xs bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-full font-semibold">
                {stats.low_stock_count} Warnings
              </span>
            )}
          </div>

          <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
            {stats.low_stock_products.length > 0 ? (
              stats.low_stock_products.map((product) => (
                <div 
                  key={product.id} 
                  className="alert-row p-4 rounded-xl flex items-center justify-between gap-4"
                >
                  <div className="space-y-0.5 min-w-0">
                    <span className="text-[10px] text-amber-600 dark:text-amber-400 uppercase tracking-widest font-heading font-bold">{product.sku}</span>
                    <h4 className="text-sm font-semibold text-primary truncate">{product.name}</h4>
                    <p className="text-[11px] text-muted">Category: {product.category}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="block text-lg font-bold font-heading text-amber-600 dark:text-amber-400 tabular-nums">{product.quantity}</span>
                    <span className="text-[10px] text-muted font-medium">units left</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h5 className="text-sm font-bold text-primary">Stock Fully Replenished</h5>
                <p className="text-xs text-muted max-w-[280px]">All tracked inventory items are above safety threshold.</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Link Card */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between min-h-[250px] relative overflow-hidden group">
          <div className="absolute -bottom-20 -right-20 w-48 h-48 rounded-full bg-[#6b62f2]/5 filter blur-2xl pointer-events-none group-hover:bg-[#6b62f2]/10 transition-all duration-500"></div>
          <div>
            <h3 className="text-base font-bold font-heading mt-1 text-primary">Create order</h3>
            <p className="text-xs text-muted mt-2 leading-relaxed">
              Draft invoices, validate stock, and process fulfillments.
            </p>
          </div>
          
          <Link to="/orders">
            <button className="accent-button w-full py-3 text-xs font-bold flex items-center justify-center gap-2 mt-4 hover:scale-[1.01]">
              Open orders
              <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}
