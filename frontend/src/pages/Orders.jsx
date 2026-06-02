import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ShoppingCart, 
  Plus, 
  Trash2, 
  FileText, 
  ChevronRight, 
  PlusCircle, 
  MinusCircle, 
  CheckCircle,
  Clock,
  Sparkles,
  User,
  Package
} from 'lucide-react';
import toast from 'react-hot-toast';
import { ordersApi, productsApi, customersApi } from '../services/api';
import ReusableModal from '../components/ReusableModal';
import OrderStatusBadge from '../components/OrderStatusBadge';
import { IconField, iconSelectClass } from '../components/IconField';
import { formatINR } from '../utils/format';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal details
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  // New Order Draft State
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [orderItems, setOrderItems] = useState([
    { product_id: '', quantity: 1 }
  ]);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [ordersRes, productsRes, customersRes] = await Promise.all([
        ordersApi.getAll(),
        productsApi.getAll(),
        customersApi.getAll()
      ]);
      setOrders(ordersRes.data);
      setProducts(productsRes.data);
      setCustomers(customersRes.data);
      
      // Auto pre-select first customer for convenience
      if (customersRes.data.length > 0) {
        setSelectedCustomerId(customersRes.data[0].id.toString());
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load active workspace billing registries.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetails = (order) => {
    setSelectedOrder(order);
    setIsDetailsOpen(true);
  };

  const handleAddItemRow = () => {
    setOrderItems([...orderItems, { product_id: '', quantity: 1 }]);
  };

  const handleRemoveItemRow = (idx) => {
    if (orderItems.length === 1) return;
    const next = [...orderItems];
    next.splice(idx, 1);
    setOrderItems(next);
  };

  const handleItemChange = (idx, field, value) => {
    const next = [...orderItems];
    next[idx][field] = value;
    setOrderItems(next);
  };

  const calculateTotal = () => {
    let subtotal = 0;
    orderItems.forEach(item => {
      if (!item.product_id) return;
      const product = products.find(p => p.id === parseInt(item.product_id));
      if (product) {
        subtotal += product.price * parseInt(item.quantity || 0);
      }
    });
    return subtotal;
  };

  const handleDeleteOrder = async (id) => {
    if (!window.confirm("Are you sure you want to cancel and delete this order history? Warehouse stock levels will be auto-replenished!")) return;
    
    const loadingToast = toast.loading('Reverting transaction and restocking items...');
    try {
      await ordersApi.delete(id);
      toast.success('Order cancelled and inventory restocked!', { id: loadingToast });
      fetchInitialData();
    } catch (err) {
      console.error(err);
      toast.error('Failed to revert transaction.', { id: loadingToast });
    }
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    if (!selectedCustomerId) {
      return toast.error("Please select or register a corporate buyer first.");
    }

    // Validate Items list
    const parsedItems = [];
    let validationFailed = false;

    for (let i = 0; i < orderItems.length; i++) {
      const item = orderItems[i];
      if (!item.product_id) {
        toast.error(`Please select a product for line item row #${i + 1}`);
        validationFailed = true;
        break;
      }

      const pId = parseInt(item.product_id);
      const qty = parseInt(item.quantity);
      
      if (isNaN(qty) || qty <= 0) {
        toast.error(`Quantity in row #${i + 1} must be positive.`);
        validationFailed = true;
        break;
      }

      // Live stock checking
      const product = products.find(p => p.id === pId);
      if (product && product.quantity < qty) {
        toast.error(`Insufficient stock for '${product.name}' in row #${i + 1}. Available: ${product.quantity}, Requested: ${qty}`);
        validationFailed = true;
        break;
      }

      parsedItems.push({ product_id: pId, quantity: qty });
    }

    if (validationFailed) return;

    const payload = {
      customer_id: parseInt(selectedCustomerId),
      items: parsedItems
    };

    const loadingToast = toast.loading('Processing invoice ledger...');
    try {
      await ordersApi.create(payload);
      toast.success('Transaction processed! Warehouse dispatched.', { id: loadingToast });
      
      // Reset creator drawer
      setOrderItems([{ product_id: '', quantity: 1 }]);
      fetchInitialData();
    } catch (err) {
      console.error(err);
      const detail = err.response?.data?.detail || 'Transaction failed. Verify inventory levels.';
      toast.error(detail, { id: loadingToast });
    }
  };

  const formatCurrency = (val) => formatINR(val);

  return (
    <div className="space-y-6">
      {/* 1. HEADER INFO */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold font-heading page-heading">Orders</h2>
        <p className="text-xs text-muted mt-1">Transactions, invoices, and fulfillment</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
          <div className="lg:col-span-2 h-[450px] bg-white/5 rounded-2xl"></div>
          <div className="h-[450px] bg-white/5 rounded-2xl"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* 2. ORDER HISTORY LIST TABLE (LEFT) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="glass-card rounded-xl overflow-hidden">
              <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <h3 className="font-semibold text-sm font-heading text-primary">Order history</h3>
                <span className="px-2.5 py-0.5 text-xs font-medium rounded-full text-muted" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>{orders.length} total</span>
              </div>
              
              {orders.length > 0 ? (
                <>
                {/* Mobile order cards */}
                <div className="mobile-card-list md:hidden">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="mobile-data-card cursor-pointer"
                      onClick={() => handleOpenDetails(order)}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <span className="font-mono text-xs font-semibold text-accent">#SF-{(1000 + order.id).toString()}</span>
                          <p className="font-semibold text-sm text-primary mt-0.5 truncate">{order.customer_name}</p>
                          <p className="text-[11px] text-muted">{new Date(order.created_at).toLocaleDateString('en-IN')}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono text-sm font-semibold">{formatCurrency(order.total_amount)}</p>
                          <div className="mt-1"><OrderStatusBadge status={order.status} /></div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); handleDeleteOrder(order.id); }}
                        className="mt-3 w-full glass-button py-2.5 text-xs font-semibold text-rose-500"
                      >
                        Cancel order
                      </button>
                    </div>
                  ))}
                </div>

                <div className="table-desktop data-table-wrap max-h-[min(60vh,520px)]">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Invoice</th>
                        <th>Customer</th>
                        <th className="hidden md:table-cell">Date</th>
                        <th className="text-right">Total</th>
                        <th className="text-center">Status</th>
                        <th className="text-center w-16"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.id} className="group cursor-pointer" onClick={() => handleOpenDetails(order)}>
                          <td className="font-mono text-xs font-semibold text-accent whitespace-nowrap">
                            #SF-{(1000 + order.id).toString()}
                          </td>
                          <td>
                            <p className="font-semibold text-sm font-heading text-primary">{order.customer_name}</p>
                            <p className="text-[11px] text-muted truncate max-w-[140px] sm:max-w-none">{order.customer_email}</p>
                            <p className="text-[11px] text-muted md:hidden mt-0.5">{new Date(order.created_at).toLocaleDateString()}</p>
                          </td>
                          <td className="hidden md:table-cell text-sm text-secondary whitespace-nowrap">
                            {new Date(order.created_at).toLocaleDateString('en-IN')}
                          </td>
                          <td className="text-right font-mono text-sm font-semibold tabular-nums">
                            {formatCurrency(order.total_amount)}
                          </td>
                          <td className="text-center">
                            <OrderStatusBadge status={order.status} />
                          </td>
                          <td className="text-center" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => handleDeleteOrder(order.id)}
                              className="icon-btn icon-btn--danger md:opacity-0 md:group-hover:opacity-100 transition-opacity mx-auto"
                              aria-label="Delete order"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                </>
              ) : (
                <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-primary">No orders yet</h4>
                  <p className="text-muted text-xs max-w-sm">Create your first order using the form on the right.</p>
                </div>
              )}
            </div>
          </div>

          {/* 3. SALES DESK INVOICE CREATOR (RIGHT) */}
          <div className="space-y-4">
            <div className="glass-card rounded-2xl p-6 relative overflow-hidden flex flex-col justify-between">
              {/* Soft purple accent background glow */}
              <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-[#6b62f2]/5 filter blur-2xl pointer-events-none"></div>

              <div>
                <div className="flex items-center gap-2 mb-6">
                  <ShoppingCart className="w-5 h-5 text-[#6b62f2]" />
                  <h3 className="font-bold text-sm font-heading text-primary">New order</h3>
                </div>

                <form onSubmit={handleSubmitOrder} className="space-y-5">
                  {/* Select Corporate Client */}
                  <div>
                    <label className="block text-xs font-semibold text-muted uppercase tracking-wider mb-2 font-heading">Customer *</label>
                    {customers.length > 0 ? (
                      <IconField icon={User}>
                        <select
                          value={selectedCustomerId}
                          onChange={(e) => setSelectedCustomerId(e.target.value)}
                          required
                          className={iconSelectClass()}
                        >
                          {customers.map((c) => (
                            <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                          ))}
                        </select>
                      </IconField>
                    ) : (
                      <div className="text-xs text-rose-400 font-semibold p-3 rounded-lg bg-rose-500/5 border border-rose-500/10">
                        No customers found! Please register a client before drafting.
                      </div>
                    )}
                  </div>

                  {/* Multi Item list */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="block text-xs font-semibold text-secondaryText uppercase tracking-wider font-heading">Shipment Items *</label>
                      <button 
                        type="button" 
                        onClick={handleAddItemRow}
                        className="text-xs font-bold text-[#6b62f2] hover:text-[#8b5cf6] transition-colors flex items-center gap-1"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        Add Line Item
                      </button>
                    </div>

                    <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                      {orderItems.map((item, idx) => {
                        const product = products.find(p => p.id === parseInt(item.product_id));
                        const isStockInsufficient = product && product.quantity < item.quantity;
                        
                        return (
                          <div key={idx} className="order-line-item">
                            {/* Product Selector */}
                            <div className="flex-1 w-full min-w-0">
                              <select 
                                value={item.product_id}
                                onChange={(e) => handleItemChange(idx, 'product_id', e.target.value)}
                                required
                                className="w-full glass-input text-xs appearance-none py-2.5 px-3 min-h-[44px]"
                              >
                                <option value="" className="bg-[#141414] text-gray-500">Select Product...</option>
                                {products.map(p => (
                                  <option key={p.id} value={p.id} disabled={p.quantity === 0} className="bg-[#141414] text-white">
                                    {p.name} ({formatINR(p.price, { maximumFractionDigits: 0 })} | {p.quantity} left)
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="order-line-item__qty-row">
                              {/* Quantity */}
                              <div className="w-full sm:w-20">
                                <input 
                                  type="number" 
                                  placeholder="Qty"
                                  min="1"
                                  value={item.quantity}
                                  onChange={(e) => handleItemChange(idx, 'quantity', parseInt(e.target.value) || 1)}
                                  required
                                  className={`w-full glass-input text-xs text-center py-2.5 px-2 font-mono min-h-[44px] ${
                                    isStockInsufficient ? 'border-rose-500/50 bg-rose-500/5 text-rose-400' : ''
                                  }`}
                                />
                              </div>

                              {/* Remove row */}
                              <button
                                type="button"
                                onClick={() => handleRemoveItemRow(idx)}
                                disabled={orderItems.length === 1}
                                className="icon-btn icon-btn--danger shrink-0 disabled:opacity-30"
                                aria-label="Remove line item"
                              >
                                <MinusCircle className="w-4.5 h-4.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Summary calculations */}
                  <div className="p-4 rounded-xl space-y-2 mt-4 shrink-0" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
                    <div className="flex justify-between text-xs text-muted">
                      <span>Line items</span>
                      <span className="font-semibold text-primary">{orderItems.length}</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold pt-2" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                      <span className="text-primary">Total</span>
                      <span className="text-accent font-mono">{formatCurrency(calculateTotal())}</span>
                    </div>
                  </div>

                  {/* Submit dispatch button */}
                  <button 
                    type="submit"
                    disabled={products.length === 0 || customers.length === 0}
                    className="accent-button w-full py-3 text-xs font-bold flex items-center justify-center gap-2 mt-4 disabled:opacity-40 disabled:hover:scale-100"
                  >
                    <CheckCircle className="w-4.5 h-4.5 text-amber-300" />
                    Process & Dispatch Order
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. ORDER HISTORY DETAILS DIALOG (MODAL) */}
      <ReusableModal
        isOpen={isDetailsOpen}
        onClose={() => setIsDetailsOpen(false)}
        title="Transaction Invoice details"
        maxWidth="max-w-2xl"
      >
        {selectedOrder && (
          <div className="space-y-6">
            {/* Upper invoice metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl" style={{ background: 'var(--bg-input)', border: '1px solid var(--border-subtle)' }}>
              <div>
                <span className="text-[10px] text-muted uppercase tracking-widest font-heading font-bold">Customer</span>
                <h4 className="font-bold text-primary font-heading text-sm mt-1">{selectedOrder.customer_name}</h4>
                <p className="text-xs text-muted mt-0.5">{selectedOrder.customer_email}</p>
              </div>
              <div className="text-right sm:text-right">
                <span className="text-[10px] text-muted uppercase tracking-widest font-heading font-bold">Invoice</span>
                <p className="font-mono text-sm font-bold text-accent mt-1">#SF-{(1000 + selectedOrder.id).toString()}</p>
                <p className="text-[10px] text-muted mt-0.5">{new Date(selectedOrder.created_at).toLocaleString('en-IN')}</p>
              </div>
            </div>

            {/* Line items checklist */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted mb-3 font-heading">Line items</h4>
              <div className="data-table-wrap rounded-xl overflow-hidden" style={{ border: '1px solid var(--border-subtle)' }}>
                <table className="data-table text-xs">
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Product</th>
                      <th className="text-center">Qty</th>
                      <th className="text-right">Unit</th>
                      <th className="text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items.map((item) => (
                      <tr key={item.id}>
                        <td className="font-mono text-muted font-semibold">{item.product_sku || '—'}</td>
                        <td className="font-medium text-primary">{item.product_name || 'Removed'}</td>
                        <td className="text-center tabular-nums">{item.quantity}</td>
                        <td className="text-right text-muted tabular-nums">{formatCurrency(item.price)}</td>
                        <td className="text-right font-semibold tabular-nums">{formatCurrency(item.price * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Total invoice details */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
              <div>
                <span className="block text-[10px] text-muted uppercase tracking-widest font-heading font-semibold">Status</span>
                <OrderStatusBadge status={selectedOrder.status} />
              </div>
              <div className="text-right">
                <span className="block text-[10px] text-muted uppercase tracking-widest font-heading font-semibold">Total</span>
                <span className="text-lg font-bold font-mono text-accent">{formatCurrency(selectedOrder.total_amount)}</span>
              </div>
            </div>
          </div>
        )}
      </ReusableModal>
    </div>
  );
}
