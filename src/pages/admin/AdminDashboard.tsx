import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, ShoppingCart, Clock, Users, ArrowRight } from 'lucide-react';
import { SalesAnalytics, Order } from '../../types';
import api from '../../services/api';
import { AdminLayout } from './AdminLayout';

export const AdminDashboard: React.FC = () => {
  const [analytics, setAnalytics] = useState<SalesAnalytics | null>(null);
  const [popularItems, setPopularItems] = useState<{ name: string; count: number }[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [salesRes, popularRes, ordersRes] = await Promise.all([
          api.get('/admin/analytics/sales'),
          api.get('/admin/analytics/popular-items'),
          api.get('/admin/orders')
        ]);
        setAnalytics(salesRes.data);
        setPopularItems(popularRes.data);
        setRecentOrders(ordersRes.data.slice(0, 5));
      } catch (err) {
        console.error('Error fetching admin dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAdminData();
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-stone-950 text-stone-500 flex items-center justify-center">Loading admin dashboard...</div>;
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-stone-100">Dashboard Overview</h1>
            <p className="text-sm text-stone-400 mt-1">Real-time cafe analytics and order metrics from database</p>
          </div>
          <div className="flex space-x-3">
            <Link to="/admin/menu" className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white text-xs font-semibold rounded-xl shadow-md transition-colors">
              + Manage Menu
            </Link>
          </div>
        </div>

        {/* Analytics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-stone-900 p-6 rounded-3xl border border-stone-800 shadow-xl space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <DollarSign className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Total Revenue</p>
            <h3 className="text-3xl font-bold text-stone-100">₹{analytics?.totalRevenue.toFixed(2) || '0.00'}</h3>
            <p className="text-xs text-emerald-400 font-medium">From {analytics?.paidOrdersCount || 0} paid orders</p>
          </div>

          <div className="bg-stone-900 p-6 rounded-3xl border border-stone-800 shadow-xl space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-600/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Total Orders</p>
            <h3 className="text-3xl font-bold text-stone-100">{analytics?.totalOrdersCount || 0}</h3>
            <p className="text-xs text-amber-400 font-medium">Recorded in system</p>
          </div>

          <div className="bg-stone-900 p-6 rounded-3xl border border-stone-800 shadow-xl space-y-2">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
              <Clock className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Pending Orders</p>
            <h3 className="text-3xl font-bold text-stone-100">{analytics?.pendingOrders || 0}</h3>
            <p className="text-xs text-blue-400 font-medium">In kitchen / delivery queue</p>
          </div>

          <div className="bg-stone-900 p-6 rounded-3xl border border-stone-800 shadow-xl space-y-2">
            <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
              <Users className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">Paid Orders</p>
            <h3 className="text-3xl font-bold text-stone-100">{analytics?.paidOrdersCount || 0}</h3>
            <p className="text-xs text-purple-400 font-medium">Confirmed & completed</p>
          </div>
        </div>

        {/* Popular Items & Recent Orders */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-stone-900 p-8 rounded-3xl border border-stone-800 shadow-xl space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-stone-100">Recent Orders</h2>
              <Link to="/admin/orders" className="text-xs text-red-400 hover:text-red-300 font-semibold flex items-center space-x-1">
                <span>View All</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <p className="text-stone-500 text-sm py-6">No orders placed yet.</p>
            ) : (
              <div className="divide-y divide-stone-800">
                {recentOrders.map(order => (
                  <div key={order.id} className="py-4 flex items-center justify-between first:pt-0 last:pb-0">
                    <div>
                      <p className="font-bold text-stone-100">Order #{order.orderNumber} ({order.orderType})</p>
                      <p className="text-xs text-stone-400 mt-0.5">{new Date(order.createdAt).toLocaleString()} • {order.items.length} items</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-amber-500">₹{order.totalAmount.toFixed(2)}</p>
                      <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-stone-950 text-stone-300 border border-stone-800">
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-stone-900 p-8 rounded-3xl border border-stone-800 shadow-xl space-y-6">
            <h2 className="text-xl font-bold text-stone-100">Popular Menu Items</h2>
            {popularItems.length === 0 ? (
              <p className="text-stone-500 text-sm py-6">No sales data yet.</p>
            ) : (
              <div className="space-y-4">
                {popularItems.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between bg-stone-950 p-4 rounded-2xl border border-stone-800">
                    <span className="font-semibold text-stone-200 text-sm">{item.name}</span>
                    <span className="px-3 py-1 rounded-xl bg-red-600/20 text-red-400 text-xs font-bold border border-red-500/30">
                      {item.count} sold
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
