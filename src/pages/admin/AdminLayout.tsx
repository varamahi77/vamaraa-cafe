import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, LayoutDashboard, Coffee, FolderTree, Utensils, Users, ClipboardList, LogOut } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AdminLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex">
      {/* Admin Sidebar */}
      <aside className="w-64 bg-stone-900 border-r border-stone-800 hidden md:flex flex-col justify-between p-6">
        <div className="space-y-6">
          <div className="flex items-center space-x-3 pb-6 border-b border-stone-800">
            <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white shadow-lg">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-lg text-stone-100">Admin Portal</span>
              <span className="block text-xs text-red-400 font-medium">VAMARA Management</span>
            </div>
          </div>

          <nav className="space-y-2 text-sm font-medium">
            <Link
              to="/admin"
              className={`block px-4 py-3 rounded-xl transition-all ${isActive('/admin') ? 'bg-red-600 text-white shadow-md' : 'text-stone-400 hover:bg-stone-800 hover:text-stone-200'}`}
            >
              Dashboard Overview
            </Link>
            <Link
              to="/admin/menu"
              className={`block px-4 py-3 rounded-xl transition-all ${isActive('/admin/menu') ? 'bg-red-600 text-white shadow-md' : 'text-stone-400 hover:bg-stone-800 hover:text-stone-200'}`}
            >
              Menu Management
            </Link>
            <Link
              to="/admin/categories"
              className={`block px-4 py-3 rounded-xl transition-all ${isActive('/admin/categories') ? 'bg-red-600 text-white shadow-md' : 'text-stone-400 hover:bg-stone-800 hover:text-stone-200'}`}
            >
              Categories
            </Link>
            <Link
              to="/admin/tables"
              className={`block px-4 py-3 rounded-xl transition-all ${isActive('/admin/tables') ? 'bg-red-600 text-white shadow-md' : 'text-stone-400 hover:bg-stone-800 hover:text-stone-200'}`}
            >
              Cafe Tables
            </Link>
            <Link
              to="/admin/staff"
              className={`block px-4 py-3 rounded-xl transition-all ${isActive('/admin/staff') ? 'bg-red-600 text-white shadow-md' : 'text-stone-400 hover:bg-stone-800 hover:text-stone-200'}`}
            >
              Staff Accounts
            </Link>
            <Link
              to="/admin/orders"
              className={`block px-4 py-3 rounded-xl transition-all ${isActive('/admin/orders') ? 'bg-red-600 text-white shadow-md' : 'text-stone-400 hover:bg-stone-800 hover:text-stone-200'}`}
            >
              All Orders
            </Link>
          </nav>
        </div>

        <div className="pt-6 border-t border-stone-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-stone-800 hover:bg-red-950/60 text-stone-300 hover:text-red-400 font-semibold rounded-xl transition-colors border border-stone-700"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout Admin</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
};
