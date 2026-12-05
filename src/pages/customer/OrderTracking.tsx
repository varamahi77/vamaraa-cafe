import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, Clock, ChefHat, UtensilsCrossed, Package, ArrowLeft, RefreshCcw } from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import api from '../../services/api';

const STATUS_STEPS: { status: OrderStatus; label: string; description: string }[] = [
  { status: 'PLACED', label: 'Order Placed', description: 'Your order has been received by the cafe.' },
  { status: 'ACCEPTED', label: 'Order Accepted', description: 'Kitchen has accepted your order.' },
  { status: 'PREPARING', label: 'Preparing', description: 'Our chefs are crafting your items.' },
  { status: 'READY', label: 'Ready', description: 'Order is ready for server delivery or pickup.' },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', description: 'Server is bringing your order to your table.' },
  { status: 'SERVED', label: 'Served', description: 'Enjoy your meal! Payment confirmed.' }
];

export const OrderTracking: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrder = async () => {
    try {
      const res = await api.get(`/orders/${id}`);
      setOrder(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Order not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 5000); // Poll every 5s for real-time status update
    return () => clearInterval(interval);
  }, [id]);

  if (loading) {
    return <div className="min-h-[calc(100vh-5rem)] bg-stone-950 text-stone-500 flex items-center justify-center">Loading order tracking...</div>;
  }

  if (error || !order) {
    return (
      <div className="min-h-[calc(100vh-5rem)] bg-stone-950 text-stone-100 flex flex-col items-center justify-center p-4">
        <p className="text-red-400 font-semibold mb-4">{error || 'Order not found'}</p>
        <Link to="/orders" className="text-amber-500 hover:text-amber-400 font-semibold flex items-center space-x-2">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Orders</span>
        </Link>
      </div>
    );
  }

  const currentStepIndex = STATUS_STEPS.findIndex(s => s.status === order.orderStatus);

  return (
    <div className="bg-stone-950 text-stone-100 min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <Link to="/orders" className="text-xs text-stone-400 hover:text-amber-400 transition-colors flex items-center space-x-1 mb-2">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to My Orders</span>
            </Link>
            <h1 className="text-3xl font-extrabold tracking-tight text-stone-100">Order #{order.orderNumber}</h1>
          </div>
          <button
            onClick={fetchOrder}
            className="p-3 bg-stone-900 hover:bg-stone-800 border border-stone-800 rounded-xl text-stone-300 transition-colors flex items-center space-x-2"
          >
            <RefreshCcw className="w-4 h-4" />
            <span className="text-xs font-semibold">Refresh Status</span>
          </button>
        </div>

        {/* Timeline Status */}
        <div className="bg-stone-900 rounded-3xl border border-stone-800 p-8 shadow-xl space-y-8">
          <div className="flex items-center justify-between border-b border-stone-800 pb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Current Status</p>
              <h2 className="text-2xl font-bold text-amber-500 mt-1">{order.orderStatus.replace(/_/g, ' ')}</h2>
            </div>
            <div className="text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Payment Status</p>
              <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-bold ${order.paymentStatus === 'PAID' ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-600/20 text-amber-400 border border-amber-500/30'}`}>
                {order.paymentStatus}
              </span>
            </div>
          </div>

          <div className="space-y-6">
            {STATUS_STEPS.map((step, idx) => {
              const isCompleted = currentStepIndex >= idx;
              const isCurrent = currentStepIndex === idx;

              return (
                <div key={step.status} className="flex items-start space-x-4 relative">
                  {idx < STATUS_STEPS.length - 1 && (
                    <div className={`absolute left-5 top-10 w-0.5 h-12 ${currentStepIndex > idx ? 'bg-amber-600' : 'bg-stone-800'}`} />
                  )}
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold z-10 transition-all ${isCompleted ? 'bg-amber-600 text-white shadow-lg' : 'bg-stone-950 border border-stone-800 text-stone-600'}`}>
                    {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                  </div>
                  <div className="flex-1 pt-1">
                    <h3 className={`font-bold text-base ${isCurrent ? 'text-amber-400' : isCompleted ? 'text-stone-100' : 'text-stone-500'}`}>
                      {step.label}
                    </h3>
                    <p className="text-xs text-stone-400 mt-0.5">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Summary Details */}
        <div className="bg-stone-900 rounded-3xl border border-stone-800 p-8 shadow-xl space-y-6">
          <h2 className="text-xl font-bold text-stone-100 border-b border-stone-800 pb-4">Order Summary</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div>
              <p className="text-stone-400 font-medium">Order Type</p>
              <p className="font-bold text-stone-100 mt-1">{order.orderType.replace(/_/g, ' ')}</p>
            </div>
            {order.tableNumber && (
              <div>
                <p className="text-stone-400 font-medium">Table Number</p>
                <p className="font-bold text-stone-100 mt-1">Table #{order.tableNumber}</p>
              </div>
            )}
            <div>
              <p className="text-stone-400 font-medium">Assigned Server</p>
              <p className="font-bold text-stone-100 mt-1">{order.assignedServerName || 'Unassigned'}</p>
            </div>
          </div>

          <div className="border-t border-stone-800 pt-6 space-y-3">
            <h3 className="font-semibold text-stone-200">Items Ordered</h3>
            <div className="divide-y divide-stone-800">
              {order.items.map(item => (
                <div key={item.id} className="py-3 flex justify-between text-sm">
                  <span className="text-stone-300">{item.quantity}x {item.itemNameSnapshot}</span>
                  <span className="font-bold text-stone-100">₹{item.lineTotal.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-stone-800 pt-6 space-y-2 text-sm">
            <div className="flex justify-between text-stone-400">
              <span>Subtotal</span>
              <span>₹{order.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-stone-400">
              <span>Tax (5%)</span>
              <span>₹{order.taxAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-stone-100 pt-3 border-t border-stone-800">
              <span>Total Amount</span>
              <span className="text-amber-500">₹{order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
