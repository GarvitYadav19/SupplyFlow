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
import { IconField, iconInputClass, iconSelectClass } from '../components/IconField';
import { formatINR } from '../utils/format';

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
    <div className="space-y-5">
      <div className="page-actions">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold font-heading page-heading">Warehouse Inventory</h2>
          <p className="text-xs text-muted mt-1">Manage catalog, prices, and stock levels</p>
        </div>
        <button 
          onClick={handleOpenCreate}
          className="accent-button px-5 py-3 text-sm font-semibold flex items-center justify-center gap-2 shrink-0"
        >
          <Plus className="w-4.5 h-4.5" />
          Add Product
        </button>
      </div>

      {/* 2. SEARCH & FILTER DOCK */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <IconField icon={Search} className="md:col-span-2">
          <input
            type="text"
            placeholder="Search name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={iconInputClass()}
          />
        </IconField>
        <IconField icon={SlidersHorizontal}>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={iconSelectClass()}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <ChevronDown className="input-icon input-icon-right pointer-events-none" />
        </IconField>
      </div>

      {/* 3. INVENTORY TABLE DISPLAY */}
      {loading ? (
        <div className="glass-card p-8 space-y-4 animate-pulse rounded-2xl">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-12 bg-white/5 rounded-lg"></div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <>
        {/* Mobile card list */}
        <div className="mobile-card-list md:hidden">
          {products.map((product) => {
            const isLowStock = product.quantity < 10;
            return (
              <div key={product.id} className="mobile-data-card">
                <div className="flex justify-between items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-mono font-bold text-muted uppercase">{product.sku}</span>
                    <p className="font-semibold text-sm font-heading text-primary mt-0.5">{product.name}</p>
                    <p className="text-xs text-muted mt-0.5">{product.category}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-sm font-semibold text-primary">{formatINR(product.price, { maximumFractionDigits: 0 })}</p>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                      isLowStock
                        ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20'
                        : 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/15'
                    }`}>
                      {product.quantity} in stock
                    </span>
                  </div>
                </div>
                <div className="flex gap-2 mt-3 pt-3" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                  <button type="button" onClick={() => handleOpenEdit(product)} className="glass-button flex-1 py-2.5 text-xs font-semibold">
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(product.id)} className="glass-button flex-1 py-2.5 text-xs font-semibold text-rose-500">
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop table */}
        <div className="glass-card rounded-xl overflow-hidden table-desktop">
          <div className="data-table-wrap max-h-[min(70vh,640px)]">
            <table className="data-table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Product</th>
                  <th className="hidden sm:table-cell">Category</th>
                  <th className="text-right">Price</th>
                  <th className="text-center">Stock</th>
                  <th className="text-center w-24">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const isLowStock = product.quantity < 10;
                  return (
                    <motion.tr key={product.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                      <td className="font-mono text-xs font-semibold text-muted whitespace-nowrap">{product.sku}</td>
                      <td>
                        <p className="font-semibold font-heading text-sm text-primary">{product.name}</p>
                        {product.description && (
                          <p className="text-[11px] text-muted max-w-[220px] sm:max-w-[280px] truncate mt-0.5">{product.description}</p>
                        )}
                        <p className="text-[11px] text-muted sm:hidden mt-0.5">{product.category}</p>
                      </td>
                      <td className="hidden sm:table-cell text-sm text-secondary">{product.category}</td>
                      <td className="text-right font-mono text-sm font-semibold tabular-nums">
                        {formatINR(product.price, { maximumFractionDigits: 0 })}
                      </td>
                      <td className="text-center">
                        <div className="flex flex-col items-center gap-1">
                          <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono tabular-nums ${
                            isLowStock
                              ? 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20'
                              : 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/15'
                          }`}>
                            {product.quantity}
                          </span>
                          {isLowStock && (
                            <span className="flex items-center gap-0.5 text-[10px] text-amber-500 font-medium">
                              <AlertTriangle className="w-3 h-3" />
                              Low
                            </span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="flex items-center justify-center gap-2">
                          <button type="button" onClick={() => handleOpenEdit(product)} className="icon-btn" aria-label="Edit">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button type="button" onClick={() => handleDelete(product.id)} className="icon-btn icon-btn--danger" aria-label="Delete">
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
        </>
      ) : (
        <div className="glass-card p-12 text-center rounded-2xl flex flex-col items-center justify-center space-y-3">
          <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400">
            <Package className="w-6 h-6" />
          </div>
          <h4 className="font-bold text-primary">No Products Found</h4>
          <p className="text-muted text-xs max-w-sm">No items match your filters. Adjust search or add a product.</p>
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
              <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-2 font-heading">Unit Price (₹) *</label>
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
              {selectedProduct ? 'Save Changes' : 'Register Product'}
            </button>
          </div>
        </form>
      </ReusableModal>
    </div>
  );
}
