import React, { useEffect, useState } from 'react';
import { ChefHat, Clock, CheckCircle2, Utensils, AlertCircle } from 'lucide-react';
import { Order } from '../../types';
import api from '../../services/api';

export const KitchenDashboard: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchKitchenOrders = async () => {
    try {
      const res = await api.get('/kitchen/orders');
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching kitchen orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchKitchenOrders();
    const interval = setInterval(fetchKitchenOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (id: string, action: 'accept' | 'preparing' | 'ready') => {
    try {
      await api.patch(`/kitchen/orders/${id}/${action}`);
      fetchKitchenOrders();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to update order status');
    }
  };

  if (loading) {
    return <div className="min-h-screen bg-stone-950 text-stone-500 flex items-center justify-center">Loading kitchen dashboard...</div>;
  }

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-stone-950 text-stone-100 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between border-b border-stone-800 pb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-600 flex items-center justify-center text-white shadow-xl">
              <ChefHat className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-stone-100">Kitchen Display System</h1>
              <p className="text-sm text-stone-400">Live order queue for culinary staff</p>
            </div>
          </div>
          <button
            onClick={fetchKitchenOrders}
            className="px-4 py-2.5 bg-stone-900 hover:bg-stone-800 border border-stone-800 rounded-xl text-stone-300 text-xs font-semibold transition-colors"
          >
            Refresh Queue
          </button>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-24 bg-stone-900 rounded-3xl border border-stone-800 shadow-xl">
            <ChefHat className="w-16 h-16 text-stone-600 mx-auto mb-4" />
            <p className="text-stone-300 font-bold text-lg">Kitchen queue is clear!</p>
            <p className="text-xs text-stone-500 mt-1">New customer orders will appear here automatically in real time.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {orders.map(order => (
              <div key={order.id} className="bg-stone-900 rounded-3xl border border-stone-800 p-6 shadow-xl flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-start border-b border-stone-800 pb-4">
                    <div>
                      <h3 className="text-xl font-extrabold text-stone-100">#{order.orderNumber}</h3>
                      <p className="text-xs text-stone-400 mt-0.5">
                        {order.orderType} {order.tableNumber ? `• Table #${order.tableNumber}` : ''}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-600/20 text-amber-400 border border-amber-500/30">
                      {order.orderStatus}
                    </span>
                  </div>

                  {order.specialInstructions && (
                    <div className="bg-stone-950 p-3 rounded-xl border border-stone-800 flex items-start space-x-2 text-xs text-amber-400">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>Note: {order.specialInstructions}</span>
                    </div>
                  )}

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Items</p>
                    <div className="divide-y divide-stone-800">
                      {order.items.map(item => (
                        <div key={item.id} className="py-2 flex justify-between text-sm">
                          <span className="text-stone-200 font-medium">{item.quantity}x {item.itemNameSnapshot}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-stone-800 flex space-x-2">
                  {order.orderStatus === 'PLACED' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'accept')}
                      className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl text-xs transition-colors shadow-md"
                    >
                      Accept Order
                    </button>
                  )}
                  {order.orderStatus === 'ACCEPTED' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'preparing')}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-xs transition-colors shadow-md"
                    >
                      Start Preparing
                    </button>
                  )}
                  {order.orderStatus === 'PREPARING' && (
                    <button
                      onClick={() => handleUpdateStatus(order.id, 'ready')}
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl text-xs transition-colors shadow-md flex items-center justify-center space-x-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Mark Ready</span>
                    </button>
                  )}
                  {order.orderStatus === 'READY' && (
                    <div className="w-full py-3 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 font-semibold rounded-xl text-xs text-center">
                      Ready for Server Delivery
                    </div>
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
