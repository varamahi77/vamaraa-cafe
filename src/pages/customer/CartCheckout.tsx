import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Plus, Minus, ArrowRight, Utensils, Coffee, CheckCircle2 } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { CafeTable, Order } from '../../types';
import api from '../../services/api';

export const CartCheckout: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, clearCart, subtotal, taxAmount, totalAmount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [orderType, setOrderType] = useState<'DINE_IN' | 'TAKEAWAY'>('DINE_IN');
  const [tables, setTables] = useState<CafeTable[]>([]);
  const [selectedTableId, setSelectedTableId] = useState<string>('');
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'ONLINE'>('CASH');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTables = async () => {
      try {
        const res = await api.get('/tables');
        setTables(res.data.filter((t: CafeTable) => t.status === 'AVAILABLE'));
      } catch (err) {
        console.error('Error fetching tables', err);
      }
    };
    fetchTables();
  }, []);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (cart.length === 0) return;
    if (orderType === 'DINE_IN' && !selectedTableId) {
      setError('Please select an available cafe table for dine-in orders');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        items: cart.map(ci => ({ menuItemId: ci.menuItemId, quantity: ci.quantity })),
        orderType,
        tableId: orderType === 'DINE_IN' ? selectedTableId : undefined,
        specialInstructions,
        paymentMethod
      };

      const res = await api.post('/orders', payload);
      const newOrder: Order = res.data;
      clearCart();
      navigate(`/orders/${newOrder.id}/tracking`);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-stone-950 text-stone-100 flex flex-col items-center justify-center py-12 px-4">
        <div className="w-20 h-20 rounded-3xl bg-stone-900 border border-stone-800 flex items-center justify-center text-stone-500 mb-6 shadow-xl">
          <ShoppingCart className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-stone-100">Your cart is empty</h2>
        <p className="mt-2 text-sm text-stone-400 mb-8">Discover our artisan menu and add items to your cart</p>
        <button
          onClick={() => navigate('/menu')}
          className="px-8 py-3.5 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl shadow-lg transition-colors flex items-center space-x-2"
        >
          <span>Explore Menu</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div className="bg-stone-950 text-stone-100 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-stone-100 mb-8">Checkout & Shopping Cart</h1>

        {error && (
          <div className="mb-6 bg-red-950/50 border border-red-800 text-red-300 px-4 py-3 rounded-xl text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Cart Items List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-stone-900 rounded-3xl border border-stone-800 p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-stone-100 border-b border-stone-800 pb-4">Cart Items ({cart.length})</h2>

              <div className="divide-y divide-stone-800">
                {cart.map(item => (
                  <div key={item.menuItemId} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center space-x-4">
                      <img src={item.menuItem.imageUrl} alt={item.menuItem.name} className="w-16 h-16 rounded-2xl object-cover border border-stone-800" />
                      <div>
                        <h3 className="font-bold text-stone-100">{item.menuItem.name}</h3>
                        <p className="text-xs text-amber-500 font-semibold mt-1">₹{item.menuItem.price.toFixed(2)} each</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-6">
                      <div className="flex items-center space-x-3 bg-stone-950 border border-stone-800 rounded-xl px-3 py-1.5">
                        <button
                          onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                          className="text-stone-400 hover:text-stone-200"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-bold text-sm w-6 text-center">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                          className="text-stone-400 hover:text-stone-200"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <span className="font-bold text-stone-100 w-24 text-right">
                        ₹{(item.menuItem.price * item.quantity).toFixed(2)}
                      </span>

                      <button
                        onClick={() => removeFromCart(item.menuItemId)}
                        className="text-stone-500 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Order Configuration & Checkout Form */}
          <div className="space-y-6">
            <div className="bg-stone-900 rounded-3xl border border-stone-800 p-6 shadow-xl space-y-6">
              <h2 className="text-xl font-bold text-stone-100 border-b border-stone-800 pb-4">Order Details</h2>

              <form onSubmit={handleCheckout} className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-3">Order Type</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setOrderType('DINE_IN')}
                      className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-all flex items-center justify-center space-x-2 ${orderType === 'DINE_IN' ? 'bg-amber-600 border-amber-500 text-white shadow-md' : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'}`}
                    >
                      <Utensils className="w-4 h-4" />
                      <span>Dine-In</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderType('TAKEAWAY')}
                      className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-all flex items-center justify-center space-x-2 ${orderType === 'TAKEAWAY' ? 'bg-amber-600 border-amber-500 text-white shadow-md' : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'}`}
                    >
                      <Coffee className="w-4 h-4" />
                      <span>Takeaway</span>
                    </button>
                  </div>
                </div>

                {orderType === 'DINE_IN' && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Select Cafe Table</label>
                    <select
                      value={selectedTableId}
                      onChange={e => setSelectedTableId(e.target.value)}
                      required={orderType === 'DINE_IN'}
                      className="w-full bg-stone-950 border border-stone-800 rounded-xl px-4 py-3 text-stone-100 text-sm focus:outline-none focus:border-amber-500"
                    >
                      <option value="">-- Choose available table --</option>
                      {tables.map(t => (
                        <option key={t.id} value={t.id}>
                          Table #{t.tableNumber} (Capacity: {t.capacity})
                        </option>
                      ))}
                    </select>
                    {tables.length === 0 && (
                      <p className="mt-2 text-xs text-amber-500">No tables marked available. Admin can add tables in Admin Dashboard.</p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2">Special Instructions (Optional)</label>
                  <textarea
                    rows={3}
                    value={specialInstructions}
                    onChange={e => setSpecialInstructions(e.target.value)}
                    placeholder="E.g. Extra hot coffee, less sugar..."
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl p-4 text-stone-100 text-sm placeholder-stone-600 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-400 mb-3">Payment Method</label>
                  <div className="grid grid-cols-3 gap-3">
                    {['CASH', 'CARD', 'ONLINE'].map(method => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method as any)}
                        className={`py-2.5 rounded-xl text-xs font-semibold border transition-all ${paymentMethod === method ? 'bg-amber-600 border-amber-500 text-white shadow-md' : 'bg-stone-950 border-stone-800 text-stone-400 hover:text-stone-200'}`}
                      >
                        {method}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-800 space-y-3">
                  <div className="flex justify-between text-sm text-stone-400">
                    <span>Subtotal</span>
                    <span className="font-semibold text-stone-200">₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-stone-400">
                    <span>Tax (5%)</span>
                    <span className="font-semibold text-stone-200">₹{taxAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-stone-100 pt-2 border-t border-stone-800">
                    <span>Total Amount</span>
                    <span className="text-amber-500">₹{totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl shadow-xl transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  <span>{loading ? 'Placing Order...' : 'Place Order'}</span>
                  <CheckCircle2 className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
