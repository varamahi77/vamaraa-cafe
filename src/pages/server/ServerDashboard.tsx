import React, { useEffect, useState } from 'react';
import { UtensilsCrossed, CheckCircle2, Truck, Clock } from 'lucide-react';
import { Order } from '../../types';
import api from '../../services/api';

export const ServerDashboard: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchServerOrders = async () => {
    try {
      const res = await api.get('/server/orders/ready');
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching server orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServerOrders();
    const interval = setInterval(fetchServerOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (id: string, action: 'out-for-delivery' | 'served') => {
    try {
      await api.patch(`/server/orders/${id}/${action}`);
      fetchServerOrders();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to update delivery status');
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-stone-950 text-stone-500 flex items-center justify-center">Loading server dashboard...</div>;
  }

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-stone-950 text-stone-100 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between border-b border-stone-800 pb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-600 flex items-center justify-center text-white shadow-xl">
              <UtensilsCrossed className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-stone-100">Server Delivery Portal</h1>
              <p className="text-sm text-stone-400">Ready orders awaiting table delivery</p>
            </div>
          </div>
          <button
            onClick={fetchServerOrders}
            className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 border border-stone-800 rounded-xl text-stone-300 text-xs font-semibold transition-colors"
          >
            Refresh Deliveries
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-24 bg-stone-900 rounded-3xl border border-stone-800 shadow-xl">
            <UtensilsCrossed className="w-16 h-16 text-stone-600 mx-auto mb-4" />
            <p className="text-stone-300 font-bold text-lg">No ready orders waiting for delivery.</p>
            <p className="text-xs text-stone-500 mt-1">Orders marked ready by kitchen will appear here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {orders.map(order => (
              <div key={order.id} className="bg-stone-900 rounded-3xl border border-stone-800 p-6 shadow-xl flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-start border-b border-stone-800 pb-4">
                    <div>
                      <h3 className="text-xl font-extrabold text-stone-100">#{order.orderNumber}</h3>
                      <p className="text-xs text-amber-500 font-bold mt-0.5">
                        {order.orderType} {order.tableNumber ? `• Table #${order.tableNumber}` : ''}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-600/20 text-amber-400 border border-amber-500/30">
                      {order.orderStatus.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Items to Deliver</p>
                    <div className="divide-y divide-stone-800">
                      {order.items.map(item => (
                        <div key={item.id} className="py-2 flex justify-between text-sm">
                          <span className="text-stone-200 font-medium">{item.quantity}x {item.itemNameSnapshot}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-800">
                  {order.orderStatus === 'READY' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'out-for-delivery')}
                      className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl text-xs transition-colors shadow-md flex items-center justify-center space-x-2"
                    >
                      <Truck className="w-4 h-4" />
                      <span>Mark Out for Delivery</span>
                    </button>
                  )}
                  {order.orderStatus === 'OUT_FOR_DELIVERY' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'served')}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs transition-colors shadow-md flex items-center justify-center space-x-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Mark Served & Paid</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
