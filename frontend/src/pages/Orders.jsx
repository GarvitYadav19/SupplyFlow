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

  // Format currency
  const formatUSD = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val);
  };

  return (
    <div className="space-y-6">
      {/* 1. HEADER INFO */}
      <div>
        <h2 className="text-2xl font-bold font-heading bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">Order Fulfillment Desk</h2>
        <p className="text-xs text-secondaryText">Process client transactions, track invoice history, and review dispatches</p>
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
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="p-5 border-b border-white/5 flex items-center justify-between">
                <h3 className="font-bold text-sm font-heading tracking-wide uppercase text-secondaryText">Transaction Ledgers</h3>
                <span className="px-2.5 py-1 text-xs font-semibold bg-white/5 border border-white/5 rounded-full">{orders.length} Dispatches</span>
              </div>
              
              {orders.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/5 bg-white/[0.01]">
                        <th className="py-4 px-6 text-xs uppercase font-semibold text-secondaryText tracking-wider font-heading">Invoice ID</th>
                        <th className="py-4 px-6 text-xs uppercase font-semibold text-secondaryText tracking-wider font-heading">Corporate Client</th>
                        <th className="py-4 px-6 text-xs uppercase font-semibold text-secondaryText tracking-wider font-heading">Timestamp</th>
                        <th className="py-4 px-6 text-xs uppercase font-semibold text-secondaryText tracking-wider font-heading text-right">Total Amount</th>
                        <th className="py-4 px-6 text-xs uppercase font-semibold text-secondaryText tracking-wider font-heading text-center">Status</th>
                        <th className="py-4 px-6 text-xs uppercase font-semibold text-secondaryText tracking-wider font-heading text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {orders.map((order) => (
                        <tr 
                          key={order.id} 
                          className="hover:bg-white/[0.015] transition-all cursor-pointer group"
                        >
                          <td 
                            onClick={() => handleOpenDetails(order)}
                            className="py-4 px-6 font-mono text-xs font-bold text-[#6b62f2]"
                          >
                            #SF-{(1000 + order.id).toString()}
                          </td>
                          <td 
                            onClick={() => handleOpenDetails(order)}
                            className="py-4 px-6"
                          >
                            <div>
                              <p className="font-semibold text-white font-heading">{order.customer_name}</p>
                              <p className="text-[10px] text-secondaryText">{order.customer_email}</p>
                            </div>
                          </td>
                          <td 
                            onClick={() => handleOpenDetails(order)}
                            className="py-4 px-6 text-xs text-secondaryText font-medium"
                          >
                            {new Date(order.created_at).toLocaleDateString()}
                          </td>
                          <td 
                            onClick={() => handleOpenDetails(order)}
                            className="py-4 px-6 text-right font-semibold text-white font-mono"
                          >
                            {formatUSD(order.total_amount)}
                          </td>
                          <td 
                            onClick={() => handleOpenDetails(order)}
                            className="py-4 px-6 text-center"
                          >
                            <OrderStatusBadge status={order.status} />
                          </td>
                          <td className="py-4 px-6 text-center">
                            <div className="flex items-center justify-center">
                              <button 
                                onClick={(e) => { e.stopPropagation(); handleDeleteOrder(order.id); }}
                                className="p-2 bg-white/5 border border-white/5 rounded-lg text-gray-400 hover:text-rose-500 hover:border-rose-500/20 transition-all duration-300 opacity-0 group-hover:opacity-100"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h4 className="font-bold text-white">No Order History Found</h4>
                  <p className="text-secondaryText text-xs max-w-sm">No ledger entries registered yet. Draft your first corporate shipment from the Sales Desk Terminal.</p>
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
                  <h3 className="font-bold text-md font-heading text-white">Sales Desk Terminal</h3>
                </div>

                <form onSubmit={handleSubmitOrder} className="space-y-5">
                  {/* Select Corporate Client */}
                  <div>
                    <label className="block text-xs font-semibold text-secondaryText uppercase tracking-wider mb-2 font-heading">Corporate Buyer *</label>
                    {customers.length > 0 ? (
                      <div className="relative">
                        <User className="absolute left-4 top-3.5 w-4.5 h-4.5 text-gray-400 pointer-events-none" />
                        <select 
                          value={selectedCustomerId}
                          onChange={(e) => setSelectedCustomerId(e.target.value)}
                          required
                          className="w-full glass-input pl-11 pr-10 text-sm appearance-none cursor-pointer"
                        >
                          {customers.map(c => (
                            <option key={c.id} value={c.id} className="bg-[#141414] text-white">{c.name} ({c.email})</option>
                          ))}
                        </select>
                      </div>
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
                          <div key={idx} className="flex gap-2 items-center">
                            {/* Product Selector */}
                            <div className="flex-1">
                              <select 
                                value={item.product_id}
                                onChange={(e) => handleItemChange(idx, 'product_id', e.target.value)}
                                required
                                className="w-full glass-input text-xs appearance-none py-2 px-3"
                              >
                                <option value="" className="bg-[#141414] text-gray-500">Select Product...</option>
                                {products.map(p => (
                                  <option key={p.id} value={p.id} disabled={p.quantity === 0} className="bg-[#141414] text-white">
                                    {p.name} (${p.price} | {p.quantity} left)
                                  </option>
                                ))}
                              </select>
                            </div>

                            {/* Quantity */}
                            <div className="w-20">
                              <input 
                                type="number" 
                                placeholder="Qty"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => handleItemChange(idx, 'quantity', parseInt(e.target.value) || 1)}
                                required
                                className={`w-full glass-input text-xs text-center py-2 px-1 font-mono ${
                                  isStockInsufficient ? 'border-rose-500/50 bg-rose-500/5 text-rose-400' : ''
                                }`}
                              />
                            </div>

                            {/* Trash Delete */}
                            <button
                              type="button"
                              onClick={() => handleRemoveItemRow(idx)}
                              disabled={orderItems.length === 1}
                              className="p-2 bg-white/5 border border-white/5 rounded-lg text-gray-400 hover:text-rose-500 disabled:opacity-30 disabled:hover:text-gray-400"
                            >
                              <MinusCircle className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Summary calculations */}
                  <div className="p-4 rounded-xl bg-white/[0.015] border border-white/5 space-y-2 mt-4 shrink-0">
                    <div className="flex justify-between text-xs text-secondaryText">
                      <span>Line Items Count</span>
                      <span className="font-semibold text-white">{orderItems.length} items</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold border-t border-white/5 pt-2">
                      <span className="text-white">Estimated Total</span>
                      <span className="text-[#6b62f2] font-mono text-base">{formatUSD(calculateTotal())}</span>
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
            <div className="grid grid-cols-2 gap-6 p-5 rounded-2xl bg-white/[0.015] border border-white/5">
              <div>
                <span className="text-[10px] text-secondaryText uppercase tracking-widest font-heading font-bold">Billing Corporate</span>
                <h4 className="font-bold text-white font-heading text-sm mt-1">{selectedOrder.customer_name}</h4>
                <p className="text-xs text-secondaryText mt-0.5">{selectedOrder.customer_email}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-secondaryText uppercase tracking-widest font-heading font-bold">Ledger Log</span>
                <p className="font-mono text-sm font-bold text-[#6b62f2] mt-1">#SF-{(1000 + selectedOrder.id).toString()}</p>
                <p className="text-[10px] text-secondaryText mt-0.5">{new Date(selectedOrder.created_at).toLocaleString()}</p>
              </div>
            </div>

            {/* Line items checklist */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-secondaryText mb-3 font-heading">Shipment Log Items</h4>
              <div className="glass-card rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/5 bg-white/[0.01]">
                      <th className="py-3 px-4 font-semibold text-secondaryText">SKU</th>
                      <th className="py-3 px-4 font-semibold text-secondaryText">Product Description</th>
                      <th className="py-3 px-4 font-semibold text-secondaryText text-center">Quantity</th>
                      <th className="py-3 px-4 font-semibold text-secondaryText text-right">Unit Price</th>
                      <th className="py-3 px-4 font-semibold text-secondaryText text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono">
                    {selectedOrder.items.map((item) => (
                      <tr key={item.id} className="hover:bg-white/[0.01] transition-colors">
                        <td className="py-3 px-4 text-secondaryText font-bold">{item.product_sku || 'DELETED'}</td>
                        <td className="py-3 px-4 font-sans text-white font-medium">{item.product_name || 'Deleted Product Record'}</td>
                        <td className="py-3 px-4 text-center text-white">{item.quantity}</td>
                        <td className="py-3 px-4 text-right text-secondaryText">{formatUSD(item.price)}</td>
                        <td className="py-3 px-4 text-right text-white font-bold">{formatUSD(item.price * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Total invoice details */}
            <div className="flex justify-between items-center pt-4 border-t border-white/5">
              <div>
                <span className="block text-[10px] text-secondaryText uppercase tracking-widest font-heading font-semibold">Ledger Status</span>
                <OrderStatusBadge status={selectedOrder.status} />
              </div>
              <div className="text-right">
                <span className="block text-[10px] text-secondaryText uppercase tracking-widest font-heading font-semibold">Final Invoiced Total</span>
                <span className="text-lg font-bold font-mono text-[#6b62f2]">{formatUSD(selectedOrder.total_amount)}</span>
              </div>
            </div>
          </div>
        )}
      </ReusableModal>
    </div>
  );
}
