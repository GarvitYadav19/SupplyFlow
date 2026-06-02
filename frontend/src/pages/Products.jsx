import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Package, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  AlertTriangle, 
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';
import toast from 'react-hot-toast';
import { productsApi } from '../services/api';
import ReusableModal from '../components/ReusableModal';

const categories = ["All", "Quantum Compute", "Spatial Compute", "Cyber-Neural", "Energy Matrix"];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null); // If null, we are in 'Create' mode
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    price: '',
    quantity: '',
    category: 'Quantum Compute',
    description: ''
  });

  useEffect(() => {
    fetchProducts();
  }, [search, category]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await productsApi.getAll(search, category);
      setProducts(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load active warehouse products inventory.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreate = () => {
    setSelectedProduct(null);
    setFormData({
      sku: '',
      name: '',
      price: '',
      quantity: '',
      category: categories[1], // Default to first actual category
      description: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product) => {
    setSelectedProduct(product);
    setFormData({
      sku: product.sku,
      name: product.name,
      price: product.price.toString(),
      quantity: product.quantity.toString(),
      category: product.category,
      description: product.description || ''
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to retire this product from warehouse tracking?")) return;
    
    const loadingToast = toast.loading('Removing inventory item...');
    try {
      await productsApi.delete(id);
      toast.success('Product successfully deleted!', { id: loadingToast });
      fetchProducts();
    } catch (err) {
      console.error(err);
      toast.error('Failed to remove product.', { id: loadingToast });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Parse values
    const priceNum = parseFloat(formData.price);
    const qtyNum = parseInt(formData.quantity);
    
    if (isNaN(priceNum) || priceNum <= 0) {
      return toast.error("Price must be a valid positive number.");
    }
    if (isNaN(qtyNum) || qtyNum < 0) {
      return toast.error("Quantity must be a non-negative integer.");
    }

    const payload = {
      ...formData,
      price: priceNum,
      quantity: qtyNum
    };

    const loadingToast = toast.loading(selectedProduct ? 'Updating records...' : 'Registering catalog item...');
    try {
      if (selectedProduct) {
        await productsApi.update(selectedProduct.id, payload);
        toast.success('Product records updated!', { id: loadingToast });
      } else {
        await productsApi.create(payload);
        toast.success('New product catalog registered successfully!', { id: loadingToast });
      }
      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      console.error(err);
      const detail = err.response?.data?.detail || 'Operation failed. Verify unique SKU constraints.';
      toast.error(detail, { id: loadingToast });
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. HEADER CONTROL BOX */}
      <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold font-heading bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">Warehouse Inventory</h2>
          <p className="text-xs text-secondaryText">Manage catalog, track prices, and monitor stock warnings</p>
        </div>
        <button 
          onClick={handleOpenCreate}
          className="accent-button px-5 py-3 text-sm font-semibold flex items-center justify-center gap-2 hover:scale-[1.01]"
        >
          <Plus className="w-4.5 h-4.5" />
          Add Product
        </button>
      </div>

      {/* 2. SEARCH & FILTER DOCK */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Search */}
        <div className="relative md:col-span-2">
          <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search by product name, category, or SKU identifier..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full glass-input pl-12 text-sm"
          />
        </div>
        
        {/* Category Selector */}
        <div className="relative">
          <SlidersHorizontal className="absolute left-4 top-3.5 w-4.5 h-4.5 text-gray-400 pointer-events-none" />
          <select 
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full glass-input pl-11 pr-10 text-sm appearance-none cursor-pointer"
          >
            {categories.map(cat => (
              <option key={cat} value={cat} className="bg-[#141414] text-white">{cat}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-4 top-4 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* 3. INVENTORY TABLE DISPLAY */}
      {loading ? (
        <div className="glass-card p-8 space-y-4 animate-pulse rounded-2xl">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-12 bg-white/5 rounded-lg"></div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.01]">
                  <th className="py-4 px-6 text-xs uppercase font-semibold text-secondaryText tracking-wider font-heading">SKU</th>
                  <th className="py-4 px-6 text-xs uppercase font-semibold text-secondaryText tracking-wider font-heading">Product Name</th>
                  <th className="py-4 px-6 text-xs uppercase font-semibold text-secondaryText tracking-wider font-heading">Category</th>
                  <th className="py-4 px-6 text-xs uppercase font-semibold text-secondaryText tracking-wider font-heading text-right">Price</th>
                  <th className="py-4 px-6 text-xs uppercase font-semibold text-secondaryText tracking-wider font-heading text-center">Stock Level</th>
                  <th className="py-4 px-6 text-xs uppercase font-semibold text-secondaryText tracking-wider font-heading text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {products.map((product) => {
                  const isLowStock = product.quantity < 10;
                  return (
                    <motion.tr 
                      key={product.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-4 px-6 font-mono text-xs font-bold text-secondaryText">{product.sku}</td>
                      <td className="py-4 px-6 font-semibold text-white">
                        <div>
                          <p className="font-heading">{product.name}</p>
                          {product.description && (
                            <p className="text-[11px] text-secondaryText max-w-[280px] truncate font-normal mt-0.5">{product.description}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-xs font-medium text-secondaryText">{product.category}</td>
                      <td className="py-4 px-6 text-right font-semibold text-white font-mono">
                        ${product.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-col items-center justify-center gap-1.5">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold font-mono ${
                            isLowStock 
                              ? 'text-amber-400 bg-amber-500/10 border border-amber-500/20' 
                              : 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/10'
                          }`}>
                            {product.quantity} units
                          </span>
                          {isLowStock && (
                            <span className="flex items-center gap-0.5 text-[9px] text-amber-400 font-bold uppercase tracking-wider">
                              <AlertTriangle className="w-3 h-3" />
                              Low Stock
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-center">
                        <div className="flex items-center justify-center gap-3">
                          <button 
                            onClick={() => handleOpenEdit(product)}
                            className="p-2 bg-white/5 border border-white/5 rounded-lg text-gray-400 hover:text-white hover:border-[#6b62f2]/30 transition-all duration-300"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(product.id)}
                            className="p-2 bg-white/5 border border-white/5 rounded-lg text-gray-400 hover:text-rose-500 hover:border-rose-500/30 transition-all duration-300"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="glass-card p-12 text-center rounded-2xl flex flex-col items-center justify-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400">
            <Package className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-white">No Products Found</h4>
          <p className="text-secondaryText text-xs max-w-sm">No items match your search criteria. Try modifying your filters or create a new inventory product.</p>
        </div>
      )}

      {/* 4. CRUD DIALOG MODAL */}
      <ReusableModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={selectedProduct ? 'Update Product Catalog' : 'Add New Inventory Product'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            {/* SKU */}
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-semibold text-secondaryText uppercase tracking-wider mb-2 font-heading">SKU Code *</label>
              <input 
                type="text" 
                placeholder="e.g. QPU-V9"
                value={formData.sku}
                onChange={(e) => setFormData({...formData, sku: e.target.value})}
                required
                disabled={selectedProduct !== null}
                className="w-full glass-input text-sm font-mono placeholder:text-neutral-600 disabled:opacity-50"
              />
            </div>

            {/* Category */}
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-semibold text-secondaryText uppercase tracking-wider mb-2 font-heading">Category *</label>
              <select 
                value={formData.category}
                onChange={(e) => setFormData({...formData, category: e.target.value})}
                required
                className="w-full glass-input text-sm"
              >
                {categories.slice(1).map(cat => (
                  <option key={cat} value={cat} className="bg-[#141414] text-white">{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-secondaryText uppercase tracking-wider mb-2 font-heading">Product Name *</label>
            <input 
              type="text" 
              placeholder="e.g. Hyper-Coherence Qubit Module"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
              className="w-full glass-input text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Price */}
            <div>
              <label className="block text-xs font-semibold text-secondaryText uppercase tracking-wider mb-2 font-heading">Unit Price ($) *</label>
              <input 
                type="number" 
                step="0.01" 
                placeholder="0.00"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
                required
                className="w-full glass-input text-sm font-mono"
              />
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-xs font-semibold text-secondaryText uppercase tracking-wider mb-2 font-heading">Initial Stock Qty *</label>
              <input 
                type="number" 
                placeholder="0"
                value={formData.quantity}
                onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                required
                className="w-full glass-input text-sm font-mono"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-secondaryText uppercase tracking-wider mb-2 font-heading">Detailed Description</label>
            <textarea 
              rows="3" 
              placeholder="Describe processor capacity, power metrics, or physical specs..."
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="w-full glass-input text-sm resize-none"
            />
          </div>

          {/* Submit */}
          <div className="flex gap-3 justify-end pt-4 border-t border-white/5">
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
              {selectedProduct ? 'Save Changes' : 'Register Product'}
            </button>
          </div>
        </form>
      </ReusableModal>
    </div>
  );
}
