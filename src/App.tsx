/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/common/Navbar';
import { Home } from './pages/customer/Home';
import { Menu } from './pages/customer/Menu';
import { CartCheckout } from './pages/customer/CartCheckout';
import { OrderTracking } from './pages/customer/OrderTracking';
import { OrderHistory } from './pages/customer/OrderHistory';
import { CustomerAuth } from './pages/auth/CustomerAuth';
import { AdminLogin } from './pages/auth/AdminLogin';
import { StaffLogin } from './pages/auth/StaffLogin';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { MenuManagement } from './pages/admin/MenuManagement';
import { CategoryManagement } from './pages/admin/CategoryManagement';
import { StaffManagement } from './pages/admin/StaffManagement';
import { TableManagement } from './pages/admin/TableManagement';
import { OrderManagement } from './pages/admin/OrderManagement';
import { KitchenDashboard } from './pages/kitchen/KitchenDashboard';
import { ServerDashboard } from './pages/server/ServerDashboard';

const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles: string[] }> = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-stone-950 text-stone-500 flex items-center justify-center">Loading session...</div>;
  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="min-h-screen bg-stone-950 font-sans text-stone-100 flex flex-col selection:bg-amber-600 selection:text-white">
            <Routes>
              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/menu" element={<ProtectedRoute allowedRoles={['ADMIN']}><MenuManagement /></ProtectedRoute>} />
              <Route path="/admin/categories" element={<ProtectedRoute allowedRoles={['ADMIN']}><CategoryManagement /></ProtectedRoute>} />
              <Route path="/admin/staff" element={<ProtectedRoute allowedRoles={['ADMIN']}><StaffManagement /></ProtectedRoute>} />
              <Route path="/admin/tables" element={<ProtectedRoute allowedRoles={['ADMIN']}><TableManagement /></ProtectedRoute>} />
              <Route path="/admin/orders" element={<ProtectedRoute allowedRoles={['ADMIN']}><OrderManagement /></ProtectedRoute>} />

              {/* Kitchen Routes */}
              <Route path="/kitchen" element={<ProtectedRoute allowedRoles={['ADMIN', 'KITCHEN']}><><Navbar /><KitchenDashboard /></></ProtectedRoute>} />

              {/* Server Routes */}
              <Route path="/server" element={<ProtectedRoute allowedRoles={['ADMIN', 'SERVER']}><><Navbar /><ServerDashboard /></></ProtectedRoute>} />

              {/* Customer & Public Routes */}
              <Route path="/login" element={<CustomerAuth />} />
              <Route path="/staff/login" element={<StaffLogin />} />
              <Route path="/*" element={
                <>
                  <Navbar />
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/menu" element={<Menu />} />
                    <Route path="/cart" element={<CartCheckout />} />
                    <Route path="/orders" element={<ProtectedRoute allowedRoles={['CUSTOMER']}><OrderHistory /></ProtectedRoute>} />
                    <Route path="/orders/:id/tracking" element={<ProtectedRoute allowedRoles={['CUSTOMER', 'ADMIN']}><OrderTracking /></ProtectedRoute>} />
                  </Routes>
                </>
              } />
            </Routes>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}
