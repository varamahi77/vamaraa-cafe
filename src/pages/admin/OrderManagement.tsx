import React, { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { Order } from '../../types';
import api from '../../services/api';
import { AdminLayout } from './AdminLayout';

export const OrderManagement: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await api.get('/admin/orders');
      setOrders(res.data);
    } catch (err) {
      console.error('Error fetching admin orders', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-stone-950 text-stone-500 flex items-center justify-center">Loading all orders...</div>;
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-stone-100">Order Management</h1>
            <p className="text-sm text-stone-400 mt-1">Monitor all customer orders and statuses across the cafe</p>
          </div>
        </div>

        <div className="bg-stone-900 rounded-3xl border border-stone-800 p-8 shadow-xl">
          {orders.length === 0 ? (
            <div className="text-center py-16 text-stone-500">
              <ClipboardList className="w-12 h-12 text-stone-600 mx-auto mb-4" />
              <p className="text-stone-300 font-medium">No orders found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-800 text-xs font-semibold uppercase tracking-wider text-stone-400">
                    <th className="pb-4">Order #</th>
                    <th className="pb-4">Type / Table</th>
                    <th className="pb-4">Customer</th>
                    <th className="pb-4">Status</th>
                    <th className="pb-4">Payment</th>
                    <th className="pb-4">Total</th>
                    <th className="pb-4 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-800 text-sm">
                  {orders.map(order => (
                    <tr key={order.id} className="hover:bg-stone-950/50 transition-colors">
                      <td className="py-4 font-bold text-stone-100">{order.orderNumber}</td>
                      <td className="py-4 text-stone-300">
                        {order.orderType} {order.tableNumber ? `(Table #${order.tableNumber})` : ''}
                      </td>
                      <td className="py-4 text-stone-300">{order.customerName || 'Customer'}</td>
                      <td className="py-4">
                        <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-600/20 text-amber-400 border border-amber-500/30">
                          {order.orderStatus}
                        </span>
                      </td>
                      <td className="py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${order.paymentStatus === 'PAID' ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30' : 'bg-stone-800 text-stone-300'}`}>
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="py-4 font-bold text-amber-500">₹{order.totalAmount.toFixed(2)}</td>
                      <td className="py-4 text-right text-xs text-stone-400">
                        {new Date(order.createdAt).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};
