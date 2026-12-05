import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, ArrowRight, Clock, Coffee } from 'lucide-react';
import { Order } from '../../types';
import api from '../../services/api';

export const OrderHistory: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get('/customer/orders');
        setOrders(res.data);
      } catch (err) {
        console.error('Error fetching customer orders', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  return (
    <div className="bg-stone-950 text-stone-100 min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-stone-100">My Order History</h1>
          <p className="mt-1 text-sm text-stone-400">View and track all your previous cafe orders</p>
        </div>

        {loading ? (
          <div className="text-center py-20 text-stone-500">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 bg-stone-900 rounded-3xl border border-stone-800 shadow-xl">
            <ClipboardList className="w-12 h-12 text-stone-600 mx-auto mb-4" />
            <p className="text-stone-300 font-medium">No order history found.</p>
            <p className="text-xs text-stone-500 mt-1">Place your first order from our menu to see it here.</p>
            <Link
              to="/menu"
              className="mt-6 inline-flex items-center space-x-2 px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl text-sm transition-colors shadow-lg"
            >
              <span>Explore Menu</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <div key={order.id} className="bg-stone-900 rounded-3xl border border-stone-800 p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <span className="font-bold text-lg text-stone-100">Order #{order.orderNumber}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${order.orderStatus === 'SERVED' ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-600/20 text-amber-400 border border-amber-500/30'}`}>
                      {order.orderStatus.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-stone-400 flex items-center space-x-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{new Date(order.createdAt).toLocaleString()}</span>
                  </p>
                  <p className="text-sm text-stone-300 font-medium">
                    {order.items.length} items • <span className="text-amber-500 font-bold">₹{order.totalAmount.toFixed(2)}</span>
                  </p>
                </div>

                <Link
                  to={`/orders/${order.id}/tracking`}
                  className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-white font-semibold rounded-xl text-sm transition-colors shadow-md flex items-center space-x-2"
                >
                  <span>Track Order</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
