import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Search, 
  Plus, 
  Mail, 
  Phone, 
  MapPin, 
  Trash2 
} from 'lucide-react';
import toast from 'react-hot-toast';
import { customersApi } from '../services/api';
import ReusableModal from '../components/ReusableModal';
import { IconField, iconInputClass } from '../components/IconField';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await customersApi.getAll(search);
      setCustomers(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load active client base.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer? All their associated order history will be removed.")) return;
    
    const loadingToast = toast.loading('Removing client file...');
    try {
      await customersApi.delete(id);
      toast.success('Customer file successfully removed!', { id: loadingToast });
      fetchCustomers();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete customer.', { id: loadingToast });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const loadingToast = toast.loading('Registering corporate file...');
    try {
      await customersApi.create(formData);
      toast.success('Corporate client successfully registered!', { id: loadingToast });
      setIsModalOpen(false);
      fetchCustomers();
    } catch (err) {
      console.error(err);
      const detail = err.response?.data?.detail || 'Operation failed. Verify unique email constraints.';
      toast.error(detail, { id: loadingToast });
    }
  };

  // Generate sleek dynamic initials for visual avatars
  const getInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    show: { opacity: 1, scale: 1 }
  };

  return (
    <div className="space-y-6">
      {/* 1. HEADER CONTROLS */}
      <div className="page-actions">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold font-heading page-heading">Client Directory</h2>
          <p className="text-xs text-muted mt-1">Manage buyers and contact profiles</p>
        </div>
        <button 
          onClick={handleOpenCreate}
          className="accent-button px-5 py-3 text-sm font-semibold flex items-center justify-center gap-2 shrink-0"
        >
          <Plus className="w-4.5 h-4.5" />
          Add Customer
        </button>
      </div>

      {/* 2. SEARCH BAR */}
      <IconField icon={Search}>
        <input
          type="text"
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={iconInputClass()}
        />
      </IconField>

      {/* 3. CUSTOMER CARDS GRID */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 bg-white/5 border border-white/5 rounded-2xl"></div>
          ))}
        </div>
      ) : customers.length > 0 ? (
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
        >
          {customers.map((customer) => (
            <motion.div
              key={customer.id}
              variants={itemVariants}
              whileHover={{ y: -3 }}
              className="glass-card p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between group min-h-[200px] min-w-0"
            >
              <div>
                {/* Header & Avatar */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent-gradient flex items-center justify-center text-white text-xs font-bold font-heading shadow-accent-glow">
                      {getInitials(customer.name)}
                    </div>
                    <div>
                      <h3 className="font-bold text-primary font-heading text-sm group-hover:text-accent transition-colors">{customer.name}</h3>
                      <span className="text-[10px] text-muted uppercase tracking-wider font-heading font-medium">ID #{customer.id}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(customer.id)}
                    className="icon-btn icon-btn--danger md:opacity-0 md:group-hover:opacity-100 transition-opacity shrink-0"
                    aria-label="Delete customer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Details Section */}
                <div className="space-y-2 mt-4">
                  <div className="flex items-center gap-2.5 text-xs text-secondary">
                    <Mail className="w-4 h-4 text-accent shrink-0" />
                    <span className="truncate">{customer.email}</span>
                  </div>
                  {customer.phone && (
                    <div className="flex items-center gap-2.5 text-xs text-secondary">
                      <Phone className="w-4 h-4 text-accent shrink-0" />
                      <span>{customer.phone}</span>
                    </div>
                  )}
                  {customer.address && (
                    <div className="flex items-start gap-2.5 text-xs text-secondary">
                      <MapPin className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                      <span className="line-clamp-2 leading-relaxed">{customer.address}</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <div className="glass-card p-12 text-center rounded-2xl flex flex-col items-center justify-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400">
            <Users className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-primary">Directory Empty</h4>
          <p className="text-muted text-xs max-w-sm">No clients match your filters. Adjust search or add a customer.</p>
        </div>
      )}

      {/* 4. CUSTOMER REGISTER MODAL */}
      <ReusableModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Register New Enterprise Client"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-secondaryText uppercase tracking-wider mb-2 font-heading">Full Corporate Name *</label>
            <input 
              type="text" 
              placeholder="e.g. Priya Sharma"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              className="w-full glass-input text-sm"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-secondaryText uppercase tracking-wider mb-2 font-heading">Active Billing Email *</label>
            <input 
              type="email" 
              placeholder="e.g. billing@company.in"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
              className="w-full glass-input text-sm"
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-semibold text-secondaryText uppercase tracking-wider mb-2 font-heading">Contact Phone Number</label>
            <input 
              type="text" 
              placeholder="e.g. +91 98765 43210"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="w-full glass-input text-sm"
            />
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs font-semibold text-secondaryText uppercase tracking-wider mb-2 font-heading">Physical Delivery Address</label>
            <textarea 
              rows="3" 
              placeholder="Full mailing, shipping, or office headquarters location address..."
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              className="w-full glass-input text-sm resize-none"
            />
          </div>

          {/* Submit */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 justify-end pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
            <button 
              type="button" 
              onClick={() => setIsModalOpen(false)}
              className="glass-button px-5 py-2.5 text-xs font-semibold"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="accent-button px-6 py-2.5 text-xs font-semibold"
            >
              Register Client
            </button>
          </div>
        </form>
      </ReusableModal>
    </div>
  );
}
